# NOCFI
### Track it. Understand it.

**A mobile-first, offline-first personal finance tracker built to help you take control of your money — without handing it over to another financial platform.**

NOCFI helps you record income, monitor expenses, manage budgets, set savings goals, and understand your financial habits. Your financial records stay on your device, with optional Google Sheets backup.

---

## What makes NOCFI different?

- **Offline-first:** Record and manage transactions without an internet connection.
- **Local-first data:** Financial records are stored locally in IndexedDB.
- **Your cloud, your choice:** Back up and synchronize records with your own Google Sheets account.
- **Know where your money goes:** Track income, expenses, categories, and spending patterns.
- **Plan with purpose:** Manage budgets and savings goals.
- **Built for mobile:** A clean, app-like experience designed around your phone.
- **Simple pricing:** One straightforward subscription — no complicated tiers.

## Features

| Feature | Description |
|---|---|
| Income tracking | Record and organize money coming in. |
| Expense tracking | Monitor spending by category and account. |
| Accounts | Track existing money sources such as cash, bank accounts, and wallets. |
| Categories | Organize transactions for clearer insights. |
| Budgets | Set spending limits and monitor progress. |
| Savings goals | Define financial targets and track progress. |
| Reports | Understand your income and spending patterns. |
| Offline access | Continue using core finance features without internet. |
| Google Sheets backup | Synchronize your financial records with your own spreadsheet. |

## Built around your data

NOCFI is not a bank, wallet, or payment institution. It does not hold customer funds or provide bank accounts.

Your financial records are stored in your browser's local IndexedDB database. When Google Sheets backup is connected, NOCFI synchronizes those records with your spreadsheet.

Supabase is used for authentication, Google connection metadata, and subscription-related records — **not for storing financial transactions or account records**.

## Tech stack

- **Framework:** Next.js
- **Language:** TypeScript
- **Database:** IndexedDB with Dexie
- **Authentication and metadata:** Supabase
- **Cloud backup:** Google Sheets API
- **Payments:** Flutterwave
- **Styling:** CSS
- **Deployment:** Vercel

## Getting started

### Requirements

- Node.js
- npm
- A Supabase project
- Google Cloud project and OAuth credentials for Google Sheets integration
- Flutterwave credentials for payment functionality

### Installation

```bash
git clone YOUR_REPOSITORY_URL
cd nocfi
npm install
```

Create a `.env.local` file in the project root and configure the environment variables required by your deployment:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000

NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

FLUTTERWAVE_SECRET_KEY=
```

**Security:** Never expose service-role keys, OAuth secrets, or payment secret keys in client-side code or commit them to GitHub.

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production build

```bash
npm run build
npm run start
```

## Project principles

NOCFI is built around five principles:

1. **Ownership:** Your financial records should remain under your control.
2. **Resilience:** Losing internet access should not stop everyday tracking.
3. **Clarity:** Personal finance should be understandable, not overwhelming.
4. **Privacy:** Collect only the information needed to operate the service.
5. **Simplicity:** Useful financial tools without unnecessary complexity.

## Roadmap

- [x] Local-first financial data architecture
- [x] Offline transaction management
- [x] Google Sheets integration
- [x] Subscription infrastructure
- [ ] Complete conflict-safe synchronization
- [ ] Enhanced financial reports and insights
- [ ] Installable PWA refinements
- [ ] Android distribution

## Contributing

Contributions, bug reports, and thoughtful suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test your changes.
5. Submit a pull request with a clear description.

## Disclaimer

NOCFI is a personal finance tracking tool. It does not provide banking, investment, lending, or financial advisory services. Account balances and reports depend on information entered or synchronized by the user.

## License

Add your chosen open-source license before distributing this project. Until a license is included, all rights remain with the copyright holder.

---

**NOCFI — Track it. Understand it.**  
Built by **Noctarha**.
