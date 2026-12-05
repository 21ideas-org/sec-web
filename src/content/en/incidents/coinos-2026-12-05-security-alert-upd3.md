---
"title": "Coinos fixes /migrate: registrar name came from the form, letting any logged-in account claim another user's name"
"description": "According to a Coinos commit, the /migrate action told the names registrar which v3 identity may claim a name, using the username field from the submitted form. As a result, any logged-in account could submit another user's name and be granted it. The name is now taken from the session (/me), and when there is no session the action is refused before any sweeping or flagging."
"pubDate": "2026-12-05T05:10:36.292Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
  - "developers"
"product": "coinos ui"
"vendor": "Coinos"
"action": "If you deploy or build the Coinos v3 interface code, use a build that includes this fix (the name comes from the /me session, and requests without a session are refused before sweeping and flagging). On code without it, any logged-in account can claim another user's name with the registrar. If you are already on a build with this fix, no action is needed. The commit is linked in the post."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "coinos|product-fp:15bb05cb01d33332"
"enPublishedAt": "2026-12-05T05:20:27.981Z"
"links":
  - "label": "git.coinos.io"
    "url": "https://git.coinos.io/coinos-ui.git/commit/?id=374afce1c93e25373eadce258edaa0398fb99faf"
---
