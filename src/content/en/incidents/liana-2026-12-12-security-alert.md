---
"title": "Liana relays warning: Ledger Taproot signing may reuse a nonce, and some multisig setups are also at risk. Update the Bitcoin app to 2.6.0 or later, then move funds"
"description": "Liana relayed a post by KLoaec. In the author's assessment, Ledger devices may reuse a nonce when signing Taproot transactions, which effectively gives away the private key. At risk are single-sig Taproot setups and multisig setups where one or more Ledger devices are enough to spend without devices from other vendors. Risk is higher with address reuse, a leaked xpub or descriptor, and fee-bumping or RBF. According to the same post, a properly built multivendor multisig is not at risk, though the Ledger key should be rotated. Setups that do not use Taproot, such as segwit, are not affected. This is the author's assessment, not a statement from the vendor."
"pubDate": "2026-12-12T08:50:50.374Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
"product": "ledger bitcoin app"
"vendor": "Liana / Wizardsardine"
"action": "If you use Taproot with Ledger, either single-sig or a multisig where one or more Ledger devices are enough to spend without other vendors' devices: first update the Bitcoin app on the device to 2.6.0 or later. Only then move your funds to your own new addresses under a fresh mnemonic, or rebuild your multisig/Miniscript setup with a fresh mnemonic on the Ledger. The order matters because the problem occurs during signing. Risk is higher with address reuse, a leaked xpub or descriptor, and fee-bumping or RBF. A multivendor multisig is not at risk, but rotate your Ledger key when you have time. If you do not use Taproot (for example, segwit), no action is needed."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "ledger bitcoin app|fp:9a3d652832630f6d"
"parent": "passport-2026-12-11-security-alert"
"enPublishedAt": "2026-12-12T09:20:35.963Z"
"links":
  - "label": "x.com - lianabitcoin"
    "url": "https://x.com/lianabitcoin/status/2131672760183066892"
---
