# Canonical item schema (version 1)

A canonical item represents one evidence-backed subject. It can have multiple independent platform derivatives.

```json
{
  "schema_version": 1,
  "content_id": "flood-model-paper-2026-001",
  "state": "drafted",
  "title": "Research update title",
  "brand": "M.A.S.A.",
  "site": "rd",
  "topic_pillars": ["flood-hydrology", "physics-informed-ml"],
  "language": "en",
  "created_at": "2026-12-26",
  "updated_at": "2026-12-26",
  "claim_summary": "One concise statement of what the primary source establishes.",
  "risk_class": "routine",
  "academic_or_university_related": false,
  "institution_country": null,
  "duplicate_fingerprint": "sha256:replace-with-real-digest",
  "sources": [
    {
      "source_type": "peer_reviewed_article",
      "title": "Source title",
      "url": "https://doi.org/10.xxxx/example",
      "published_at": "2026-12-20",
      "evidence_note": "What this source directly supports."
    }
  ],
  "variants": {
    "linkedin": {
      "state": "drafted",
      "profile_id": "professional",
      "format": "single_image_post",
      "text": "Platform-native copy, not a verbatim copy of every other platform.",
      "media": [
        {
          "path": "content/social/assets/example-figure.png",
          "media_type": "image/png",
          "creator": "Original creator or institution",
          "source_url": "https://example.org/source",
          "license": "CC BY 4.0",
          "attribution": "Creator, title, source, CC BY 4.0",
          "alt_text": "Concise description of the figure."
        }
      ],
      "planned_at": null,
      "timezone": "Europe/Berlin",
      "approval": "pending",
      "idempotency_version": 1
    }
  }
}
```

## Validation rules
- IDs are lowercase and filesystem-safe.
- At least one primary HTTPS source is required; a search snippet is not a source.
- Every media object must include creator, HTTPS source URL and explicit license; use attribution and alt text.
- Image-first/video-first platform derivatives (Instagram, TikTok, YouTube) require media before approval/queue/schedule/publication.
- Publishable derivatives require an exact `profile_id`; queued/scheduled/published states additionally require a registry status that is actually publish-ready.
- Academic/university-related items must identify an allowed institution country: United States, Australia or New Zealand.
- Automated publication is limited to `routine` or `low` risk items.
- A content record does not grant account permission and cannot override connector preflight.
