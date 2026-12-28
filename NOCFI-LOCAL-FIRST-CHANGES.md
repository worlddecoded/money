# NOCFI local-first architecture update

## Data ownership
- Transactions, accounts, categories, budgets and goals are device-local IndexedDB records.
- The user's Google spreadsheet is the cloud backup and online synchronization source.
- Supabase is used for authentication, profile display preferences, encrypted Google OAuth connection metadata, subscriptions and Flutterwave payment records only.
- No application route writes financial records to Supabase.

## Google Sheets tabs
- Transactions: Transaction ID, Type, Amount, Account ID, Category ID, Description, Date, Note, Created At, Updated At, Deleted At.
- Accounts, Categories, Budgets and Goals each have their own tab.
- Existing spreadsheet connections get missing tabs created on first sync.

## Sync behavior
- On online sync, pending local changes are sent to the authenticated `/api/sync` route, then the five Sheets tabs are fetched and merged into IndexedDB.
- Pending local changes are not overwritten by cloud pull.
- Stable IDs are retained; deleted records are represented by `Deleted At` tombstones.
- Offline changes remain queued in IndexedDB until connectivity returns.
- Dashboard, transaction list, reports and finance management screens read IndexedDB.

## Important migration/data note
Migration 005 is deliberately non-destructive. Legacy Supabase finance tables and rows are left untouched. Application code no longer reads/writes them. Do not drop those tables until you have exported any legacy data you need and explicitly approve permanent deletion.

## Setup
1. Keep `.env.local` out of the source ZIP and retain your local copy.
2. Apply Supabase migrations as appropriate; migration 005 adds no data tables.
3. Ensure Google OAuth scopes include spreadsheets and drive.file, and redirect URI matches the callback.
4. Run `npm install`, `npm run build`, then test online sync, offline create/edit/delete, refresh from Sheets, and multi-device sync.

## Validation
A production build/typecheck has not been run in this packaging environment. Run `npm run build` locally and share any errors for correction before deployment.
