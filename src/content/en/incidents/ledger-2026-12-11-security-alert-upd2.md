---
"title": "Ledger: biased randomness in the SDK is the root cause; new Ledger OS versions and fixes for affected apps released"
"description": "Ledger reports that its investigation, which followed the initial Bitcoin Taproot warning, is complete and fixes are available. The root cause is in a randomness API of the Ledger SDK: values used as one-time secrets in some signature schemes were not as uniformly distributed as they could be. The bias is small, but with enough signatures from the same key it can be exploited to recover that key. Ledger says the Secure Element's hardware random number generator is not the cause; the issue lies in how its output was converted into values in the required range. The randomness used to generate the Secret Recovery Phrase is not affected. The same defect affects additional device apps: Kaspa, Qtum, Acre, Babylon Vault, Core, Hashi and Solar. New Ledger OS versions: Stax 1.11.2, Flex 1.7.2, Nano Gen5 1.2.2, Nano X 2.8.2, Nano S Plus 1.7.2. Ledger says a full technical report will follow. Ledger also reminds users that it never sends DMs, never sends update links and never asks for your 24 words."
"pubDate": "2026-12-11T17:00:16.505Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
"product": "ledger sdk"
"vendor": "Ledger"
"action": "If you use any affected app (Kaspa, Qtum, Acre, Babylon Vault, Core, Hashi, Solar), update today: open Ledger Wallet, connect your device and go to My Ledger. Install the Ledger OS update when prompted (Stax 1.11.2, Flex 1.7.2, Nano Gen5 1.2.2, Nano X 2.8.2, Nano S Plus 1.7.2) and check on the device screen that it is genuine. Then reinstall your apps from My Ledger and verify that each runs the latest version. Nano S: if required, update Ledger OS to 2.1.0, then update the apps. If you have signed many transactions from the same address using an affected app, after updating move those funds to a new account you control. Install updates only through Ledger Wallet."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "ledger bitcoin app|fp:9a3d652832630f6d"
"parent": "passport-2026-12-11-security-alert"
"enPublishedAt": "2026-12-11T17:10:27.648Z"
"links":
  - "label": "x.com - Ledger"
    "url": "https://x.com/Ledger/status/2131432810787283039"
---
