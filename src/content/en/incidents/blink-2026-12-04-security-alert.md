---
"title": "Blink 3.0.66: recovery phrases moved to the device keychain, secrets kept out of the persisted Apollo cache, bitcoinjs-lib updated to 6.1.10 for GHSA-8vv3-6qpc-gpw6"
"description": "The Blink 3.0.66 release notes list these changes: per-account mnemonics move to react-native-keychain, with recovery phrases stored in the device's secure keychain; secrets and other accounts' data are kept out of the persisted Apollo cache; bitcoinjs-lib is bumped to 6.1.10 for GHSA-8vv3-6qpc-gpw6; and dependency overrides for secp256k1, websocket-driver and cross-spawn are intended to clear audit advisories. The release also blocks on-chain sends to the wallet's own address and adds validation of backup words during restore. The rest of the release covers a rebuilt sending flow and interface changes. The source does not describe a vulnerability in Blink itself or any exploitation."
"pubDate": "2026-12-04T12:01:08.567Z"
"statusTags":
  - "patch_available"
"audience":
  - "holders"
"product": "blink mobile wallet"
"vendor": "Blink Wallet"
"action": "If you use the Blink mobile app and your installation does not include these fixes, update to 3.0.66 through your app store as usual at the next opportunity. If you are already on a build with these fixes, you do not need to do anything. Before updating, make sure the recovery phrase for your self-custodial wallet is written down offline and verified. The source does not report exploitation or indicate any urgency."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "blink wallet|GHSA-8VV3-6QPC-GPW6"
"enPublishedAt": "2026-12-04T12:10:17.448Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/blinkbitcoin/blink-mobile/releases/tag/beta-3.0.66"
---
