---
"title": "Keystone: ESET exposes Android trojan TZRat that streams the screen and logs input, including the lock-screen PIN"
"description": "Keystone reports that ESET has described a new Android trojan, TZRat. It poses as Chrome (not from Google Play) and asks for Accessibility access, then expands its own permissions. It streams the screen to the attacker without a casting indicator and logs all input, including passwords and the lock-screen PIN. It also reads SMS and notifications, where 2FA codes arrive. A \"system update\" or \"battery critically low\" screen that cannot be closed is shown to hide the activity, and the trojan taps \"Cancel\" on uninstall prompts. Anything shown or typed on the phone screen, including a wallet or seed phrase, is visible to the attacker. This is the vendor's retelling of third-party research; the source gives no attack details of its own and no number of victims."
"pubDate": "2026-12-02T16:30:57.744Z"
"statusTags": []
"audience":
  - "holders"
"product": "android"
"vendor": "Keystone"
"action": "If you use a wallet on Android or enter or store a seed there, check for: an app with Accessibility access (especially a \"Chrome\" not installed from Google Play), an update or low-battery screen that won't close, and wireless debugging turned on without your action. Keystone advises installing apps only from Google Play with Play Protect on, not generating a seed on the phone, and removing any seed from notes and screenshots. If a seed was shown or stored on a phone with these signs, create a new seed in a trusted, unaffected environment, write down the backup and verify it, move your funds to your own new addresses and wait for confirmation, then retire the old wallet."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "android|fp:504547039d4f7a22"
"enPublishedAt": "2026-12-02T16:40:15.744Z"
"links":
  - "label": "x.com - KeystoneWallet"
    "url": "https://x.com/KeystoneWallet/status/2128164786550849833"
---
