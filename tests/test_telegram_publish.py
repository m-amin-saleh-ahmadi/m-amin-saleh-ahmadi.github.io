import importlib.util
import os
import subprocess
import sys
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "telegram_publish.py"
SPEC = importlib.util.spec_from_file_location("telegram_publish", SCRIPT)
PUBLISHER = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(PUBLISHER)


def run_publisher(**overrides):
    env = os.environ.copy()
    env.update({
        "CHANNEL": "shm",
        "MESSAGE": "Test message",
        "CONTENT_FORMAT": "plain",
        "MEDIA_URL": "",
        "DRY_RUN": "true",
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
        self.assertEqual(PUBLISHER.DESTINATION, ("@rehabillation", "Structural Health Monitoring"))

    def test_dry_run_validates_without_token_or_network(self):
        result = run_publisher()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("@rehabillation", result.stdout)
        self.assertIn("DRY RUN", result.stdout)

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

    def test_photo_caption_limit_is_1024(self):
        result = run_publisher(MEDIA_URL="https://example.com/image.jpg", MESSAGE="x" * 1025)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("1024", result.stderr)

    def test_connection_verification_requires_token(self):
        result = run_publisher(VERIFY_CONNECTION="true")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Missing TELEGRAM_BOT_TOKEN", result.stderr)

    def test_invalid_format_is_rejected(self):
        result = run_publisher(CONTENT_FORMAT="markdown")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("plain or html", result.stderr)


if __name__ == "__main__":
    unittest.main()
