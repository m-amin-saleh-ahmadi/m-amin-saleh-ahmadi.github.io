import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "telegram_issue_request.py"
CONTENT_ID = "flood-forecasting-da-ml-2026-12-27"


def run_request(*, actor="m-amin-saleh-ahmadi", author="m-amin-saleh-ahmadi",
                title="[SHM-PUBLISH] approve canonical content", body=None):
    if body is None:
        body = f"content_id: {CONTENT_ID}\nAPPROVE_PUBLISH_TO_REHABILLATION"
    with tempfile.TemporaryDirectory() as tmp:
        event = Path(tmp) / "event.json"
        output = Path(tmp) / "output.txt"
        event.write_text(json.dumps({
            "issue": {
                "title": title,
                "body": body,
                "user": {"login": author},
                "state": "open"
            }
        }), encoding="utf-8")
        env = os.environ.copy()
        env.update({
            "GITHUB_EVENT_PATH": str(event),
            "GITHUB_OUTPUT": str(output),
            "GITHUB_ACTOR": actor,
        })
        result = subprocess.run(
            [sys.executable, str(SCRIPT)],
            env=env,
            text=True,
            capture_output=True,
            check=False,
        )
        output_text = output.read_text(encoding="utf-8") if output.exists() else ""
        return result, output_text


class TelegramIssueRelayTests(unittest.TestCase):
    def test_owner_approval_loads_shm_variant(self):
        result, output = run_request()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn(f"content_id={CONTENT_ID}", output)
        self.assertIn("content_format=html", output)
        self.assertIn("media_path=content/social/assets/flood-da-ml-workflow.svg", output)
        self.assertIn("message<<MASA_", output)
        self.assertIn("REQUEST_VALIDATED", result.stdout)

    def test_non_owner_actor_is_rejected(self):
        result, _ = run_request(actor="someone-else")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Only the repository owner", result.stderr)

    def test_non_owner_issue_author_is_rejected(self):
        result, _ = run_request(author="someone-else")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("Only the repository owner", result.stderr)

    def test_wrong_title_prefix_is_rejected(self):
        result, _ = run_request(title="Publish this")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("[SHM-PUBLISH]", result.stderr)

    def test_missing_approval_marker_is_rejected(self):
        result, _ = run_request(body=f"content_id: {CONTENT_ID}")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("approval marker", result.stderr)

    def test_unknown_content_id_is_rejected(self):
        result, _ = run_request(body="content_id: missing-item-999\nAPPROVE_PUBLISH_TO_REHABILLATION")
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("not found", result.stderr)


if __name__ == "__main__":
    unittest.main()
