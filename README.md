# FinanceAI — Smart Money Coach

A personal finance tracker built for the Tatva hackathon. It brings transactions, savings goals, reminders and spending insights together in one dashboard so you can see where your money is going and stay on track.

## Live Demo

https://tatva-hack.vercel.app/

## Features

- Login and signup
- Dashboard for transactions, goals, reminders and insights
- Track income and expenses as transactions
- Set and follow savings goals
- Reminders for upcoming payments and tasks
- Insights view to review your spending patterns

## Tech Stack

- Next.js 16 / React 19
- Supabase (database and auth)
- Recharts for charts
- Zustand for state management
- React Hook Form + Zod for forms and validation

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:3000 in your browser.

Supabase environment variables are required for the app to connect to the backend. Create a `.env.local` file with your own Supabase project URL and anon key — see your Supabase project settings for the values.

## Notes

Built as a hackathon project for Tatva. It needs a configured Supabase project to run fully — without the environment variables, login and data features won't work.
