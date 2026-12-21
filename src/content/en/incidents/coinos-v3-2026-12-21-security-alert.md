---
"title": "Coinos changes Lightning receives so a self-wiping browser no longer loses the incoming coin"
"description": "Coinos has published a change to how its wallet handles incoming Lightning payments. According to the change, a Lightning receive could previously be lost if it was claimed in a browser that wipes its own data when closed, such as Tor Browser. With the change, the claimed coin is posted to the wallet's own mailbox, so the receive reaches every device connected to that wallet instead of existing only in the browser session that claimed it.\n\nWhat went wrong\n\nThe problem was where a received payment lived after it was claimed. If the claimed coin existed only in that browser, closing a browser that erases itself on exit removed that copy as well. Coinos names Tor as an example. For the user, the result could be a Lightning payment that had arrived and been claimed but was no longer available in the wallet.\n\nWhat changes\n\nCoinos says the claimed coin is now posted to the wallet's own mailbox. Because the mailbox belongs to the wallet rather than to one browser, every device on the wallet can pick up the receive. Closing or wiping one browser therefore no longer removes it.\n\nWho is affected\n\nThe issue mainly concerned Coinos users who receive Lightning payments in a browser that clears its data on close, including Tor Browser. It also matters to anyone who uses the same Coinos wallet on several devices, since a receive is now meant to appear on all of them.\n\nWhat remains unclear\n\nThe notice does not name a version or say when the change reached users. It also does not say whether any receives were actually lost or whether coins lost before the change can be recovered. Users who think a Lightning payment went missing after closing a self-wiping browser should contact Coinos directly. This notice does not answer that question."
"pubDate": "2026-12-21T18:51:36.590Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
  - "developers"
"product": "coinos v3"
"vendor": "Coinos"
"hijacked": false
"unsafeInstruction": false
"incidentKey": "coinos|product-fp:9cb0dba1a54d881c"
"enPublishedAt": "2026-12-21T18:55:02.235Z"
"links":
  - "label": "git.coinos.io"
    "url": "https://git.coinos.io/coinosv3.git/commit/?id=25c49f34b5df57641c8c3a5caa495571f82c10c9"
---
