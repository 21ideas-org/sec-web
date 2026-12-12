---
"title": "Coinkite lists which COLDCARD firmware versions generated weak wallet seeds"
"description": "Check the firmware that generated the seed, even if you have since restored it on another device. Coinkite’s postmortem lists Mk2/Mk3 4.0.1–4.1.9, Mk4/Mk5 standard before 5.6.0 and Q standard before 1.5.0Q as affected. Edge versions before 6.6.0X on Mk4/Mk5 and 6.6.0QX on Q are also affected. A build error made the wallet use MicroPython’s software generator in place of the hardware random number generator. Coinkite estimates about 40 bits of effective entropy on Mk2/Mk3 and 72 bits on Mk4/Mk5/Q against a 128-bit target. The 72-bit estimate lacks independent verification. Coinkite reports that attackers reconstructed keys offline and began stealing funds on July 29, 2026. The total number of victims remains unknown. Coinkite released fixes on July 31. Keylabs verified the fix in Mk5 5.6.2 and 5.6.3 and Q 1.5.2Q and 1.5.3Q. Its review excluded Edge."
"pubDate": "2026-11-24T13:40:04.818Z"
"statusTags": ["exploitation_confirmed","patch_available"]
"audience": ["holders"]
"product": "coldcard firmware"
"vendor": "Coinkite / Coldcard"
"action": "A firmware update cannot repair a weak seed. Importing a seed generated securely elsewhere did not weaken it. Coinkite’s dice exception requires at least 50 fair, independent, private rolls entered through Add Dice Rolls. The sequence must never have been recorded or exposed, and you must have used the final words after mixing. If affected or unsure, install verified firmware for your model. The first fixed versions are 4.2.0 for Mk2/Mk3, 5.6.0 for Mk4/Mk5, 1.5.0Q for Q, 6.6.0X for Mk4/Mk5 Edge and 6.6.0QX for Q Edge. Create a new seed in a trusted, unaffected environment. Record and verify its backup. Move funds from every affected wallet, including passphrase wallets, to your own new addresses. Wait for confirmation before retiring the old wallets. Never share seed words, passphrases, dice rolls, keys or backups."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "coldcard firmware|fp:6880195f1b22f080"
"links": [{"label":"blog.coinkite.com","url":"https://blog.coinkite.com/reports/coldcard-seed-generation-incident-postmortem-2026-11-23.pdf"}]
"enPublishedAt": "2026-12-12T12:44:32.879Z"
---
