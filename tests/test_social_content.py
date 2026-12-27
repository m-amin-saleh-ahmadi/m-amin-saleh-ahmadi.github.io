import importlib.util
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
P = ROOT / "scripts/social_content_validate.py"
S = importlib.util.spec_from_file_location("social_content_validate", P)
M = importlib.util.module_from_spec(S)
S.loader.exec_module(M)

def item():
    return {
        "schema_version": 1, "content_id": "risk-brief-001", "state": "drafted",
        "title": "A verified research update", "brand": "M.A.S.A.", "site": "rd",
        "language": "en", "claim_summary": "A source-backed technical finding.",
        "risk_class": "routine", "duplicate_fingerprint": "sha256:abc123",
        "academic_or_university_related": False,
        "sources": [{"source_type": "peer_reviewed_article", "url": "https://doi.org/10.0000/example"}],
        "variants": {"linkedin": {"state": "drafted", "text": "Research note", "media": []}}
    }

class SocialContentTests(unittest.TestCase):
    def test_valid_draft(self):
        self.assertEqual(M.validate(item()), [])

    def test_invalid_id(self):
        x = item(); x["content_id"] = "BAD ID"
        self.assertTrue(any("content_id" in e for e in M.validate(x)))

    def test_primary_source_https_and_type(self):
        x = item(); x["sources"][0]["url"] = "http://example.org"
        self.assertTrue(any("HTTPS" in e for e in M.validate(x)))
        x = item(); del x["sources"][0]["source_type"]
        self.assertTrue(any("source_type" in e for e in M.validate(x)))

    def test_academic_country_allowlist(self):
        x = item(); x.update(academic_or_university_related=True, institution_country="Germany")
        self.assertTrue(any("restricted" in e for e in M.validate(x)))

    def test_high_risk_cannot_auto_publish(self):
        x = item(); x.update(risk_class="high", auto_publish=True)
        self.assertTrue(any("routine/low" in e for e in M.validate(x)))

    def test_visual_platform_requires_media_when_approved(self):
        x = item()
        x["variants"]["instagram"] = {"state":"approved","profile_id":"engineering","text":"x","media":[]}
        self.assertTrue(any("requires media" in e for e in M.validate(x)))

    def test_media_requires_rights_and_alt_text(self):
        x = item()
        x["variants"]["linkedin"] = {"state":"drafted","text":"x","media":[{"url":"https://example.org/x.png"}]}
        errors = M.validate(x)
        self.assertTrue(any(".creator is required" in e for e in errors))
        self.assertTrue(any(".license is required" in e for e in errors))
        self.assertTrue(any(".alt_text is required" in e for e in errors))

    def test_publishable_requires_known_profile_and_ready_destination(self):
        x = item()
        x["variants"]["linkedin"] = {"state":"queued","profile_id":"professional","text":"x","media":[]}
        errors = M.validate(x)
        self.assertTrue(any("not publish-ready" in e for e in errors))

    def test_unknown_profile_rejected(self):
        x = item()
        x["variants"]["linkedin"] = {"state":"approved","profile_id":"made-up-profile","text":"x","media":[]}
        self.assertTrue(any("not present in the platform registry" in e for e in M.validate(x)))

if __name__ == "__main__":
    unittest.main()
