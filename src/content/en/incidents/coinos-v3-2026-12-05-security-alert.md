---
"title": "Coinos: old Ark server key stolen in breach, coins being moved to new server"
"description": "According to a Coinos commit, the server key of the old Ark host was stolen in the December 4, 2026 breach, and that host has been retired. The coinosv3 app build (5bf43a1) now points the \"coinos\" profile to the new Ark server. For wallets that still hold coins on the old server, it asks the migration service for a deposit address (with a separate key for each migration), sends the coins there, and the service pays the same amount on the new server from its float wallet. Payouts are designed to withstand restarts. Whoever holds the stolen key can co-sign a second spend of their own old coins. Limits introduced against this: boarding is disabled on the old server, and each migration above maxSat, as well as all migrations beyond the dailySat daily limit per UTC day, waits for manual administrator approval."
"pubDate": "2026-12-05T05:10:36.292Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
  - "developers"
"product": "coinos ark server"
"vendor": "Coinos"
"action": "If you hold Coinos v3 Spending coins on the old Ark server: switch to the app build with this change so the coins are migrated to the new server. Note that a migration above maxSat and all migrations beyond the dailySat limit per UTC day will be delayed until an administrator approves them. Boarding on the old server is disabled; do not send new funds there. If your coins are already on the new server or you are on the build with this change, no additional action is required. The commit is linked in the post."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "coinos ark server|fp:dd06a950231b38bd"
"enPublishedAt": "2026-12-05T06:00:24.442Z"
"links":
  - "label": "git.coinos.io"
    "url": "https://git.coinos.io/coinosv3-server.git/commit/?id=c13388dc345f74b194eb106680a0cf9cf6da013f"
---
