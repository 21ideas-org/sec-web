---
"title": "Independent researcher reports thefts from taproot addresses on Ledger devices; Ledger has not publicly confirmed"
"description": "This is the full text of a post by an independent researcher that Coldcard only retweeted; it is not a statement from the vendor. The researcher says that over the past several days they helped people whose taproot (bc1p…) Bitcoin addresses were emptied, while balances on other addresses from the same seed phrase were left untouched. They say they confirmed that Ledger devices running software older than Ledger OS 2.6.0 can potentially expose the taproot private key under certain conditions, but their research indicates Ledger seed phrases are not compromised. Technical details and proof were sent to Ledger's security team, and a write-up is promised later. Ledger has not yet publicly confirmed the issue; this is the author's own independent analysis."
"pubDate": "2026-12-10T23:20:16.998Z"
"statusTags":
  - "exploitation_confirmed"
"audience":
  - "holders"
"product": "ledger firmware"
"vendor": "Coinkite / Coldcard"
"action": "Applies to Ledger owners who keep bitcoin on taproot (bc1p…) addresses; according to the researcher, devices running software older than Ledger OS 2.6.0 are affected. Immediately: 1) update the Ledger firmware and the Bitcoin app to the latest versions; 2) only after that, move your taproot funds to your own new, previously unused address on the device, or, as best practice, to your own new seed phrase generated on the device. Write down and verify the backup, transfer the funds and wait for confirmation, then retire the old wallet. The researcher does not name other addresses from the same seed as affected."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "ledger firmware|fp:3df3296ece362ccb"
"enPublishedAt": "2026-12-10T23:30:17.027Z"
"links":
  - "label": "x.com - COLDCARDwallet"
    "url": "https://x.com/COLDCARDwallet/status/2131166986562585035"
---
