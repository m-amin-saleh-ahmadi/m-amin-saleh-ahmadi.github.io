"""Offline quality tests for the research discovery collector."""
import sys
import unittest
from datetime import datetime, timezone, timedelta
from unittest.mock import patch
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import collect

class CollectorQualityTests(unittest.TestCase):
    def test_allowed_institutions_are_region_scoped(self):
        self.assertEqual(collect.allowed_country("Funded PhD at University of Auckland"), "New Zealand")
        self.assertEqual(collect.allowed_country("Research fellowship at Monash University"), "Australia")
        self.assertEqual(collect.allowed_country("Doctoral position at Johns Hopkins University"), "United States")

    def test_unknown_institution_is_not_promoted_as_eligible(self):
        self.assertIsNone(collect.allowed_country("Fully funded doctoral position at an unnamed institution"))

    def test_parse_date_normalizes_timezone(self):
        dt = collect.parse_date("2026-12-25T10:00:00-05:00")
        self.assertIsNotNone(dt)
        self.assertEqual(dt.tzinfo, collect.timezone.utc)
        self.assertEqual(dt.hour, 15)

    def test_future_publication_window_matches_collector_policy(self):
        fixed_now = datetime(2026, 12, 29, 12, 0, tzinfo=timezone.utc)
        with patch.object(collect, "NOW", fixed_now):
            with patch.object(collect, "SINCE_DT", fixed_now - timedelta(days=45)):
                self.assertTrue(collect.in_window((fixed_now + timedelta(hours=12)).isoformat()))
                self.assertFalse(collect.in_window((fixed_now + timedelta(hours=12, seconds=1)).isoformat()))

    def test_record_preserves_doi_authors_publisher_and_type(self):
        item = collect.rec(
            "Example paper",
            "https://doi.org/10.1000/example",
            "article",
            "OpenAlex",
            "2026-12-25",
            "Example abstract",
            doi="https://doi.org/10.1000/example",
            publisher="Example Journal",
            authors=["A. Researcher", "B. Scientist"],
            publication_type="article",
        )
        self.assertEqual(item["doi"], "10.1000/example")
        self.assertEqual(item["authors"], ["A. Researcher", "B. Scientist"])
        self.assertEqual(item["publisher"], "Example Journal")
        self.assertEqual(item["publication_type"], "article")
        self.assertEqual(item["peer_review_status"], "not_assessed")

    def test_non_https_records_are_rejected(self):
        self.assertIsNone(collect.rec("Unsafe", "http://example.org", "news", "test"))

if __name__ == "__main__":
    unittest.main()
