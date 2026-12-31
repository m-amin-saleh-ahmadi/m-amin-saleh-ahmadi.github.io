import unittest

from scripts.apify_collect import normalize_public_records


class PublicProjectionTests(unittest.TestCase):
    def test_projects_only_allowlisted_fields(self):
        rows = normalize_public_records("owner~actor", [{
            "title": "Flood report",
            "url": "https://example.org/report",
            "description": "Public summary",
            "email": "private@example.org",
            "raw_html": "<html>private payload</html>",
        }])
        self.assertEqual(len(rows), 1)
        self.assertEqual(set(rows[0]), {"actor_id", "title", "url", "description", "source"})
        self.assertNotIn("email", rows[0])
        self.assertNotIn("raw_html", rows[0])

    def test_rejects_non_http_urls(self):
        rows = normalize_public_records("owner~actor", [{
            "title": "Unsafe link",
            "url": "javascript:alert(1)",
        }])
        self.assertEqual(rows[0]["title"], "Unsafe link")
        self.assertNotIn("url", rows[0])

    def test_supports_nested_field_mapping(self):
        rows = normalize_public_records("owner~actor", [{
            "metadata": {"headline": "Research update"},
            "links": {"canonical": "https://example.org/paper"},
        }], {"title": "metadata.headline", "url": "links.canonical"})
        self.assertEqual(rows[0]["title"], "Research update")
        self.assertEqual(rows[0]["url"], "https://example.org/paper")

    def test_drops_empty_records(self):
        rows = normalize_public_records("owner~actor", [{"email": "private@example.org"}])
        self.assertEqual(rows, [])

    def test_rejects_unapproved_field_names(self):
        with self.assertRaises(ValueError):
            normalize_public_records("owner~actor", [{"title": "x"}], {"email": "email"})


if __name__ == "__main__":
    unittest.main()
