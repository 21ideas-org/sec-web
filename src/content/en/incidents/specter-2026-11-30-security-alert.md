---
"title": "Specter Desktop v2.4.0 hardens signing, login password protection and handling of untrusted PSBTs"
"description": "Specter Desktop v2.4.0 includes several security changes. RPC payloads and wallet import documents are no longer logged verbatim. Unverified Jade anti-exfil signing is disabled. The login password KDF is raised to 600k iterations and empty passwords are rejected. PSBT merging is hardened, and taproot signature fields from untrusted PSBTs are accepted without trusting their metadata. The HWI bridge origin check now ignores X-Forwarded-Host, and permissions on Specter JSON files are restricted. Mnemonics and passphrases are now NFKD-normalized by default, with an explicit legacy recovery mode."
"pubDate": "2026-11-30T14:00:06.115Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
"product": "specter desktop"
"vendor": "Specter Desktop"
"action": "If you run Specter Desktop without these fixes, first make a full backup (Settings → Backup Specter, zip file), especially before migrating or switching installation type, then update to v2.4.0. Empty login passwords are no longer accepted, so set a password. Unverified Jade anti-exfil signing is now disabled. If a wallet fails to recover after NFKD normalization, use the explicit legacy recovery mode. If logs from earlier versions containing wallet imports were accessible to third parties, treat those secrets as exposed: create a new seed in a trusted, unaffected environment, write down and verify the backup, move your funds to your own new addresses, wait for confirmation, then retire the old wallet. Already updated users need no additional action."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "specter desktop|product-fp:f8881d698a70acec"
"enPublishedAt": "2026-11-30T14:10:16.320Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/cryptoadvance/specter-desktop/releases/tag/v2.4.0"
---
