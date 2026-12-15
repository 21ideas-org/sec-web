---
"title": "Ledger publishes technical report on biased random number function in Ledger OS that allowed Taproot private key recovery"
"description": "Ledger says a Ledger OS function that returns random numbers was biased: its six lowest bits were always the same, so with enough signatures from the same address an attacker could recover the private key. Only apps that use Schnorr signatures in random-nonce mode are affected, including Bitcoin Taproot. Ledger says Secret Recovery Phrases are not affected. Ledger says it learned of the issue on December 10, 2026 and released a fix on December 11, 2026. It says the November Bitcoin app update was meant to bring the implementation closer to the BIP340 recommendations and was not a response to this flaw. Ledger also says it is working with on-chain investigation companies to track the affected funds and will try to freeze them where feasible. It plans regular statistical tests of random number generation, with published test reports for every Ledger OS release."
"pubDate": "2026-12-15T10:40:22.790Z"
"statusTags":
  - "exploitation_confirmed"
  - "patch_available"
"audience":
  - "holders"
"product": "ledger os"
"vendor": "Ledger"
"action": "If you sent Bitcoin from a Taproot account with a Bitcoin app older than 2.6.0, or you use the Kaspa, Qtum, Acre, Babylon Vault, Core, Hashi or Solar apps, update the app and Ledger OS, then move your funds. The steps are in Ledger's report, linked in the post. Because signatures may have exposed the private key, move your funds to your own new addresses, using keys obtained after the update. Write down and verify the backup, make the transfer, wait for confirmation, and stop using the old account. Ledger says the recovery phrase is not affected. Other apps, and accounts that do not use Schnorr in random-nonce mode, need no action."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "ledger|fp:1846079c1143c19b"
"parent": "liana-2026-12-12-security-alert-upd"
"enPublishedAt": "2026-12-15T10:50:13.959Z"
"links":
  - "label": "x.com - Ledger"
    "url": "https://x.com/Ledger/status/2132787556467036267"
  - "label": "www.ledger.com"
    "url": "https://www.ledger.com/blog-os-randomness-signatures-technical-report"
---
