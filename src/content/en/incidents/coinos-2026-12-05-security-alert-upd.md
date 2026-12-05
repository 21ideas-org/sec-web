---
"title": "Coinos added a PIN check lockout after ten wrong PINs in an hour"
"description": "According to the commit description, PIN checks in coinos-server previously had no per-account attempt limit on the PIN endpoint, on sends requiring a PIN, or on the settings update, so anyone holding a stolen session could try every 6-digit PIN from rotating IPs. checkPin() now counts wrong PINs per account: after ten in an hour, every PIN check fails, including with the correct PIN, until the hour is up, and the PIN endpoint responds with 429. A missing PIN is not counted, and the correct PIN clears the count."
"pubDate": "2026-12-05T05:10:36.292Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
  - "developers"
"product": "coinos server"
"vendor": "Coinos"
"action": "If you run your own coinos-server instance, deploy a build that includes this commit (the commit link is in the post); if you already have these changes, no action is required. Note a side effect of the new behavior: after ten wrong attempts in an hour, even the correct PIN is no longer accepted, and access returns once the hour is up."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "coinos server|fp:048f474d568ea438"
"enPublishedAt": "2026-12-05T05:40:13.049Z"
"links":
  - "label": "git.coinos.io"
    "url": "https://git.coinos.io/coinos-server.git/commit/?id=c3e2e37e9b0186814a5d9cc04b9c728427e4f0cd"
---
