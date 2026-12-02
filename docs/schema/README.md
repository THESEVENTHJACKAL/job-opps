# Database schema

`001_initial.sql` is the first migration. It is intentionally a single, reviewable file for the scaffold; split future changes into `002_*.sql`, `003_*.sql`, etc.

## Apply

```bash
cp .env.example .env.local
# set DATABASE_URL to a local PostgreSQL 13+ database
npm run db:migrate
```

The runner (`scripts/migrate.mjs`):

1. creates `schema_migrations` if needed,
2. skips a migration already recorded,
3. applies the file inside a transaction,
4. records the version.

## Notes

- Requires `citext` and `pg_trgm` extensions.
- `search_vector` is a generated column maintained by PostgreSQL; no trigger needed.
- `applications_one_active_per_job_seeker` enforces APP-02 deduplication at the database layer.
- RLS policies are commented out pending the auth-provider database identity (ADR-0003).
- Retention/deletion rules from Technical PRD §7.6 are operational jobs, not schema constraints.
- No production data should ever be loaded into local or preview environments.
