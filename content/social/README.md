# Canonical social content records

This directory is the platform-neutral content source of truth. Do not create platform-specific top-level queues. Each canonical item lives at `items/<content_id>.json`; platform-native derivatives are nested under its `variants` object.

- Registry: `platform-registry.json`
- Item schema and example: `items/README.md`
- Media assets: `assets/` (owned/licensed files plus provenance)
- Operational policy: `../../docs/social/FRactal-SOCIAL-OPERATING-SYSTEM.md` and `../../docs/social/PLATFORM-ADAPTERS-AND-OPERATIONS.md`
- Validator: `../../scripts/social_content_validate.py`
- Public dashboard: `../../social/`

A record in this directory is not automatically publishable. The validator checks structure and policy; a live adapter must separately verify exact profile identity, writable permission, channel state, platform limits, media requirements, quota and timezone. The platform registry is an operational snapshot, not a credential store.

Use the lifecycle and approval gates in the operating-system document. Never commit secrets, personal access tokens, private messages or unlicensed media.
