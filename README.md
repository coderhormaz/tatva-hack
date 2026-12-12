# FinanceAI

FinanceAI is a personal finance web app that records income and expenses, tracks savings goals, scores your financial health and answers money questions through an AI chat coach. It was built for the Tatva hackathon with Next.js, React, TypeScript and Supabase, and it shows amounts in Indian rupees.

**Live demo:** https://tatva-hack.vercel.app

## Features

- **Dashboard:** income, expenses, net savings and savings rate for the last 30 days, plus charts for the four-week trend, spending by category and the last seven days.
- **Financial Vulnerability Score:** a rule-based score from 0 to 100, where lower is healthier, with a breakdown by factor. It is plain arithmetic in `lib/financial-analysis.ts`, not a model.
- **AI money coach:** a chat page that sends your question and a summary of your finances to a language model through OpenRouter.
- **Daily nudge:** one short tip written by the same model. If the request fails, the app shows a fixed tip instead.
- **Transactions:** add income or expenses, search by merchant, description or category, and filter by type or category.
- **Savings goals:** create goals with a target, a starting amount, a deadline, an icon and a colour, then see progress and days left.
- **Reminders:** create, edit, enable, disable and delete one-time, daily, weekly or monthly reminders, with a history log.
- **Accounts:** email and password sign-up and login with Supabase Auth, and a light or dark theme.

New accounts are filled with sample data on sign-up: about 90 days of generated transactions, a few goals and some example nudges. This lets the dashboard show something straight away.

## How it works

1. Supabase Auth signs the user in. The pages read and write Supabase Postgres tables directly from the browser with `supabase-js`.
2. `lib/financial-analysis.ts` turns the last 30 days of transactions into totals, a savings rate and the vulnerability score.
3. `/api/chat` and `/api/nudge` add those numbers to a prompt and call OpenRouter with the model `tngtech/deepseek-r1t-chimera:free`. The API key stays on the server.
4. Zustand holds the loaded data in memory. Only the theme and sidebar state are saved in the browser.

## Tech stack

| Area | Used |
| --- | --- |
| Framework | Next.js 16.5.1 (App Router), React 19.2, TypeScript 5 |
| Styling and motion | Tailwind CSS 4, Framer Motion 12, Lucide icons |
| Database and auth | Supabase (`@supabase/supabase-js` 2) |
| AI | OpenRouter chat completions API |
| Charts | Recharts 3 |
| State | Zustand 5 |
| Login and sign-up forms | React Hook Form 7, Zod 4 |

## Getting started

You need Node.js 20.9 or newer, a Supabase project and an OpenRouter API key.

```bash
git clone https://github.com/coderhormaz/financeai.git
cd financeai
npm install
```

Create a `.env.local` file with these variables:

| Variable | What it is for | Required |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key | Yes |
| `OPENROUTER_API_KEY` | AI chat and daily nudge | Only for the AI features |

The repository has no SQL migration, so create the tables yourself: `profiles`, `categories`, `transactions`, `goals`, `vulnerability_scores`, `nudges`, `reminders` and `notification_history`. Their columns are described in [`lib/database.types.ts`](lib/database.types.ts). The `categories` table needs rows in it before sample data can be added.

```bash
npm run dev
```

Open http://localhost:3000. Use `npm run build` and `npm start` for a production build.

## Project structure

```text
app/              Pages: landing, login, signup, dashboard, transactions, goals, insights, reminders
app/api/          Route handlers: chat, nudge, seed
components/       Dashboard widgets, layout, modals, auth and theme providers, UI parts
lib/              Supabase client, database types, score calculation, store, sample data
```

## Limitations

- Reminders are saved and listed, but nothing sends them. There is no scheduler, email or push notification.
- Two of the five score factors, discretionary spending and spending volatility, currently always add zero, so the score is only partly complete.
- The chat coach only knows your numbers if the dashboard or transactions page has loaded them first and you then open it from the sidebar. A page reload clears them. It does not receive your goals.
- Transactions and goals can be added but not edited or deleted in the app.
- The search box in the top bar and the "Forgot password?" link do not work yet.
- The user counts, rating and testimonials on the landing page are hardcoded demo text, not measured data.

## Possible improvements

- Add the database schema as SQL migrations in the repository.
- Match discretionary categories by name instead of id, and pass real transactions to the volatility calculation.
- Load transactions and goals on the insights page so the coach always has full context.
- Add editing and deleting for transactions, and contributions towards goals.
- Deliver reminders with a scheduled job and email or web push.
- Make the sample data optional at sign-up.

## Licence

No licence has been added yet.

## Author

Built by [Hormaz Daruwala](https://hormazdaruwala.com) ([@coderhormaz](https://github.com/coderhormaz)).
