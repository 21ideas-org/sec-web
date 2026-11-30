---
"title": "Breez SDK 0.29: iOS passkey ceremonies now stop when secure random generation fails"
"description": "The release notes say iOS passkey ceremonies are now stopped if secure random number generation fails; the notes do not describe such an interruption before this change. Apps built on this SDK that use passkeys on iOS may be affected, since key material depends on the quality of random numbers. The other items in the release are features (Lightning-funded bridges paying native coins and Bitcoin on-chain, looking up HTLC payments by payment hash) and bug fixes. The source names no vulnerability and gives no evidence of exploitation."
"pubDate": "2026-11-30T16:00:09.595Z"
"statusTags":
  - "patch_available"
"audience":
  - "developers"
"product": "breez sdk"
"vendor": "Breez"
"action": "If your app is built on Breez SDK and uses passkeys on iOS, update the dependency to the released 0.29 in your next build cycle and re-release the client. The source does not specify the affected version range, so the update applies to builds without this fix; if you are already on a build that includes it, no action is needed. If you do not use passkeys on iOS, this change does not affect you. See the release page for details."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "breez sdk|fp:fbdbc7d98781a849"
"enPublishedAt": "2026-11-30T16:10:12.958Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/breez/spark-sdk/releases/tag/0.29.0"
---
