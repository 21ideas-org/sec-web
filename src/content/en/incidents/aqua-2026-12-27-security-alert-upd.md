---
"title": "AQUA Wallet 0.5.4 and earlier let a malicious swap provider overcharge Lightning payments"
"description": "AQUA Wallet versions 0.5.4 and earlier did not fully check the amounts that their Lightning swap provider sent back during a swap. A malicious or compromised provider could have taken more from a user than the user agreed to. The same was true of whoever controls the provider API host the wallet is configured to use. The AQUA Wallet project disclosed the flaw on 27 December 2026 and fixed it in version 1.0.0. AQUA says it is not aware of any exploitation.\n\nHow the flaw worked\n\nAQUA uses Boltz-style submarine swaps to connect Lightning payments with on-chain funds. In these swaps the wallet relies on the amounts the provider returns, so the wallet should check them before acting. According to the advisory, version 0.5.4 did not check them in either direction.\n\nWhen sending a Lightning payment, the wallet funded whatever amount the provider asked for. The review screen still showed the invoice amount and the published fee, so the user could approve what looked like a normal payment while the wallet locked up more. The advisory traces this to `new_submarine`. It used the provider's `expected_amount` as the amount to fund, and the response validation did not check that value.\n\nWhen receiving through Lightning, the provider could lock up less L-BTC than it had promised. The wallet claimed those funds anyway, and claiming them revealed the swap preimage. The advisory says `new_reverse` kept the requested amount, discarded the provider's `onchain_amount`, and did not check it in the response validation.\n\nThe advisory names the library revisions involved in 0.5.4 as `boltz-dart` d04df7b and `boltz-rust` a5aec30.\n\nWho is affected\n\nThe flaw affects AQUA Wallet users on version 0.5.4 or earlier who send or receive Lightning payments through the wallet's swaps. It can only be exploited if the swap provider acts maliciously or is compromised, or if someone controls the configured provider API host. An honest provider on an uncompromised host would not trigger the loss.\n\nWhat changed in 1.0.0\n\nVersion 1.0.0 adds three checks:\n\n- It refuses to fund a send when the lockup amount is more than the invoice plus the fees shown to the user.\n- It refuses a receive when the promised on-chain amount is below the expected minimum.\n- It checks the on-chain lockup value before claiming a receive.\n\nWhat to do\n\nThe project's instruction is to update AQUA Wallet to 1.0.0 or later. As our own precaution, consider not using AQUA's Lightning send or receive until you have updated. That is when the unchecked amounts could cost you.\n\nThe flaw was reported by @rperezlob."
"pubDate": "2026-12-27T18:22:20.883Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
"product": "aqua wallet"
"vendor": "Aqua Wallet"
"hijacked": false
"unsafeInstruction": false
"incidentKey": "aqua wallet|GHSA-VG72-5X7M-2JVC"
"enPublishedAt": "2026-12-27T18:25:02.172Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/AquaWallet/aqua-wallet/security/advisories/GHSA-vg72-5x7m-2jvc"
---
