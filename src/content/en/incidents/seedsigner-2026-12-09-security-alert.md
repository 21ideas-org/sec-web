---
"title": "SeedSigner 0.8.8 fixes six scenarios where a malicious coordinator could pass off a fake change output as yours"
"description": "The project published six security advisories with 0.8.8. In 0.8.7, a malicious or compromised coordinator could show an output as your change when it paid a derivation path your wallet does not use (rated High, worst case ransom). In multisig, the change could pay a foreign script, hold your key plus an attacker's keys with a forged descriptor vouching for it, or use a key order or derivation path your wallet does not use (worst case theft or ransom). A legacy input could also misstate its amount to hide the real fee, and an OP_RETURN output could burn sats. Each case required a malicious coordinator and your approval on the device. The project has received no reports of use against SeedSigner users. Seed generation was reviewed separately and no vulnerabilities were found. Version 0.8.8 refuses such PSBTs before the review screen, urges you more strongly to scan your descriptor for multisig change it cannot verify, and adds a high fee warning."
"pubDate": "2026-12-09T19:01:24.998Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
"product": "seedsigner"
"vendor": "SeedSigner"
"action": "If you sign with SeedSigner, upgrade to 0.8.8 before your next signing session: download the .img file for your Raspberry Pi model, verify the download, and flash it to a microSD card with a disk-authoring tool (Balena Etcher, Raspberry Pi Imager or dd). Until you upgrade, on releases before 0.8.8, always verify multisig change against your known-good descriptor (the one made when you set up the wallet and kept with each of its keys), not the coordinator's live copy; this flags the described multisig attacks as suspicious. If you are already on 0.8.8, no action is needed. The release page links the advisories."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "seedsigner|product-fp:f1899fa7e4bfbc1a"
"enPublishedAt": "2026-12-09T19:10:15.369Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/SeedSigner/seedsigner/releases/tag/0.8.8"
---
