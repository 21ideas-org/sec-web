---
"title": "Core Lightning v26.12 released with security fixes in runes and clnrest, splicing, dual funding, LSPS2, BOLT12, xpay, onchaind, connectd and watchtower"
"description": "The project says v26.12 combines two cycles: the September release was skipped to work through an unusually large batch of privately reported vulnerabilities. It builds on RC4 and adds a set of security fixes, including remote-crash fixes and hardening. The same fixes are in v26.06.11 for those staying on the 26.06 line. The project strongly recommends upgrading. The fixes are available now, but their tests are temporarily withheld to make it harder to quickly turn the fixes into working exploits and to give users time to upgrade. Downloads are now one statically linked tarball per architecture (amd64, arm64, armhf) instead of one per distribution. They run on any Linux distribution, and armhf runs on a Raspberry Pi 2 and newer. There is one multi-platform Docker image. There is no -vls image this time, because Core Lightning requires an HSM that can sign splices and no released VLS can yet. A peer can now have at most three channels it opened to you waiting for their funding transaction to confirm."
"pubDate": "2026-12-15T16:01:11.993Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
"product": "core lightning"
"vendor": "Core Lightning (CLN)"
"action": "Core Lightning node operators without these fixes: upgrade to v26.12 as soon as possible, or to v26.06.11 if you stay on the 26.06 line. Before installing, verify the checksums and the signature of the downloaded release files by following the vendor's verification instructions. After upgrading, note that the websocket notification stream now needs a rune allowing clnrest-notifications, clnrest-register-path called through a rune needs an unrestricted rune, and listpeers no longer accepts level=io. If you run through VLS, this release has no -vls image. Installations that already include these fixes need no action."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "core lightning|fp:83ef1e11f7d204d8"
"enPublishedAt": "2026-12-15T16:10:12.842Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/ElementsProject/lightning/releases/tag/v26.12"
---
