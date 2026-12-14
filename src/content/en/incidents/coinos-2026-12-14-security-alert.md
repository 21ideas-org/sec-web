---
"title": "Coinos restricts new account names to a-z and 0-9 after Unicode lookalike names were accepted"
"description": "Per the commit description, the previous rule allowed any Unicode letter in a name, so visually indistinguishable variants such as ａｄａｍ (fullwidth) passed validation and were stopped only by the names registrar refusing them. New names are now accepted only with characters a-z and 0-9; a name an account already has is kept when settings are saved."
"pubDate": "2026-12-14T16:20:34.861Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
  - "node_operators"
"product": "coinos-server"
"vendor": "Coinos"
"action": "If you run your own coinos-server instance, deploy a build that includes this commit (linked in the post) at your next update; if the change is already in your build, no action is needed. Note the limit of the fix: names registered earlier stay as they are, so before sending to a recipient's name, confirm its spelling with the recipient through a separate channel. Users of the hosted service need no separate action."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "coinos server|fp:7c1eded4c8513c24"
"enPublishedAt": "2026-12-14T16:40:07.785Z"
"links":
  - "label": "git.coinos.io"
    "url": "https://git.coinos.io/coinos-server.git/commit/?id=e60e2694f2eb9dccf981615cfbe33a55c00d35a2"
---
