---
"title": "Specter DIY lets multisig users check every key on the device before funding"
"description": "Specter Desktop has published a reminder for anyone building a multisig wallet with Specter DIY: you can check whose keys are in the wallet on the hardware device itself, before the wallet is added and before any coins are sent to it.\n\nThis matters because a multisig is only as safe as its list of keys. If one key in the wallet description is swapped for a key someone else controls, the result looks just as normal on a computer screen. Specter Desktop makes this point directly. A wallet that seems correct in software could still give control to someone else. The check on the device is meant to catch this before money is at risk.\n\nWhat the device shows\n\nWhen you import a wallet into Specter DIY, the device lists every key in it and labels each one. A key marked in green as \"My key\" belongs to that device. A key labelled \"External key\" belongs to someone or something else.\n\nThe device compares every key against its own, so its own keys appear in green. All other keys are shown in full, so you can compare them with the keys you expected to see. In a 2-of-3 wallet spread across three devices, each device should mark one key as its own and the other two as external.\n\nThere are two more signals to watch. If none of the keys belong to the device, Specter DIY shows this warning first: \"None of the keys belong to the device.\" And if the wallet description contains a private key, that key is shown in red.\n\nWhat to do\n\nIf you are setting up a multisig with Specter DIY, Specter Desktop's advice is to look at the green keys first the next time you do it. In practice, the check happens before you fund the wallet:\n\nOn each signing device, confirm that its own key is marked as \"My key\".\n\nCompare every external key, in full, with the keys you expected from the other participants or devices. A computer screen cannot prove that a key is correct, so don't rely on it as your reference.\n\nDon't fund the wallet if the device shows \"None of the keys belong to the device.\", if an external key doesn't match what you expected, or if a key appears in red. Find the cause first.\n\nSpecter Desktop's post does not describe a vulnerability or a specific attack, and it does not mention software versions. It explains how to use a check the device already provides."
"pubDate": "2026-12-29T15:42:44.478Z"
"statusTags": []
"audience":
  - "holders"
"product": "specter diy"
"vendor": "Specter Desktop"
"hijacked": false
"unsafeInstruction": false
"incidentKey": "specter diy|fp:c895fe6310874cb9"
"enPublishedAt": "2026-12-29T15:45:03.320Z"
"links":
  - "label": "x.com - SpecterDIY"
    "url": "https://x.com/SpecterDIY/status/2137926713824723397"
---
