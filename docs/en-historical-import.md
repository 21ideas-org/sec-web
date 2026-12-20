# Manual English history import (#285)

The original batch contains direct English translations of 162 published Russian
announcements from `sec-web` revision `682418481d8b8d7d9fae8599de1519a5204c195e`,
plus five Chronicle titles completing the 13 external references. The eight earlier
English Chronicles are retained unchanged. The owner authorized translation and PR
preparation without renewed source, eligibility, semantic or factual review. These
are manual translations of the existing public text, not outputs reconstructed from
historical EN worker envelopes or a claim that the underlying advice was reverified.

## Identity and chronology

The original batch reuses the Russian basenames, UTC `pubDate`, parent slugs,
product/vendor and source links. Status/audience aliases were converted using the
site's existing presentation rules; no new classification was inferred. All 37
updates have translated roots. The strict EN v1 frontmatter/body schema and exact
producer fixture are unchanged. `enPublishedAt` records the actual preparation time,
`2026-11-01T06:51:04.634Z`; it does not pretend that English versions existed on the
original Russian publication dates.

The top-level `sourceCommit` and `preparedAt` in `src/data/en-historical-import.json`
identify the original 162-entry batch. Both addenda retain those fields. Their
source revisions are documented below, and each artifact freezes its own
English preparation time. Each catalog entry records the SHA-256 of the exact
RU file and the slug excluded from the main English RSS and JSON feeds. The RU
files supplied the text and metadata for the original translations and the
Umbrel addendum. For the six November editions, the RU files supplied the
identity, chronology and metadata. The prose was prepared from primary sources.

Tangem's
`tangem-2026-10-11-support-data-breach` is the sole RU entry without `incidentKey`;
its catalog entry records a stable `manual-translation:<slug>` site identity. This
opaque key is not a recovered runtime incident identity and creates no bot state.

## Umbrel launch-window addendum (#286)

`umbrel-2026-11-01-security-alert` is a single manual addition from sec-web revision
`70ec38bf667502d39f737d898cd6d87afdfb152b`. Its RU publication time,
`2026-11-01T09:31:11.512Z`, falls after the original import preparation and before
#197's immutable activation floor, `2026-11-01T10:31:41.209Z`. It was therefore absent
from the initial English batch and ineligible for forward-only runtime authoring.
The owner's request to add this missing announcement authorizes this one explicit
addition, bringing the catalog to 163 entries.

The artifact preserves the RU basename, date, identity, classification and links;
`enPublishedAt` records its actual later preparation, rather than the original batch
time. Its source hash is recorded in the catalog. The translation preserves the x86
kernel fix versus the Raspberry Pi traffic-blocking mitigation, the remaining release
details and the already-updated/no-further-action condition. This is a translation of
the accepted public RU text, without renewed factual or eligibility assessment.

The main English RSS and JSON feeds exclude the exact Umbrel slug alongside the
original batch. Future updates remain eligible. The import preserved the original
artifacts, producer schema, activation floor and dormant job. The Umbrel edition
belongs to the manual history that predates native English publication.

## November 2026 source-reviewed addendum

Six November announcements were prepared in English on
`2026-12-12T12:44:32.879Z` from the original disclosures, release notes and
advisories. The RU originals at sec-web revision
`2188f33a064c208daebddb900734c18b3eb78c19` supply their publication dates and
metadata. The six source hashes are appended to the existing catalog, bringing
it to 169 entries with the same 37 parent references. The catalog's top-level
revision and preparation time still identify the original batch.

For `coldcard-2026-11-24-security-alert-upd`, the English edition replaces the
unavailable article at
`https://blog.coinkite.com/coldcard-seed-generation-incident-postmortem/`
with the official November 23 postmortem PDF cited in the vendor's release
announcement. The RU file retains its original bytes.
[Coinkite announcement](https://blog.coinkite.com/coldcard-postmortem-published/) ·
[Postmortem PDF](https://blog.coinkite.com/reports/coldcard-seed-generation-incident-postmortem-2026-11-23.pdf)

## Subscription boundary

`src/en-historical-import.ts` strictly validates the catalog, including unique safe
slugs. The main English RSS and JSON feeds exclude exactly these imported IDs.
The pages, chronological feed, audience filters, counters, locale pairing and
thread history continue to use all English content. A future alert or a new
update to an imported root remains eligible for both subscriptions, using its
own frozen `enPublishedAt` and stable permalink. RSS uses the same path at the legacy `https://sec.21ideas.org` origin for
the GUID. The public link uses `https://tower21.org`.

English product feeds at `/en/rss/<id>.xml` include matching imported artifacts
in their full publication history. These items use the original `pubDate`.
Other English items use their frozen `enPublishedAt`. Each item uses the English
incident path at the legacy origin as its GUID.

Malformed catalog metadata stops the build. Every imported file must conform
to the strict producer schema. Only the catalog controls historical exclusions.
The Russian feeds follow their existing publication rules. Keep imported entry
IDs in the catalog to preserve their subscription behavior. Later factual
corrections or a broader historical import require their own scoped review.

## Worker and publication boundary

The English worker is active. The activation cutoff introduced in #283 keeps
the 163 earlier imports, including the Umbrel addendum, ineligible for automatic
authoring. Never enable a worker revision that could recreate the earlier
historical files. The six November announcements postdate the cutoff and require
individual checks.

Before adding the six pages and again before merging into `main`, the owner
checks each exact English basename on current site `main` and verifies worker
state read-only. For each slug, confirm there is no active English job, pending
or claimed `website_en` delivery, recovery path from saved evidence, existing
publication or receipt. Check for a publication and receipt even when the file
is absent. If any check is unresolved, hold that slug for review. Preserve any
existing English edition and its original subscription status.

Website writes remain create-only. This site-owned import changes only site
content and its subscription exclusions. The worker keeps its existing job,
delivery and model invocation behavior.

## Deterministic verification

The regression first demonstrated that the prepared history flooded RSS with new
items. Actual-corpus tests verify that historical pages and index entries remain
visible and absent from both main English subscriptions. A standalone fixture
and an update to an imported root still enter both feeds with their own
timestamps and URLs. The regression retains a preexisting live artifact and
derives its expected baseline from all non-imported entries, so future worker
publications do not break the test.
Empty and partial English corpus scenarios clear the EN incident directory in
their temporary site trees. Metadata checks compare original dates, links,
parent identities and RU file hashes. The source review for the six November
editions checked their prose against the primary sources.

Run `npm test`, `npm run check`, `npm run build` and `git diff --check`.
