---
"title": "Coinos: app now moves Spending coins off the retired Ark server on its own; coins at the exit-depth cap stay behind"
"description": "According to a Coinos commit, the old Ark server's key was stolen in the 4 December 2026 breach, so Coinos set up a new Ark server with a fresh key. The \"coinos\" preset (same id, so all Coinos users follow it) now points to the new server. The old server stays as a hidden, retiring preset that names its successor and a migration service. After connecting, a wallet that still holds spendable coins on the old server opens that wallet (same seed, same keys). It asks the migration service for a deposit address naming the wallet's own address on the new server, then sends the coins there in batches of the largest coins, at most 48 per payment, because the old server cannot run consolidation rounds. The service pays the same amount on the new server, and a notification reports the arrival. Coins at the exit-depth cap are not moved and stay on the old server. The change was tested end to end on regtest against two captaind 0.8.0-coinos servers and the real migration service (19 checks, including batching, caps and restart safety)."
"pubDate": "2026-12-06T07:11:03.853Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
  - "developers"
"product": "coinos v3"
"vendor": "Coinos"
"action": "If you hold Spending coins in Coinos v3 on the old Ark server: switch to an app build that includes this change and connect. Your coins move to your own wallet address on the new server in batches of at most 48 coins per payment, so wait for the arrival notifications and then check what remains on the old server. Coins at the exit-depth cap are not moved automatically and stay on the retired server, whose key was stolen, so factor that into your planning. The wallet still connects even if all your coins are on the retiring server. If your coins are already on the new server, no action is needed. The commit is linked in the post."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "coinos ark server|fp:815b6728e45d191d"
"enPublishedAt": "2026-12-06T07:20:22.168Z"
"links":
  - "label": "git.coinos.io"
    "url": "https://git.coinos.io/coinosv3.git/commit/?id=befa01bc9b2c144c020b403429db20bc5278db93"
---
