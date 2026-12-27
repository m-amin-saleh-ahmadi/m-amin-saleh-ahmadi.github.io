import importlib.util
import unittest
from pathlib import Path

SCRIPT = Path(__file__).resolve().parents[1] / "scripts" / "telegram_queue_publish.py"
SPEC = importlib.util.spec_from_file_location("telegram_queue_publish", SCRIPT)
MODULE = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MODULE)


def valid_post():
    return {
        "post_id": "risk-brief-001",
        "site": "risk",
        "status": "approved",
        "channels": ["shm"],
        "content_format": "plain",
        "message": "A reviewed risk-planning update.",
        "media_url": ""
    }


class TelegramQueueTests(unittest.TestCase):
    def test_creator_has_post_permission(self):
        self.assertTrue(MODULE.has_post_permission({"status": "creator"}))

    def test_admin_with_post_permission_is_ready(self):
        self.assertTrue(MODULE.has_post_permission({"status": "administrator", "can_post_messages": True}))

    def test_admin_without_post_permission_is_not_ready(self):
        self.assertFalse(MODULE.has_post_permission({"status": "administrator", "can_post_messages": False}))

    def test_non_admin_is_not_ready(self):
        self.assertFalse(MODULE.has_post_permission({"status": "member"}))

    def test_valid_approved_post(self):
        self.assertEqual(MODULE.validate_post(valid_post(), "risk-brief-001"), [])

    def test_unapproved_post_is_rejected(self):
        post = valid_post()
        post["status"] = "draft"
        self.assertTrue(any("not approved" in e for e in MODULE.validate_post(post, post["post_id"])))

    def test_drr_channel_is_rejected(self):
        post = valid_post()
        post["channels"] = ["drr"]
        self.assertTrue(any("@rehabillation" in e for e in MODULE.validate_post(post, post["post_id"])))

    def test_both_channels_are_rejected(self):
        post = valid_post()
        post["channels"] = ["drr", "shm"]
        self.assertTrue(any("@rehabillation" in e for e in MODULE.validate_post(post, post["post_id"])))

    def test_unknown_channel_is_rejected(self):
        post = valid_post()
        post["channels"] = ["other"]
        self.assertTrue(any("channels" in e for e in MODULE.validate_post(post, post["post_id"])))

    def test_message_limit_is_enforced(self):
        post = valid_post()
        post["message"] = "x" * 4097
        self.assertTrue(any("4096" in e for e in MODULE.validate_post(post, post["post_id"])))

    def test_duplicate_channels_are_rejected(self):
        post = valid_post()
        post["channels"] = ["drr", "drr"]
        self.assertTrue(any("channels must be exactly" in e for e in MODULE.validate_post(post, post["post_id"])))

    def test_unknown_site_is_rejected(self):
        post = valid_post()
        post["site"] = "unknown"
        self.assertTrue(any("site" in e for e in MODULE.validate_post(post, post["post_id"])))

    def test_photo_requires_https(self):
        post = valid_post()
        post["media_url"] = "http://example.org/image.jpg"
        self.assertTrue(any("HTTPS" in e for e in MODULE.validate_post(post, post["post_id"])))


if __name__ == "__main__":
    unittest.main()
