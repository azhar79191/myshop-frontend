# Reliability updates

## Statistics

Business statistics have permanent IDs (`years`, `farmers`, `products`, `brands`, or a custom ID). Existing rows receive IDs from their known labels, with an initial position fallback for legacy custom labels. The CMS saves those IDs and lets staff choose a statistic type. Deleting or reordering a saved row no longer moves another number under a different business label. Missing primary counters are hidden rather than filled from stale duplicate figures.

## Settings conflicts

Public settings responses include `_revision`. Settings PUT requests must send the revision they were edited from. Logo uploads send the same revision through `If-Match`; CORS allows that header. Both normal saves and logo publication advance the revision atomically. Concurrent saves or first-save races return 409, keep the draft visible and offer **Reload saved settings**. Reloading requires confirmation before discarding the local draft. Refresh open admin pages when deploying this API/frontend pair.

## Quote retries and history

The quote screen stores a request UUID, SHA-256 payload fingerprint and timestamp in same-tab session storage for up to 24 hours. It does not store raw names, phone numbers, locations or product selections in this retry record. After a refresh, resubmitting the same normalized details and basket reuses the UUID. Different details, expiry, or explicitly clearing the saved basket starts a new request. If storage is blocked, in-memory protection remains available while the screen stays mounted.

Quote audit entries record server time, authenticated staff identity, status and exact before/after pack prices, charges and totals. Price changes are recorded even when the status remains unchanged. The latest 100 activity entries are retained per quote. Staff-list loading failures are visible with a retry control; they no longer appear as an unexplained empty selector.

## Notification queue

New leads created while `LEAD_NOTIFICATION_WEBHOOK` is configured enqueue an alert in `notificationdeliveries`. The deployed API worker checks due work every 30 seconds. It uses atomic leases, a five-second transport timeout and up to three attempts, with increasing delays. Leases allow interrupted work to be recovered after a restart. The server initializes the unique settings and notification indexes before listening.

**Admin dashboard → Inquiry notification deliveries** shows status, attempts, latest error and last attempt time. Failed/disabled deliveries can be explicitly retried after configuration is corrected. Missing webhook configuration is shown separately; old inquiries are not automatically replayed when a webhook is first added.

Alerts contain only event type, lead kind and reference. Secrets and transport URLs are not stored in delivery errors. `X-Notification-Id` remains stable across retries; receivers should deduplicate on that value because a timed-out request may already have reached them. A failed alert never removes the underlying inquiry.

## Backup and recovery checks

New backups contain a version 2 COMPLETE manifest with SHA-256 hashes and sizes for database and local-media files. Backup destinations must be new directories; existing snapshots are not overwritten. Verification checks hashes, EJSON records and index definitions.

From the backend repository:

```powershell
npm run backup
npm run backup:verify -- C:\path\to\completed-backup
```

To test restoration, configure `RESTORE_MONGODB_URI` for an isolated recovery server and `RESTORE_DATABASE_NAME=restore_check_<name>` in that backend environment, then run:

```powershell
npm run backup:restore-check -- C:\path\to\completed-backup
```

The command verifies the backup before connecting, requires the recovery database to be empty, restores documents/indexes and compares canonical BSON/EJSON records and index properties. It refuses normal production database names and never drops or replaces an existing database. The recovery copy is retained for inspection. Local media files are checksum-verified but are not automatically copied into a production upload directory; cloud assets still need a separate provider backup.

Automated tests exercise real temporary backup files and an isolated in-memory database adapter, including BSON types, data/index mismatches, corruption, unsafe paths and nonempty-target rejection. They are not evidence of a successful restore against the production database.

## Deployment and remaining operational checks

Deploy the API before the frontend and refresh admin pages. The worker needs a running API process and a configured webhook; it is not a separate hosted scheduling service.

No production backup, live database restore, backup schedule or external notification was initiated by development checks. Configure backup scheduling and test a real isolated restore in the hosting environment. Hosting credential validity remains unverified without account access. Real-phone visual QA remains outstanding: the browser automation runtime still fails to initialize.
