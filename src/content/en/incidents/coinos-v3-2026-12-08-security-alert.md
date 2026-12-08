---
"title": "Coinos: change sent to a new address past the scanned range was not counted, understating the balance"
"description": "According to a user report, a send of 2,000,000 appeared as \"Sent 7,083,592\". The change went to the next change address, which was not yet in addrMap, so applySentTx treated it as a payment to the recipient: the change coin was not recorded and the balance dropped by its amount. The vendor has released a fix: applySentTx now recognizes the wallet's own address just past the frontier of either chain and registers it. A recorded history row is also recalculated on rescan if all inputs are visibly the wallet's own and the new amount is smaller."
"pubDate": "2026-12-08T07:10:28.372Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
"product": "coinos wallet"
"vendor": "Coinos"
"action": "If you use this wallet and, after sending, saw an inflated amount in a history row or a balance drop equal to the change, update to a build with these fixes, then rescan so the history row is recalculated and the change coin is counted. The funds remain at your addresses, and no key or seed replacement is required. No action is needed on installations that already have these fixes."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "coinos wallet|fp:b11d6f9e5dcb2214"
"enPublishedAt": "2026-12-08T07:20:28.546Z"
"links":
  - "label": "git.coinos.io"
    "url": "https://git.coinos.io/coinosv3.git/commit/?id=5a8b81ef34124e1645b744cacdd34582b42dcc2e"
---
