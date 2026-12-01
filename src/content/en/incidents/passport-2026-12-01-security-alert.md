---
"title": "Passport Core 2.4.0 is now officially released with security fixes and signing and seed-handling hardening"
"description": "Foundation Devices released the final Passport Core 2.4.0 firmware; these fixes were previously available only in the beta. Per the vendor, the release includes a long list of security fixes and hardening improvements, many responsibly disclosed by independent researchers. These include: confirming change outputs belong to your wallet before the transaction is shown for review, and including Taproot inputs in suspicious-change checks; hardened seed word handling and extra random number generator health checks during seed creation; clearing temporary seeds and signing keys from memory once no longer needed; hardened firmware updates (malformed files rejected instead of crashing, the update re-checked while staged, developer firmware keys validated and requiring confirmation); stricter input validation in low-level code, cryptography bindings, the secure element interface and settings storage; and correct handling of Taproot inputs requesting SIGHASH_ALL, with unsupported sighash types rejected. Also: a warning when signing from a 1-of-N multisig wallet that any other cosigner can spend the funds, including change, without your approval; multisig imports now verify the device's own key and reject configs listing the same cosigner key twice; and backup contents are checked before a backup is reported as valid."
"pubDate": "2026-12-01T16:01:04.258Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
"product": "passport core firmware"
"vendor": "Foundation Devices / Passport"
"action": "If your Passport Core does not yet have these fixes, update: start the update from Envoy, which guides you through the process; adding the beta pubkey is no longer needed. If you prefer to install manually, first verify the firmware following the vendor's verification instructions; you can optionally also check build reproducibility using the vendor's separate reproducibility guide. Note the change: passphrase entry is now limited to 256 characters, so if you previously entered a longer passphrase, your wallet uses its first 256 characters. If you are already on 2.4.0, no action is needed."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "passport|fp:bec734f6e09bed61"
"parent": "passport-2026-11-23-security-alert"
"enPublishedAt": "2026-12-01T16:10:13.862Z"
"links":
  - "label": "foundation.xyz"
    "url": "https://foundation.xyz/blog/passport-core-version-2-4-0-is-now-live"
---
