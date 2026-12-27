---
"title": "AQUA wallet bug can leave Lightning-to-Liquid receives unclaimed; fixed in 1.0.1"
"description": "AQUA, the Aqua Wallet app, has disclosed a bug that can leave a paid Lightning receive unclaimed. The Lightning payment settles, but the L-BTC never reaches the wallet. The funds are not lost. The advisory says they stay locked and recoverable until the swap is claimed. Version 1.0.1 fixes the problem and recovers affected swaps.\n\nWhat happened\n\nWhen AQUA receives a Lightning payment into Liquid, it uses a reverse swap. The sender pays a Lightning invoice. The swap provider then locks L-BTC on chain, and the wallet broadcasts a claim transaction to collect it.\n\nThe provider reports the status `invoice.settled` as soon as it has the payment preimage, which happens before the wallet broadcasts its claim. AQUA's reverse swap status handler treated `invoice.settled` as final. It closed the swap before checking whether a claim transaction existed. If the app stopped, or the claim broadcast failed, during that window, AQUA never retried the claim.\n\nThe result is a receive that looks finished from the Lightning side while the L-BTC stays locked on chain. The provider will not refund a swap once it has the preimage, so the claim is the only way to collect those funds.\n\nWho is affected\n\nThe bug affects swaps created in AQUA's Flutter app from version 0.5.3 (build 270) through 0.5.4.\n\nUpdating to 1.0.0 does not fix an unclaimed swap from those versions. The 1.0.0 migration imported such swaps as completed, so they are hidden as finished. For that reason, the advisory lists 1.0.0 as vulnerable even though swaps created in 1.0.0 or later are not affected by the original bug.\n\nThe likely sign of a problem is a Lightning receive in one of those versions where the sender's payment went through but the L-BTC never arrived.\n\nThe fix\n\nAQUA 1.0.1 checks the lockup on chain, retries the claim, and reopens migrated receives that had no claim on record.\n\nWhat to do\n\nIf you are on 0.5.3 or 0.5.4, you have two options. You can open the affected swap under Swap Orders and select \"Claim swap\", or you can update to 1.0.1.\n\nIf you are on 1.0.0, update to 1.0.1. That version reopens any affected receive that the migration marked as completed."
"pubDate": "2026-12-27T18:42:09.584Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
"product": "aqua wallet"
"vendor": "Aqua Wallet"
"hijacked": false
"unsafeInstruction": false
"incidentKey": "aqua wallet|GHSA-VJ8R-VGQJ-3X63"
"enPublishedAt": "2026-12-27T18:45:02.771Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/AquaWallet/aqua-wallet/security/advisories/GHSA-vj8r-vgqj-3x63"
---
