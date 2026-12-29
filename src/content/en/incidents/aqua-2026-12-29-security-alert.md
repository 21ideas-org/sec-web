---
"title": "AQUA wallet fixes seed QR screen that allowed screenshots of the recovery phrase"
"description": "AQUA, the self-custody wallet published by Aqua Wallet, did not block screenshots or screen recording on its seed QR screen in version 0.5.4 and earlier. That screen shows the wallet's recovery phrase as a QR code and as digits, so any screenshot or recording of it contains the full recovery phrase. Anyone who obtains that image can take the funds in the wallet. The problem is fixed in AQUA 1.0.0.\n\nThe legacy wallet screen, which could show an old recovery phrase, had the same flaw. On Android, the app's normal recovery phrase screen already had this protection. These two screens did not.\n\nWho is affected\n\nThe advisory rates the severity as Low. There is no remote attack. The user has to open the seed QR screen, which sits in a hidden experimental menu. A captured image then has to reach an attacker. The advisory gives two examples: a malicious app that the user allowed to record the screen, or a photo library that syncs to the cloud.\n\nYou are exposed only if you ran AQUA 0.5.4 or earlier, opened one of these screens, and a screenshot or recording of it was made.\n\nWhat changed in 1.0.0\n\nOn Android, the seed QR screen now blocks screenshots and screen recording. The legacy wallet screen has been removed on all platforms. iOS has no equivalent setting for blocking screenshots, so on iPhone the app cannot stop you from capturing the screen. The developers advise iOS users not to screenshot their recovery phrase or seed QR.\n\nWhat to do\n\nUpdate AQUA to the latest version. Updating does not remove images you have already taken.\n\nIf you took a screenshot of the seed QR screen or the legacy wallet screen, the developers say to delete it from your device and from any cloud backup. A screen recording of either screen exposes the phrase in the same way, so treat any such recording the same.\n\nThe developers say that if someone else could have seen the image, you should create a new wallet and move your funds to it. That covers an image that was synced to a cloud library, shared, or captured while an untrusted app had permission to record the screen. If you are unsure, assume it could have been seen.\n\nIf you need to move funds, these precautions apply. They are general safeguards, not part of the vendor's advisory. Create the new wallet on a device you trust and that is unaffected. If a screen-recording app you did not trust was installed, do not treat that phone as trusted just because AQUA has been updated. Write down the new wallet's backup and verify it before you send anything. Check the receiving address on a trusted device, and send only to an address in the new wallet that you control. Keep access to the old wallet until the transfer is confirmed.\n\nCredits\n\nThe seed QR issue was reported by @ibnu76 and independently by @errraB. The legacy wallet screen issue was reported by @iblitzc0de."
"pubDate": "2026-12-29T22:22:20.552Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
"product": "aqua wallet"
"vendor": "Aqua Wallet"
"hijacked": false
"unsafeInstruction": false
"incidentKey": "aqua wallet|GHSA-8XHF-5FGR-VRGM"
"enPublishedAt": "2026-12-29T22:25:04.655Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/AquaWallet/aqua-wallet/security/advisories/GHSA-8xhf-5fgr-vrgm"
---
