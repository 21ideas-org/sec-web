---
"title": "Core Lightning 26.06.11 fixes vulnerabilities in runes and clnrest, splicing, dual funding, LSPS2, BOLT12, xpay, onchaind, connectd and watchtower"
"description": "The project says point release 26.06.11 fixes vulnerabilities responsibly reported by a number of researchers, and it strongly recommends upgrading. The release and its fixes are available immediately. The same security fixes also shipped in v26.12, so users who stay on the 26.06 line are covered without moving to 26.12. The fixes cover runes and clnrest; splicing (channel reserve, amount and signature checks, and no shutdown while a splice is unconfirmed); dual funding and the funder plugin; LSPS2 JIT channels; BOLT12 offers and invoice requests; xpay; onchaind HTLC resolution; connectd; and the watchtower penalty transaction. There are also a number of remote-crash fixes, and malformed blocks from the Bitcoin backend no longer crash lightningd. The project is temporarily withholding the tests for the security fixes, to make it harder to turn the fixes into working exploits. Reproducible builds are published for amd64, arm64 and armv7 (Ubuntu 22.04, 24.04 and 26.04; amd64 also for Fedora 40), along with multi-platform Docker images."
"pubDate": "2026-12-15T16:01:11.993Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
"product": "core lightning"
"vendor": "Core Lightning (CLN)"
"action": "Core Lightning node operators without these fixes: upgrade to 26.06.11 as soon as possible. The 26.06 line has the same fixes, so moving to 26.12 is not required. Before installing, verify the signatures on the release's signed manifest and then the checksums, following the release's verification instructions and supplying both the manifest and its signature file. ARM archives have their own separate manifests and signatures. After upgrading, the websocket notification stream needs a rune allowing clnrest-notifications instead of listclnrest-notifications, and calling clnrest-register-path through a rune needs an unrestricted rune. Update any watchtower plugins built on the commitment_revocation hook. Installations that already have these fixes need no action."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "core lightning|fp:6311f98d02bddd10"
"enPublishedAt": "2026-12-15T16:20:17.075Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/ElementsProject/lightning/releases/tag/v26.06.11"
---
