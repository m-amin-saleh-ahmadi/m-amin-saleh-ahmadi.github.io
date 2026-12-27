import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "telegram_publish.py"


def run_publisher(**overrides):
    env = os.environ.copy()
    env.update({
        "CHANNEL": "shm",
        "CONTENT_ID": "test-content-001",
        "MESSAGE": "Test message",
        "CONTENT_FORMAT": "plain",
        "MEDIA_URL": "",
        "DRY_RUN": "true",
        "CONFIRM_PUBLISH": "false",
    })
    env.pop("BOT_TOKEN", None)
    env.update(overrides)
    return subprocess.run(
        [sys.executable, str(SCRIPT)],
        env=env,
        text=True,
        capture_output=True,
        check=False,
    )


class TelegramPublisherTests(unittest.TestCase):
    def test_destination_is_fixed_to_rehabillation(self):
        result = run_publisher()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("@rehabillation", result.stdout)

    def test_dry_run_never_sends(self):
        result = run_publisher()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("DRY RUN", result.stdout)
        self.assertIn("no channel message can be sent", result.stdout)

    def test_drr_destination_is_rejected(self):
        result = run_publisher(CHANNEL="drr")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("locked to @rehabillation", result.stderr)

    def test_both_destination_is_rejected(self):
        result = run_publisher(CHANNEL="both")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("locked to @rehabillation", result.stderr)

    def test_unknown_destination_is_rejected(self):
        result = run_publisher(CHANNEL="unknown")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("locked to @rehabillation", result.stderr)

    def test_content_id_is_required(self):
        result = run_publisher(CONTENT_ID="")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("CONTENT_ID", result.stderr)

    def test_content_id_rejects_unsafe_characters(self):
        result = run_publisher(CONTENT_ID="../bad")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("CONTENT_ID", result.stderr)

    def test_empty_message_is_rejected(self):
        result = run_publisher(MESSAGE="   ")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("cannot be empty", result.stderr)

    def test_message_over_4096_characters_is_rejected(self):
        result = run_publisher(MESSAGE="x" * 4097)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("4096", result.stderr)

    def test_photo_requires_https(self):
        result = run_publisher(MEDIA_URL="http://example.com/image.jpg")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("HTTPS", result.stderr)

    def test_photo_requires_raster_format(self):
        result = run_publisher(MEDIA_URL="https://example.com/image.svg")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("JPG/JPEG/PNG", result.stderr)

    def test_local_svg_is_rejected_for_photo_upload(self):
        with tempfile.TemporaryDirectory() as tmp:
            svg = Path(tmp) / "image.svg"
            svg.write_text("<svg/>", encoding="utf-8")
            result = run_publisher(MEDIA_PATH=str(svg))
            self.assertNotEqual(result.returncode, 0)
            self.assertIn("JPG/JPEG/PNG", result.stderr)

    def test_local_png_is_accepted_by_validation(self):
        with tempfile.TemporaryDirectory() as tmp:
            png = Path(tmp) / "image.png"
            png.write_bytes(b"not-a-real-png-but-a-raster-file")
            result = run_publisher(MEDIA_PATH=str(png))
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertIn("photo", result.stdout)

    def test_photo_caption_limit_is_1024(self):
        result = run_publisher(MEDIA_URL="https://example.com/image.png", MESSAGE="x" * 1025)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("1024", result.stderr)

    def test_live_publish_requires_explicit_approval(self):
        result = run_publisher(DRY_RUN="false", CONFIRM_PUBLISH="false")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("confirm_publish=true", result.stderr)

    def test_connection_verification_requires_token(self):
        result = run_publisher(VERIFY_CONNECTION="true")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Missing TELEGRAM_BOT_TOKEN", result.stderr)

    def test_invalid_format_is_rejected(self):
        result = run_publisher(CONTENT_FORMAT="markdown")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("plain or html", result.stderr)

    def test_duplicate_content_is_suppressed_without_network(self):
        with tempfile.TemporaryDirectory() as tmp:
            ledger = Path(tmp) / "ledger.json"
            ledger.write_text(json.dumps({
                "schema_version": 1,
                "records": {
                    "telegram:@rehabillation:test-content-001": {
                        "status": "published",
                        "message_id": 1234
                    }
                }
            }), encoding="utf-8")
            result = run_publisher(
                PUBLICATION_LEDGER_PATH=str(ledger),
                DRY_RUN="false",
                CONFIRM_PUBLISH="true",
            )
            self.assertEqual(result.returncode, 0, result.stderr)
            self.assertIn("DUPLICATE SUPPRESSED", result.stdout)


if __name__ == "__main__":
    unittest.main()
