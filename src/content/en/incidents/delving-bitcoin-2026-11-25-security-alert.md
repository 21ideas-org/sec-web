---
"title": "Bitcoin Core wallet rebroadcasts can link a watched address to a node’s IP"
"description": "Bitcoin Core wallets can rebroadcast unconfirmed payments after 12–36 hours, even when the wallet only received the payment. In a controlled test on regtest, a researcher writing on Delving Bitcoin correctly matched each address to the node tracking it by observing these announcements. Watch-only wallets can reveal the same link, so it does not establish who controls the funds. At the time of the report, a proposed change to limit rebroadcasts to transactions newly added to the mempool had yet to ship and would leave some exposure."
"pubDate": "2026-11-25T17:11:07.567Z"
"statusTags": []
"audience": ["holders","node_operators"]
"product": "bitcoin core"
"vendor": "Delving Bitcoin"
"action": "If you need to keep your wallet addresses separate from your node’s identity, -walletbroadcast=0 stops automatic wallet broadcasts, including the first announcement of your own payments. You must then broadcast new transactions yourself, for example with sendrawtransaction. To keep your public IP out of these announcements, use Tor or I2P without clearnet peers. The -onlynet=onion and -onlynet=i2p options restrict automatic outbound connections only. Check incoming and manual connections too. Peers may still link the address to your onion or I2P identity."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "bitcoin core|fp:9cbc83a73856f7a9"
"links": [{"label":"delvingbitcoin.org","url":"https://delvingbitcoin.org/t/exploiting-wallet-rebroadcast-to-link-addresses-to-node-ips-and-more/3123"}]
"enPublishedAt": "2026-12-12T12:44:32.879Z"
---
