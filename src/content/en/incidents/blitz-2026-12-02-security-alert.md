---
"title": "Blitz Wallet: fix for Branta verification marking the wrong payee as \"verified\" (BIP-21 address swap)"
"description": "A Blitz Wallet pre-release for Android (Android-v0.7.17-pre9) fixes a defect in which Branta verification marked a different payee as \"verified\" than the one being paid, in a BIP-21 address swap. According to the release notes, Branta verification was also rewritten on the 4.x SDK. This means the recipient verification indicator could give false confidence when sending."
"pubDate": "2026-12-02T18:20:59.255Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
"product": "blitz wallet"
"vendor": "Blitz Wallet"
"action": "If you use Blitz Wallet on Android and rely on the Branta verification indicator: until you move to a build with this fix, do not treat the \"verified\" mark as confirmation of the address. Manually check the recipient address against an independent source before sending, especially when paying via BIP-21 links and QR codes. Install a build with this fix (the pre-release Android-v0.7.17-pre9) when it is available to you. If you already have a build with these fixes, no action is required."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "blitz wallet|product-fp:27c4618a38f8ad4b"
"enPublishedAt": "2026-12-02T18:30:14.078Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/BlitzWallet/BlitzWallet/releases/tag/Android-v0.7.17-pre9"
---
