---
"title": "Coinos: failed Lightning payment refunds and change were known to only one device"
"description": "A user reported that a 13,000-sat receipt went into three failed payments. The last revocation created an 11,779-sat refund coin alongside 1,221 sats of change. Both were spendable, but only the browser that performed the revocation knew about them, and its last ark snapshot predated the revocation. Refunds and change had no server-side delivery, and in-flight Lightning payments were not synced, so another device saw the coin spent and nothing returned.\n\nThe vendor has released a fix. Refunds and change are now posted to the wallet's own mailbox, with refunds blinded using the refund key. Every device, and any restore, picks up these coins from the mailbox. A coin whose last arkoor step was signed by another of the wallet's keys is adopted as change or a refund without a “Received” entry. Lightning claims and payments from another person to a fresh key still count as receipts."
"pubDate": "2026-12-15T04:31:27.770Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
"product": "coinos wallet"
"vendor": "Coinos"
"action": "If you use this wallet and, after a failed Lightning payment or a send, saw missing change or an unreturned refund on another device or after a restore, update to a build with these fixes on all your devices. Every device, and any restore, will then pick up refund and change coins from the wallet's mailbox. Your funds remain on your keys, and you do not need to replace your keys or seed. Installations that already have these fixes need no action."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "coinos wallet|fp:26165c30676fbe99"
"enPublishedAt": "2026-12-15T04:40:12.313Z"
"links":
  - "label": "git.coinos.io"
    "url": "https://git.coinos.io/coinosv3.git/commit/?id=5937ce6431e709a56d0466b1bfb3fb98d2221db5"
---
