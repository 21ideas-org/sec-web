---
"title": "Specter urges bootloader builders to enable readout and write protection so chip attacks destroy the device secret instead of stealing it"
"description": "Specter is advising anyone who builds its bootloader to enable readout and write protection on the chip. The guidance, published on December 22, 2026 by the Specter Desktop account, aims to ensure that an attacker with physical access to the device can destroy the device secret but cannot steal it. The post does not report a specific attack, a newly discovered flaw or any affected versions. It explains how the protections work and what they cost.\n\nWho this concerns\n\nThe recommendation is aimed at people who build the Specter bootloader themselves and so choose its protection settings. The post does not say whether any existing build ships with these protections on or off. It also does not ask people who already use a device to take any action.\n\nWhat readout protection does\n\nAccording to Specter, RDP Level 1 blocks external readout of the chip's internal flash memory. Specter notes that this protection has a limit. An attacker can still erase the chip, but doing so also destroys the device secret. The project says this makes the attack visible. After an erase, the anti-phishing words that appear the next time you enter your PIN will be different. If the words you see after entering your PIN do not match the ones you expect, the device may have been tampered with.\n\nWhat write protection does\n\nWrite protection covers the start-up code, the bootloader and the firmware. If write protection is later removed, the entire flash is wiped, and that includes the device secret. Anyone who enables it should understand that it cannot be quietly switched off later without losing what is stored on the chip.\n\nThe irreversible option\n\nSpecter also warns about the strongest level of readout protection. It cannot be undone, and it is blocked by default. The project's advice is to \"think twice\" before enabling it. A builder who enables it accepts a permanent change to the chip.\n\nWhy it matters\n\nSpecter's design choice is that a successful attack on the chip should cost the attacker the secret, not give it to them. When an erase destroys the secret and changes the anti-phishing words, tampering is noticeable when the owner next enters their PIN, instead of going unnoticed. For builders, the trade-off is clear. RDP Level 1 and write protection add this safeguard. Removing write protection wipes the chip. The strongest readout setting is permanent and needs a deliberate decision."
"pubDate": "2026-12-22T15:12:41.314Z"
"statusTags": []
"audience":
  - "holders"
"product": "specter diy"
"vendor": "Specter Desktop"
"hijacked": false
"unsafeInstruction": false
"incidentKey": "specter diy|fp:7efdbe58c5c023af"
"enPublishedAt": "2026-12-22T15:15:02.679Z"
"links":
  - "label": "x.com - SpecterDIY"
    "url": "https://x.com/SpecterDIY/status/2135389989965893749"
---
