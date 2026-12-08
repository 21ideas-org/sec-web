---
"title": "start-cli 3.0.0 rejects legacy v1 packages whose signature did not protect their contents"
"description": "The Security section of the start-cli 3.0.0 release says the signature on packages in the legacy v1 s9pk format did not protect the package's contents. Such packages are now refused everywhere except in the conversion operation. In addition, a registry package download now refuses a package that is not the selected service and version, instead of saving it under the requested name. Both issues were reported by a researcher credited in the release."
"pubDate": "2026-12-08T23:10:31.253Z"
"statusTags":
  - "patch_available"
"audience":
  - "node_operators"
"product": "start-cli"
"vendor": "Start9 / StartOS"
"action": "If you install, inspect or sideload packages with start-cli and your installation lacks these fixes, update to 3.0.0 soon. Before inspecting, editing or sideloading a v1 package you trust, first convert it with s9pk convert. Version 3.0.0 also changes the syntax of session, disk and update-signer management commands, so check your automation against the changelog in the release. Installations that already have these fixes need no action."
"hijacked": false
"unsafeInstruction": false
"incidentKey": "start-cli|fp:07480f93ac9d1d10"
"enPublishedAt": "2026-12-08T23:20:29.223Z"
"links":
  - "label": "github.com"
    "url": "https://github.com/Start9Labs/start-technologies/releases/tag/start-cli/v3.0.0"
---
