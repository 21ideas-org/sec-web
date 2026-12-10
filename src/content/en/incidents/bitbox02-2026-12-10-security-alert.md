---
"title": "BitBox02: firmware v9.30.0 tightens Bitcoin xpub export and output checks"
"description": "Shift Crypto released BitBox02 firmware v9.30.0. According to the release notes, the device now rejects Bitcoin outputs that combine Silent Payments with payment requests, rejects master xpub exports at m/ through the Bitcoin API, and limits xpub exports, multisig account paths and device-owned policy origins to 15 keypath components. Message signing with external service keys is allowed for keypaths up to 15 components and for those starting with unhardened m/49. The vendor does not name a specific vulnerability."
"pubDate": "2026-12-10T10:01:28.722Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
"product": "bitbox02"
"vendor": "Shift Crypto / BitBox02"
"action": "If you use a BitBox02, update the firmware to this release in the usual way. Order matters: when upgrading from firmware v9.17.0 or below, first install and run v9.17.1; from v9.26.1 or below, first v9.26.2; from v9.27.1 or below, first v9.27.2. BitBoxApp performs these steps automatically. If you are already on this release, no action is needed. You can verify the build using the vendor's verification instructions and the firmware hash the device shows at startup; see the release page linked in the post."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "bitbox02 firmware|fp:f2ee8ae4c79c03a9"
"enPublishedAt": "2026-12-10T10:10:18.670Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/BitBoxSwiss/bitbox02-firmware/releases/tag/firmware/v9.30.0"
---
