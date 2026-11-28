---
"title": "Braiins OS 26.11 released with checks against hashrate hijacking over unencrypted Stratum V1"
"description": "An article retweeted by Braiins, citing the Braiins report of November 25, repeats the hijacking data: 24 incidents between November 7 and 20, more than 1,000 mining sites affected, and 36 PH/s to 1.9 EH/s redirected, with individual episodes lasting 6 to 49 minutes. The first attacks mainly hit Brazil and Argentina; on November 20 they mostly hit Europe. Attackers redirected internet traffic (apparently via BGP manipulation) and impersonated the pool. Neither the machines nor the Braiins pool were hacked, machines kept working normally, and the legitimate pool stopped receiving their proof of work. New in this report: per the article, Braiins released an updated Braiins OS 26.11 with stronger security checks that prevents machines from automatically switching to unencrypted connections. Braiins also notes that on November 23 most of the largest pools it reviewed still offered unencrypted Stratum V1."
"pubDate": "2026-11-28T16:10:31.970Z"
"statusTags":
  - "exploitation_confirmed"
  - "patch_available"
"audience":
  - "node_operators"
"product": "stratum v1"
"vendor": "Braiins"
"action": "If you mine over unencrypted Stratum V1, move to Stratum V2. If you cannot upgrade right away, use Stratum V1 over TLS, but only if your mining software verifies the pool's certificate; without that check it gives no protection. On Braiins OS hardware, update to 26.11, which per the article adds checks and prevents automatic fallback to unencrypted connections. No further action is needed if you already use Stratum V2, or V1 over TLS with certificate verification."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "stratum v1|fp:3414372b8667a38a"
"parent": "braiins-2026-11-25-security-alert"
"enPublishedAt": "2026-11-28T16:20:22.619Z"
"links":
  - "label": "x.com - Braiins"
    "url": "https://x.com/Braiins/status/2126709188919504926"
---
