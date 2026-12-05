---
"title": "Coinos: hot wallet keys stolen, service has moved to a new hot wallet"
"description": "A commit dated 2026-12-04 in the Coinos server repository says that the keys of the bitcoin hot wallet were stolen and the service moved to a new hot wallet. Users are still paying deposit addresses issued by the old wallet: the change marks the old wallet as legacy in the server configuration so that such incoming payments are still credited to the account, while a separate job on the host moves the coins from it to the new wallet. The commit link is in the post."
"pubDate": "2026-12-05T05:10:36.292Z"
"statusTags":
  - "exploitation_confirmed"
"audience":
  - "holders"
"product": "coinos hot wallet"
"vendor": "Coinos"
"action": "If you use Coinos: do not send funds to previously issued deposit addresses, including those you saved or placed in invoices, QR codes or automatic payments. Before each deposit, request a fresh address in your account, and update any addresses you have given to payers. According to the service, the old wallet's keys are in the attacker's hands, so there is no guarantee of what happens to coins already sent to old addresses. If there is a discrepancy in crediting, contact the service's support."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "coinos hot wallet|fp:e26d3c32daac7191"
"enPublishedAt": "2026-12-05T05:50:13.655Z"
"links":
  - "label": "git.coinos.io"
    "url": "https://git.coinos.io/coinos-server.git/commit/?id=dfe22eee4e698731c3e31420250bb158f2d4b2d5"
---
