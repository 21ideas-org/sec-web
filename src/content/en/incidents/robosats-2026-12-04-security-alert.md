---
"title": "RoboSats v0.8.9-alpha fixes GHSA-22q8-9ghc-jg3h: a bearer token alone can no longer replay order actions"
"description": "RoboSats v0.8.9-alpha fixes the security flaw GHSA-22q8-9ghc-jg3h: state-changing operations now require a PGP signature, and a bearer token alone is not enough to replay a request. Signatures are timed and bound to the target coordinator, preventing a request from being replayed on another coordinator in the federation. The release also lists library security updates, removal of automatic dispute resolution (all disputes are now handled only manually by the coordinator) and automatic Nostr relay recovery. The Gumpellite coordinator has been dropped from the federation."
"pubDate": "2026-12-04T18:11:07.400Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
  - "node_operators"
"product": "robosats"
"vendor": "RoboSats"
"action": "Client users (Android, desktop, web): update to v0.8.9-alpha and verify the build's signature using the GPG procedure in the release. If you have already updated, nothing more is needed. Coordinators: update the backend to this version. REQUIRE_SIGNED_ACTIONS now defaults to true; set it to false only temporarily while outdated clients are still in use, then restore it to true. Note the new error codes 1059 (missing signature) and 1060 (clock skew); 1048 now strictly means the signature fails to verify. Disputes require manual coordinator intervention. The release link is in the post."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "robosats|GHSA-22Q8-9GHC-JG3H"
"enPublishedAt": "2026-12-04T18:20:25.164Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/RoboSats/robosats/releases/tag/v0.8.9-alpha"
---
