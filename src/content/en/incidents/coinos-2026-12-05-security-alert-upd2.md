---
"title": "Coinos fixes signature verification order for pubkey changes"
"description": "According to the commit description, when a user updated their pubkey to one held by an anonymous account, that account's user: pointer was deleted before the signed challenge was verified. As a result, a request with a bad signature still detached the key from its account. The commit moves the unlinking to after the signature has been successfully verified."
"pubDate": "2026-12-05T05:10:36.292Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
  - "node_operators"
"product": "coinos server"
"vendor": "Coinos"
"action": "If you run your own coinos-server instance, deploy a build that includes this commit (linked in the post) at your next update; instances whose build already includes this fix need no action. Users of the hosted service do not need to do anything. If the key has been detached from your account, restore access through the instance owner."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "coinos server|fp:09793b7b8dc1f8ef"
"enPublishedAt": "2026-12-05T05:30:20.783Z"
"links":
  - "label": "git.coinos.io"
    "url": "https://git.coinos.io/coinos-server.git/commit/?id=74939c517b51a08e88106e10b93aafc9988cdb98"
---
