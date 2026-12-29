---
"title": "myNode v0.3.57 runs most apps as separate limited users with their own Bitcoin and Lightning logins"
"description": "myNode has released version 0.3.57 of its node software, and the announcement focuses on how apps are separated from one another. According to the announcement posted on December 29, 2026, most apps now run as their own limited users and get their own Bitcoin and Lightning logins.\n\nThis affects anyone running myNode with additional apps installed alongside the Bitcoin and Lightning services. The announcement presents the change as a new feature in this release. It does not describe a vulnerability, an attack or any incident behind it.\n\nWhy it matters\n\nOn a node that hosts several apps, the risk depends on how much each app can reach. When every app runs as its own restricted user with its own credentials, a faulty or compromised app is generally less able to reach the other apps or to use Bitcoin and Lightning access beyond what it was given. Separate logins also make it clearer which app holds which access.\n\nThe announcement says \"most\" apps, not all of them. It does not say which apps are excluded, what access each app is granted, or whether existing installations are converted to the new arrangement automatically when they update. Those details were not in the material available for this article.\n\nWhat node operators can do\n\nAfter moving to v0.3.57, you can open each app's page to see what that app can access, according to myNode. If you run apps that touch your Lightning node or funds, check those pages to confirm that each app has only the access you expect."
"pubDate": "2026-12-29T13:51:56.210Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
"product": "mynode"
"vendor": "myNode"
"hijacked": false
"unsafeInstruction": false
"incidentKey": "mynode|product-fp:f95a34997dc92a57"
"enPublishedAt": "2026-12-29T13:55:06.949Z"
"links":
  - "label": "x.com - mynodebtc"
    "url": "https://x.com/mynodebtc/status/2137908753320079524"
  - "label": "github.com"
    "url": "https://github.com/mynodebtc/mynode/blob/master/CHANGELOG"
---
