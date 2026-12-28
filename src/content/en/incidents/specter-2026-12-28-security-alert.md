---
"title": "Specter signers can show transaction timelocks before you sign"
"description": "Specter, the Bitcoin signing device used with Specter Desktop, can show a transaction's timing conditions on its signing screen in firmware v1.10.3 and later. This lets you check on the device itself whether a pre-signed transaction can be spent sooner than you intended. This matters most if you rely on delays, for example in an inheritance or recovery plan.\n\nThe Specter announcement does not report an incident or a vulnerability. It describes a display feature that helps signers catch one specific kind of manipulation.\n\nWhy the timing fields matter\n\nA Bitcoin transaction includes conditions on when it becomes valid, as well as an amount and a destination. The `nLockTime` field can make a transaction invalid before a certain date or block height. The `nSequence` field on each input can add a relative delay, so the transaction becomes valid only some time after that input confirms.\n\nThese fields matter when you sign a transaction now that should only become valid later. Specter's example is a recovery plan with a 90-day delay. If compromised wallet software changed that delay to 1 day, the transaction could become valid much sooner than planned. This is an illustrative scenario from Specter, not a reported attack.\n\nWhat Specter now shows\n\nIn firmware v1.10.3 and later, you can open detailed information on the Specter signing screen. The device then shows the transaction version, `nLockTime` and the `nSequence` value of each input. If the locktime is a timestamp, it appears as a date. A relative delay appears in days or blocks, not only as a raw number.\n\nBecause the device shows these values, you do not have to trust the wallet software on your computer to report the delay honestly.\n\nWho should check\n\nThis applies if you use a Specter to sign transactions with a locktime or a relative delay. Before you approve such a transaction, open the detailed view and check that the date, block height or delay matches what you set up. If it does not, do not sign.\n\nSpecter gives Electrum's Timelock Recovery plugin as one use case. The plugin creates two pre-signed transactions, and the second one has a relative delay. The plugin's default delay is 90 days, which gives the owner time to cancel. Users of this plugin should check that the delay shown on the Specter matches the delay they chose before signing.\n\nThe display was contributed to the project by community member oren-z0."
"pubDate": "2026-12-28T15:03:05.296Z"
"statusTags": []
"audience":
  - "holders"
"product": "specter diy"
"vendor": "Specter Desktop"
"hijacked": false
"unsafeInstruction": false
"incidentKey": "specter diy|fp:e6682ee88718119e"
"enPublishedAt": "2026-12-28T15:05:02.490Z"
"links":
  - "label": "x.com - SpecterDIY"
    "url": "https://x.com/SpecterDIY/status/2137564320141623751"
---
