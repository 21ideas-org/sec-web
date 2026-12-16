---
"title": "Bitaxe lab dashboard gets a connection indicator fix"
"description": "The lab dashboard authors released a fix. When the connection drops, the dashboard now clears the indicator and shows the time of the last reply.\n\nThe fix only changes how the dashboard displays status. It cannot restore a lost connection or confirm that the pool received the work."
"pubDate": "2031-01-11T00:02:07.654Z"
"statusTags":
  - "patch_available"
"audience":
  - "developers"
"product": "Bitaxe"
"vendor": "Test Lab"
"action": "Update the lab dashboard. Compare the last reply time with the pool log and check the test device name.\n\nIf the timestamps disagree, keep the test paused until you know why."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "bitaxe-lab|dashboard"
"parent": "bitaxe-lab-2031-01-10-security-alert"
"enPublishedAt": "2031-01-12T10:04:05.789Z"
"links":
  - "label": "lab.invalid"
    "url": "https://lab.invalid/fix?rig=test&view=full"
  - "label": "logs.invalid"
    "url": "https://logs.invalid/pool"
---
