import subprocess
import sys
import unittest
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FEED = ROOT / "daily-research-feed.xml"
NS = {"a": "http://www.w3.org/2005/Atom"}


class AtomFeedTests(unittest.TestCase):
    def test_feed_is_synchronized_with_published_manifest(self):
        result = subprocess.run(
            [sys.executable, "scripts/build_atom_feed.py", "--check"],
            cwd=ROOT, capture_output=True, text=True
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_feed_is_well_formed_atom_and_has_required_metadata(self):
        root = ET.parse(FEED).getroot()
        self.assertEqual(root.tag, "{http://www.w3.org/2005/Atom}feed")
        for required in ("title", "id", "updated", "author"):
            self.assertIsNotNone(root.find(f"a:{required}", NS))
        self.assertIsNotNone(root.find("a:link[@rel='self']", NS))
        for entry in root.findall("a:entry", NS):
            for required in ("title", "id", "updated", "published", "link", "summary"):
                self.assertIsNotNone(entry.find(f"a:{required}", NS))


if __name__ == "__main__":
    unittest.main()
