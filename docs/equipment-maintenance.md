# Equipment maintenance: recording completed work

Added December 5, 2026. The maintenance page and each larger equipment entry show dated work linked by the inventory's stable equipment ID. Entries are the same `work_records` rows seen in Work History, not duplicate copies. The maintenance panel is newest-first; Work History remains location-first and oldest-first within each location.

## Joe's phone workflow

Joe can use the microphone in the Manus Android app and say, for example, **“For the wood splitter, today we changed the oil and replaced the filter.”** This is an example, not an actual service record.

Manus identifies the correct inventory entry, records the stated completed work and the stated work date, verifies the saved entry, and replies with the machine, date and work recorded. Joe's explicit report of completed work authorizes the entry; do not request another confirmation for an unambiguous routine maintenance record. Ask only if the machine or work details are genuinely unclear. Do not infer labor time, parts, costs, operating hours, completion or service intervals from missing information.

“Today” refers to the property owner's local calendar date (San Juan County, Washington, America/Los_Angeles), not the server's UTC date. If a different work date is stated, preserve it. Historical approximate dates can still use Work History's display date and first-of-month sorting convention. Future work belongs in Property Tasks; do not log it as completed maintenance.

The tractor entry is explicitly provisional: no make, model or exact unit has been identified. Confirm which unit is meant if needed; do not assume all tractor references refer to the same machine. No photographs or past service were fabricated for it. The 14 previously photographed entries retain all 21 photographs. The small clay-target thrower is not included in this larger-equipment maintenance rollout.

## Where the records appear

- Sidebar: **Equipment Maintenance**, with a mobile-friendly machine selector.
- **Equipment & Machinery**: Maintenance History directly below the item's existing photo/manual block. Manuals remain immediately after photos.
- **Work History**: the same row, with equipment filtering and a maintenance-page link. Owners/admins can correct a record or change its equipment association.

Website forms are optional. Read-only viewers can see histories but cannot mutate them. All Work History and maintenance mutations require an owner/admin account. Owner sign-in is needed for direct website entry.

## Agent recording procedure

Check GitHub `joe5955/property-manual` main first, as with other property-manual work. Before creating a service entry, inspect the chosen equipment's history to avoid recording the same job again. Use a stable `sourceKey` for the source message/job; retries must use the same key. Multiple genuinely separate jobs on one date are allowed.

List equipment references:

```bash
pnpm exec tsx scripts/record-equipment-maintenance.ts --list
```

Prepare a small JSON file containing confirmed work only:

```json
{
  "ownerConfirmed": true,
  "equipmentId": "hydraulic-wood-splitter",
  "sortDate": "YYYY-MM-DD",
  "sourceKey": "equipment-unique-source-message-key",
  "title": "Concise actual work performed",
  "description": "Additional stated details, if any",
  "notes": "Only stated parts, person, actual labor time or meter reading, if supplied",
  "sourceText": "The owner's relevant original wording, if appropriate"
}
```

This is a template, not a valid record to run unchanged. `ownerConfirmed` means that Joe explicitly reported the completed work; it is not a requirement for a second approval. `location` can be provided if stated; otherwise the existing archive uses Property-wide without inferring the machine's actual storage location. Optional text fields should be omitted when unknown. Keep unrelated private Fieldy conversations out of service records.

Run a dry run, then apply the authorized entry:

```bash
pnpm exec tsx scripts/record-equipment-maintenance.ts --input /private/path/confirmed-record.json
pnpm exec tsx scripts/record-equipment-maintenance.ts --input /private/path/confirmed-record.json --apply
```

The command uses the configured existing owner identity, calls the same protected maintenance router, reads the saved row back and appends its recovery payload to `server/data/equipment-maintenance-seed.json`. It defaults to no writes. The database unique source key prevents duplicate retry rows; a source key reused for different content is rejected. Never substitute a different person's identity when owner configuration is missing. After recording, validate and push the recovery-manifest change to GitHub. Website-only form entries remain in the live database until separately reconciled into a backup; GitHub does not automatically back up live website entries.

The recovery manifest starts empty because no completed service was supplied in this request. For restoration, replay each confirmed manifest payload through `equipmentMaintenance.create` with its original key, preserving unrelated live rows. Replaying identical records must return the same ID without a duplicate.

## Implementation and limits

The additive migration adds nullable `work_records.equipmentId` plus an index. Existing historical rows remain unlinked unless the owner confirms an association. No keyword-based backfill is performed. No new equipment map pins are created. Property Tasks and time entries are unchanged; completing a task does not silently create another maintenance record.

This feature is **not** an automatic Fieldy synchronization, always-on microphone, email reminder, service-interval scheduler or machine telemetry connection. Manus records work when Joe provides it in a task with authorized access to the property manual. Nothing is recorded merely because the promotional video describes it.

## Validation

Run `pnpm check`, `pnpm test`, and `pnpm build`. `node scripts/smoke-equipment-maintenance.mjs` checks live table behavior inside a transaction and rolls back all test records. Browser verification must include machine switching, empty/error states, owner form rendering, linked Work History filtering, manual/photo ordering and mobile layout. Keep snapshots and temporary browser test data outside source control. Do not seed fake demonstration work into the live history.
