---
"title": "AQUA Wallet on Android could be opened without its PIN by another app"
"description": "AQUA Wallet has disclosed a flaw in its Android app. Someone holding an unlocked phone could open the wallet, or view its recovery phrase, without entering the AQUA PIN. The developers rate the issue Low severity and say they know of no case where it was used. It is fixed in AQUA 1.0.0.\n\nWhat went wrong\n\nOn Android, AQUA 0.5.4 and earlier let another app choose the first screen AQUA displayed when it launched. Some screens did not ask for the PIN or biometrics when opened that way. The result was a bypass of the app's lock, including access to the screen showing the recovery phrase.\n\nThe advisory explains why that matters. Anyone who has the recovery phrase can take the funds in that wallet. They can do this later and from another device, so the risk continues after the phone is back in your hands.\n\nWho is affected\n\nThe advisory describes the problem on Android, in AQUA 0.5.4 and earlier. Exploiting it was not possible remotely. A person needed your phone while it was unlocked and a way to send a special launch command to AQUA.\n\nThe fix\n\nAQUA 1.0.0 stops other apps from choosing the first screen. If a passcode is set, AQUA asks for it before opening the wallet. The developers say version 1.0.0 is a rewrite of the app. It was already in development when the report arrived, and its design did not have this problem.\n\nWhat to do\n\nAQUA's advice is to update to the latest version and set a passcode. The passcode matters because 1.0.0 only asks for it before opening the wallet if one has been set.\n\nIf someone else could have seen your recovery phrase, AQUA advises creating a new wallet and moving your funds to it. Updating the app does not protect a phrase that has already been seen, and it does not on its own make the phone trustworthy. Create the new wallet on a device you trust and that nobody else has had access to. Generate fresh keys there, then record the new backup and verify it before moving anything. Before sending, check the receiving address of the new wallet on that trusted device. Keep access to the old wallet until the transfer is confirmed.\n\nThe issue was reported by a researcher credited as christos-cantina-security."
"pubDate": "2026-12-27T17:41:57.663Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
"product": "aqua wallet"
"vendor": "Aqua Wallet"
"hijacked": false
"unsafeInstruction": false
"incidentKey": "aqua wallet|GHSA-2WM6-WVCV-4PF6"
"enPublishedAt": "2026-12-27T17:45:06.250Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/AquaWallet/aqua-wallet/security/advisories/GHSA-2wm6-wvcv-4pf6"
---
