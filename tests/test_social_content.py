import importlib.util
import unittest
from pathlib import Path
P=Path(__file__).resolve().parents[1]/"scripts/social_content_validate.py"
S=importlib.util.spec_from_file_location("social_content_validate",P); M=importlib.util.module_from_spec(S); S.loader.exec_module(M)
def item():
 return {"schema_version":1,"content_id":"risk-brief-001","state":"drafted","title":"A verified research update","sources":[{"url":"https://example.org/paper"}],"risk_class":"routine","variants":{"linkedin":{"state":"drafted","text":"Research note","media":[]}}}
class SocialContentTests(unittest.TestCase):
 def test_valid_draft(self): self.assertEqual(M.validate(item()),[])
 def test_invalid_id(self):
  x=item(); x["content_id"]="BAD ID"; self.assertTrue(any("content_id" in e for e in M.validate(x)))
 def test_primary_source_https(self):
  x=item(); x["sources"][0]["url"]="http://example.org"; self.assertTrue(any("HTTPS" in e for e in M.validate(x)))
 def test_visual_platform_requires_media_when_approved(self):
  x=item(); x["variants"]["instagram"]={"state":"approved","profile_id":"engineering","text":"x","media":[]}; self.assertTrue(any("requires media" in e for e in M.validate(x)))
 def test_academic_country_allowlist(self):
  x=item(); x.update(academic_or_university_related=True,institution_country="Germany"); self.assertTrue(any("restricted" in e for e in M.validate(x)))
 def test_approved_variant_needs_profile(self):
  x=item(); x["variants"]["linkedin"]["state"]="approved"; self.assertTrue(any("profile_id" in e for e in M.validate(x)))
if __name__=="__main__": unittest.main()
