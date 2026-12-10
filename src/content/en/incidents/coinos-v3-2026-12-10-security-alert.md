---
"title": "Coinos v3 wallet could not find Lightning-receive coins left on the retired Ark server: 294 coins, 1,543,819 sats, 93 wallets"
"description": "Per the Coinos commit, a receive is claimed to a fresh key per invoice, and the mailbox carries only its pending notice. A device that lost its record of the old server (or never got the claim) therefore cannot find its coins. A community member reported two coins from Dec 3 Lightning receives (4,736 and 4,940 sats) still unspent on the old server. Across the old server there are 294 such coins, 1,543,819 sats, 93 wallets; Coinos puts each of them into its owner's old-server mailbox. The fix: a mailbox coin paid to a key past the counter is now searched for further (in steps, up to key 8192, pubkeys only, once per session) instead of being refused as not ours. The once-per-wallet look at the retired server also runs again (probed2), including for wallets that still hold a record there, so new deliveries are read and moved."
"pubDate": "2026-12-10T03:10:54.021Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
  - "developers"
"product": "coinos v3"
"vendor": "Coinos"
"action": "If you deploy or build Coinos v3 code with Ark features and Lightning receives: use a build that includes these fixes (the further search for mailbox coins paid to a key past the counter, and the repeated look at the retired server, including wallets with a saved record of it). Without them, the wallet does not find coins placed in the old server's mailbox and rejects them as not its own. If you are already on a build with these fixes, no action is needed. The commit is linked in the post."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "coinos|product-fp:8daabafd9e09f9d7"
"enPublishedAt": "2026-12-10T03:20:30.191Z"
"links":
  - "label": "git.coinos.io"
    "url": "https://git.coinos.io/coinosv3.git/commit/?id=737f2f3b9034de6889730e5b095925da39fec04d"
---
