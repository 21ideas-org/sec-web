---
"title": "Liana: migration guidance for some Taproot setups using Ledger"
"description": "The Liana account shared the full text of a post by a co-founder (not a vendor statement) with specific guidance. Affected: Simple Inheritance template users (single sig to single sig) on Taproot (addresses start with bc1p, not bc1q), and any multisig users where Ledger devices alone are sufficient to spend (not a true multivendor multisig) and who use Taproot in any path. They are advised to migrate to a fresh descriptor. The author says the mnemonic is technically not compromised, and funds are safe unless addresses were reused, the descriptor was shared publicly, or transactions were fee-bumped or RBFed multiple times. The author does not expect any Liana user to be impacted, but calls a compromised key serious and recommends migration. The guidance may be updated as more information arrives."
"pubDate": "2026-12-12T09:01:00.224Z"
"statusTags": []
"audience":
  - "holders"
"product": "ledger"
"vendor": "Liana / Wizardsardine"
"action": "If you use the Simple Inheritance template (single sig to single sig) on Taproot (bc1p addresses, not bc1q), or any Taproot multisig where Ledger devices alone can spend, create a fresh wallet descriptor and move your funds to your own new addresses. In Liana, click the + sign at the top to create a new wallet while the current one stays open. Update your Ledger first, then transfer. The mnemonic is not compromised, so you may use a different Account number on the same key; if unsure, create a fresh mnemonic. Never reuse the same account number without a new mnemonic. Verify your backup, wait for the transfer to confirm, then retire the old wallet. Consider a multivendor multisig."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "ledger|fp:1846079c1143c19b"
"enPublishedAt": "2026-12-12T09:10:13.699Z"
"links":
  - "label": "x.com - lianabitcoin"
    "url": "https://x.com/lianabitcoin/status/2131673129969938836"
---
