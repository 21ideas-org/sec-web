---
"title": "Coinos mint enters closed mode for wind-down: no deposits or Lightning withdrawals until 2027-01-08"
"description": "According to a Coinos commit, the Coinos mint has been switched to a closed mode. Mint and melt requests are refused with a closure message, and NUT-04/05 are shown as disabled in the mint info. Keys, keysets, checkstate, swap and restore still work, so wallets can show balances, restore from seed and create a token for a manual payout. The Lightning backend is replaced by a stub that returns an error for every payment and payment-status call, so melts that are already pending stay pending."
"pubDate": "2026-12-14T16:20:34.861Z"
"statusTags": []
"audience":
  - "holders"
"product": "coinos mint"
"vendor": "Coinos"
"action": "If you hold a balance in this mint, do not make new deposits, since minting is disabled. Lightning withdrawals are unavailable until 2027-01-08, the date given by the source, and pending melts will remain pending, so do not count on them completing. Balances and restore from seed still work: keep your wallet seed or backup safe and confirm that your tokens restore. The source describes a manual payout against a token handed in as the only way to get funds out during this period. Follow only Coinos's own official procedure, and never hand over tokens or your seed in response to third-party requests. Holders in other mints are not affected."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "coinos mint|fp:6cb0dda014bf6001"
"enPublishedAt": "2026-12-14T16:30:10.817Z"
"links":
  - "label": "git.coinos.io"
    "url": "https://git.coinos.io/coinos-server.git/commit/?id=7121eeac30d464e66dd6fc4b51cef4a5de2d1911"
---
