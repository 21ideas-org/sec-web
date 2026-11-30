---
"title": "BlueWallet 8.0.4 fixes BitcoinJS security advisories, underpaid fees and multisig co-signing bugs"
"description": "BlueWallet 8.0.4 addresses security advisories in the BitcoinJS library it uses. It also fixes underpaid transaction fees in several cases: 34-byte outputs, change below the dust limit, taproot wallet restore, legacy p2sh multisig, a segwit 1 vB gap and script targets. Other fixes cover multisig co-signing, noble_ecc tweak edge cases, wallet query recovery after Electrum batch limits, recovery of a Realm backup with mismatched keys, and refunds of Lightning sends stranded by the Boltz shutdown. The source does not report key leakage."
"pubDate": "2026-11-30T09:51:00.450Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
"product": "bluewallet"
"vendor": "BlueWallet"
"action": "If you hold funds in BlueWallet and do not yet have these fixes, update the app to 8.0.4 in the coming days, then check that your wallets are accessible and your backup works. Until you update, postpone sending multisig and taproot transactions and large payments: fees may have been underpaid, so a transaction may not confirm. The source does not report key leakage, so replacing your seed is not required. If you already run a build with these fixes, no action is needed."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "bluewallet|product-fp:74c6dd3ed8d7dbb6"
"enPublishedAt": "2026-11-30T10:00:16.053Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/BlueWallet/BlueWallet/releases/tag/v8.0.4"
---
