---
"title": "Researchers report Ledger Bitcoin app older than 2.6.0 may expose Taproot address private key"
"description": "Researchers report that Ledger Bitcoin app versions below 2.6.0 can expose the private key of a Taproot (bc1p) address when sending or signing, and that wallets have been drained. Robert Clarke said he helped people whose Taproot addresses were emptied while other addresses on the same recovery phrase were untouched. SlowMist founder Yu Xian reported a flaw in how these versions sign from Taproot addresses. Ledger has not confirmed the reports. The relevant 2.6.0 is the Bitcoin app in My Ledger, not Ledger OS. Reports cover bc1p accounts; bc1q, 1 and 3 addresses are not mentioned. A patched version is available."
"pubDate": "2026-12-11T08:50:33.766Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
"product": "ledger bitcoin app"
"vendor": "Foundation Devices / Passport"
"action": "If your Ledger has a Taproot (bc1p) account, do not send, sign from, or add funds to those addresses until you update. Update the Bitcoin app to 2.6.0 or newer in Ledger Wallet. If that version is not offered, update Ledger OS first. Enter your recovery phrase only on the Ledger device itself. Then create a wallet with a new recovery phrase and check the receiving address on its screen. If you hold Ordinals or Runes, move them first and wait for confirmation. Then move the full balance of every affected bc1p address to your own new addresses in that wallet, wait for confirmation, stop using the old addresses, and do not reset the old Ledger before the transfer. If none of your funded accounts use bc1p, just update the app."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "ledger bitcoin app|fp:9a3d652832630f6d"
"enPublishedAt": "2026-12-11T09:00:19.140Z"
"links":
  - "label": "foundation.xyz"
    "url": "https://foundation.xyz/blog/ledger-taproot-vulnerability"
---
