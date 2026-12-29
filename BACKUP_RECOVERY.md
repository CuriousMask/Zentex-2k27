# ZENTEX 2K27 — Backup and Recovery Guide

## Neon Project Details

| Item | Value |
|---|---|
| Project ID | `fancy-cloud-43053289` |
| Production branch | `br-polished-band-br2k1afk` |
| Development branch | `br-steep-voice-brtsghne` |
| Database | `neondb` |
| PostgreSQL version | 18.7 |
| Hosting region | ap-southeast-1 (AWS) |

---

## 1. Automated Backups — What Neon Provides

### 1.1 Continuous Point-in-Time Recovery (PITR)
Neon maintains a continuous WAL (Write-Ahead Log) stream for every project.
This is **fully automated and requires no action** on your part.

**Verified capabilities (from Neon documentation):**

| Feature | Detail |
|---|---|
| Backup type | Continuous WAL-based PITR |
| Retention window | 7 days on the Free tier; 30 days on Launch/Scale plans |
| Granularity | Any point-in-time within the retention window |
| Coverage | All branches, including production and development |
| Trigger | Automatic — no cron job or manual export needed |

**How to use it:**
1. Open the Neon Console → your project `fancy-cloud-43053289`.
2. Click the branch you need to recover (e.g. `main` / production).
3. Click **Restore** (or **Branch from point in time**).
4. Enter the target timestamp (UTC).
5. Neon creates a new branch at that instant — the data is immediately queryable.
6. After verification, you can promote the restored branch or export its data.

> ⚠️  Neon does **not** provide a one-click "restore in-place" that overwrites an
> existing branch. Recovery always produces a **new branch**, which you then
> validate before any application cutover.

### 1.2 Branch-Based Snapshots (manual, free)
Creating a branch from the current HEAD is instantaneous (copy-on-write).
Use this before any risky migration or bulk operation.

```bash
# Using the Neon CLI (requires `npx neonctl` or `npm i -g neonctl`)
npx neonctl branches create \
  --project-id fancy-cloud-43053289 \
  --name snapshot-$(date +%Y%m%d) \
  --parent br-polished-band-br2k1afk
```

This takes ~1 second and costs zero additional storage until the branch diverges.

---

## 2. What Data Is Covered

The following tables are automatically protected by Neon PITR:

| Table | Contents |
|---|---|
| `students` | Registrant personal details |
| `events` | Event catalog (8 official events) |
| `registrations` | Registration records with status |
| `registration_events` | Per-event fee/participation snapshots |
| `registration_members` | Team members and Campus Clash player data |
| `admin_users` | Administrator accounts (password hashes, not plain text) |
| `admin_sessions` | Hashed refresh token sessions |
| `admin_audit_logs` | Full audit trail |
| `schema_migrations` | Applied migration ledger |

---

## 3. Manual Backup Procedure (pg_dump)

If you need a portable SQL dump independent of Neon PITR, use `pg_dump` with
the connection string from your environment:

```powershell
# Windows PowerShell — requires PostgreSQL client tools installed
# Never print or log the DATABASE_URL value

$env:PGPASSWORD = "redacted"   # pull from your .env; do not commit
pg_dump `
  --no-password `
  --format=custom `
  --compress=9 `
  --file="zentex_backup_$(Get-Date -Format yyyyMMdd_HHmmss).dump" `
  $env:DATABASE_URL
```

```bash
# Linux / macOS
pg_dump \
  --no-password \
  --format=custom \
  --compress=9 \
  --file="zentex_backup_$(date +%Y%m%d_%H%M%S).dump" \
  "$DATABASE_URL"
```

**Store dump files securely** — they contain student PII and admin credential
hashes. Do not commit them to Git. Upload to an encrypted, access-controlled
storage location (private S3 bucket, encrypted cloud drive, etc.).

---

## 4. Recovery Procedure

### 4.1 Recovery via Neon PITR (recommended)

1. Identify the target timestamp (UTC) — use Neon's audit log or query
   `admin_audit_logs` to pinpoint when data was last known good.
2. In the Neon Console, branch from point-in-time:
   - Source branch: `br-polished-band-br2k1afk` (production)
   - Target time: your chosen UTC timestamp
   - New branch name: `recovery-YYYYMMDD`
3. Connect your backend to the **recovery branch** temporarily by updating
   `DATABASE_URL` in your environment to the recovery branch's connection string.
4. Run `npm run db:check` to verify the schema and data.
5. Validate the student and registration records match expectations.
6. Promote the recovery branch to production in the Neon Console, **or** export
   specific tables and re-import using `psql` / `pg_restore`.

### 4.2 Recovery via pg_dump restore

```bash
pg_restore \
  --no-owner \
  --no-privileges \
  --clean \
  --if-exists \
  --dbname "$DATABASE_URL" \
  zentex_backup_YYYYMMDD_HHmmss.dump
```

> ⚠️  `--clean` will DROP and recreate tables. Only perform this on a **new
> branch**, never on the live production branch with active users.

---

## 5. Operational Checklist

### Before each deployment or migration

- [ ] Create a branch snapshot: `npx neonctl branches create --parent br-polished-band-br2k1afk --name pre-deploy-$(date +%Y%m%d)`
- [ ] Run `npm run db:verify` and confirm branch identity output matches development
- [ ] Run `npm run db:check` and confirm `"ok": true`
- [ ] Run the full backend test suite: `npm test` — all tests must pass

### After any migration

- [ ] Run `npm run db:check` again
- [ ] Spot-check affected tables via `psql` or the Neon SQL editor
- [ ] Keep the pre-deploy branch for 72 hours before deleting it

### Weekly (manual or automated via Neon PITR schedule)

The 7-day PITR window means weekly manual dumps are only strictly necessary
if you require retention beyond 7 days or an offline copy. Recommended schedule:
- Run `pg_dump` weekly to a secure offsite location.
- Retain 4 weeks of weekly dumps.
- Retain the last daily dump for 7 days.

---

## 6. What This Guide Does NOT Cover

- Neon branching via GitHub Actions CI/CD (can be added in a later phase).
- Encrypted at-rest storage for `pg_dump` files (use your cloud provider's
  built-in encryption or GPG).
- Disaster recovery across cloud regions (Neon currently places both branches
  in `ap-southeast-1`; multi-region failover is a Neon enterprise feature).
- Application-level logical backup (exporting data via the admin Excel export
  is **not** a database backup — it covers only student registrations, not
  schema, admin accounts, or audit logs).

---

## 7. Quick Reference

```
# Verify dev branch identity before any migration
npm run db:verify

# Apply pending migrations (dev branch only)
npm run db:migrate

# Full schema + event count check
npm run db:check

# Create a manual branch snapshot (Neon CLI)
npx neonctl branches create \
  --project-id fancy-cloud-43053289 \
  --name snapshot-YYYYMMDD \
  --parent br-polished-band-br2k1afk

# pg_dump to file
pg_dump --format=custom --compress=9 \
  --file="zentex_$(date +%Y%m%d).dump" "$DATABASE_URL"
```
