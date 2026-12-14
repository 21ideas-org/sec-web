---
"title": "Liana explains how to avoid reusing the affected Ledger account when migrating"
"description": "Liana clarified the procedure for users whose wallet needs migrating after the Ledger Taproot flaw and who want to keep using the same Ledger device. They must either generate a new seed or use a new account in the BIP-32 sense. To avoid staying on the potentially compromised account, the source explains how to check the account number currently in use in Liana. The remaining checks before migrating are in the source's article."
"pubDate": "2026-12-14T16:30:18.008Z"
"statusTags": []
"audience":
  - "holders"
"product": "ledger taproot signing"
"vendor": "Liana / Wizardsardine"
"action": "If your Liana wallet needs migrating after the Ledger Taproot flaw and you want to reuse that Ledger, either generate a new seed or use a new BIP-32 account. First find your current account number: open Settings > Wallet, and under \"Fingerprint aliases:\" find your Ledger; its fingerprint is the code next to its name. In \"Wallet descriptor:\", scroll to that fingerprint. The key reads [fingerprint/48'/0'/N'/2'], and N is the account number. When you create your new wallet, pick a different number for this Ledger in the \"Key path account:\" list (Liana defaults to Account #0), so the new wallet does not reuse the potentially compromised account. Other checks before migrating are in the source's article."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "ledger|fp:1846079c1143c19b"
"parent": "liana-2026-12-12-security-alert-upd"
"enPublishedAt": "2026-12-14T16:50:13.294Z"
"links":
  - "label": "x.com - lianabitcoin"
    "url": "https://x.com/lianabitcoin/status/2132512932172870034"
---
