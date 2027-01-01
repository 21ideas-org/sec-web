---
"title": "LND gossip stall flaw let attackers cut Lightning nodes off from the routing network"
"description": "A disclosure posted on Delving Bitcoin describes a vulnerability in LND, the Lightning Network node software, that lets a remote attacker stop a node from processing gossip. The post says the flaw is fixed in LND v0.20.6 and v0.21.0 and advises users to upgrade to the latest release.\n\nThe issue is tracked as LNF-2026-0005, \"Malformed channel announcement gossip stall.\" According to the disclosure, LND v0.19.0 through v0.20.5 leak a gossip validation slot each time they receive a malformed `channel_announcement` in which both node IDs are the same. After an attacker sends 1,000 such announcements, the node stops processing gossip until it is restarted.\n\nGossip is how Lightning nodes learn about channels and routes across the network. The post says a stalled node is effectively cut off from the routing network. The attack costs the attacker nothing on-chain, and it can be repeated after every restart, so restarting the node restores gossip only until the attacker sends the announcements again.\n\nThere is also a delayed variant. If the malformed announcements reference a future block, the stall begins only when the node reaches that block height. The disclosure says this variant still affects v0.20.1 through v0.20.5, because those releases fixed only the direct attack. Operators who updated to one of those versions after the original fix may therefore still be exposed.\n\nWho is affected\n\nThe disclosure names LND v0.19.0 through v0.20.5 as affected, and says v0.20.1 through v0.20.5 fixed only the direct attack, leaving them exposed to the delayed variant. It does not say whether versions earlier than v0.19.0 are affected. It describes the impact as a loss of gossip processing and does not mention any other consequences.\n\nWhat to do\n\nIf you run LND, check your version. According to the disclosure, both variants are fixed in v0.20.6 and v0.21.0, and its advice is to upgrade to the latest release. Restarting an affected node clears the stall, but it does not protect against the attack being repeated.\n\nHow it was found\n\nThe post says the tool smite first found the underlying bug as a hang on shutdown, which Matt Morehouse fixed. The author of the disclosure found the same bug independently with a gossip fuzz target and realized that it also stalls the gossiper. The same fuzz target later uncovered the delayed variant. The post refers readers to an lnfuzz advisory for more details."
"pubDate": "2027-01-01T07:32:15.458Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
  - "merchant_infra"
"product": "lnd"
"vendor": "Delving Bitcoin"
"hijacked": false
"unsafeInstruction": false
"incidentKey": "lnd|fp:03300a0a478c0db6"
"enPublishedAt": "2027-01-01T07:35:02.534Z"
"links":
  - "label": "delvingbitcoin.org"
    "url": "https://delvingbitcoin.org/t/disclosure-gossip-stall-vulnerability-fixed-in-lnd-v0-20-6-and-v0-21-0/4177"
  - "label": "github.com"
    "url": "https://github.com/lightningnetwork/lnd/releases/tag/v0.20.6-beta"
  - "label": "github.com"
    "url": "https://github.com/lightningnetwork/lnd/releases/tag/v0.21.0-beta"
  - "label": "lnfuzz.org"
    "url": "https://lnfuzz.org/advisories/lnd-gossip-validation-barrier-stall/"
  - "label": "github.com"
    "url": "https://github.com/lightningnetwork/lnd/pull/10605"
---
