---
"title": "Bisq 1.10.13: Tor security release, signed node address claims and new DAO consensus rules"
"description": "According to the project, Bisq 1.10.13 has been released. The vendor calls it an important security update that includes the latest Tor security release (Tor library v1.0.3, Tor 0.4.9.17) and says updating is required to continue trading and using BSQ or the DAO. Outbound Tor connections now sign their first sender-address claim with the node's onion service key. Inbound connections can no longer displace outbound ones or forge node capability observations. BSQ swaps now require P2WPKH inputs and signature checks on unconfirmed swap transactions. Bisq data directories on Linux and macOS are restricted to owner-only permissions. Separately, two DAO consensus rules are introduced: one activates at block 980 500 (expected about December 17, 2026), the other applies from the DAO cycle with RESULT block 983 577. The source names no specific vulnerabilities and gives no evidence of exploitation."
"pubDate": "2026-12-09T19:30:47.314Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
  - "node_operators"
  - "developers"
"product": "bisq"
"vendor": "Bisq"
"action": "If you use Bisq, update to 1.10.13; the vendor says this is required to continue trading and using BSQ and the DAO. Seed node operators must update before activation at block 980 500 (expected about December 17, 2026) and before the vote-reveal phase at block 983 117. Voters should update before the blind-vote phase at block 982 657. Update API and CLI clients together with the daemon, because taking an offer by ID alone is no longer accepted. Headless applications on a fresh data directory need a one-time --acceptTerms=true. Unsigned inbound address claims are accepted only until January 7, 2027 at 00:00 UTC. The release is linked in this post."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "bisq|product-fp:86607a2b82ddf651"
"enPublishedAt": "2026-12-09T19:40:14.434Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/bisq-network/bisq/releases/tag/v1.10.13"
---
