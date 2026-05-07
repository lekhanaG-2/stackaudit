# StackAudit

StackAudit is a modern AI spend optimization platform built for startups, engineering teams, and AI-heavy organizations. The platform audits AI subscriptions, API usage, seat allocation, and infrastructure spending to uncover redundant costs, plan inefficiencies, and optimization opportunities.

Built as part of the Credex Development Internship assessment, StackAudit combines deterministic pricing analysis, intelligent audit recommendations, personalized AI-generated summaries, public audit sharing, and lead capture workflows into a production-style SaaS experience.

The application is designed to feel like a real startup product that could launch publicly on Product Hunt, with a strong focus on UI polish, financial reasoning, engineering quality, and entrepreneurial thinking.

## What StackAudit Does

- Audits AI subscription and API spending
- Detects unnecessary enterprise/team plans
- Identifies redundant AI tooling usage
- Recommends cheaper or better-fit plans
- Surfaces AI infrastructure credit opportunities
- Generates AI-powered personalized summaries
- Creates shareable public audit URLs
- Captures leads after delivering value
- Uses transparent deterministic audit logic

## Tech Stack

### Frontend
- Next.js 14
- TypeScript
- Tailwind CSS
- shadcn/ui
- Framer Motion

### Backend
- Next.js API Routes
- Supabase
- Resend Email API

### AI Integration
- OpenAI API

### Deployment
- Vercel

### Testing
- Vitest
- GitHub Actions CI/CD

## Product Philosophy

StackAudit was designed as a believable SaaS MVP instead of a traditional coding assignment. The focus was not only on frontend implementation, but also on startup realism, financial reasoning, audit transparency, UX polish, deployment quality, and growth-oriented product thinking.

The audit engine intentionally avoids using AI for pricing recommendations. Instead, it relies on deterministic vendor pricing analysis and team-size logic to produce explainable and financially defensible optimization suggestions.

## Features

- AI spend audit engine
- Multi-tool pricing analysis
- Personalized optimization recommendations
- AI-generated audit summaries
- Shareable public audit reports
- Lead capture and report saving
- Responsive modern SaaS UI
- Transparent pricing logic
- Real-time savings preview
- Infrastructure credit opportunity detection
- Dynamic audit forms with local persistence

## Live Demo

https://stackaudit-three.vercel.app/?utm_source=chatgpt.com

## Design Direction

The interface is inspired by modern developer-focused SaaS products such as Linear, Vercel, Raycast, and Stripe. The product uses a dark premium UI, glassmorphism navigation, structured audit cards, animated transitions, and finance-oriented UX patterns to create a realistic startup-grade experience.

## Engineering Highlights

- Deterministic audit engine with explainable recommendations
- Modular component architecture
- Responsive mobile-first layout
- Dynamic public report pages
- Environment-variable based secret handling
- CI/CD pipeline with automated testing
- Accessible and scalable UI patterns
- Optimized Lighthouse performance targets

## Run locally

Install dependencies:

```bash
npm install
```

Copy environment variables:

```bash
cp .env.example .env.local
```

Add keys to `.env.local`:

- `OPENAI_API_KEY`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `RESEND_API_KEY`
- `NEXT_PUBLIC_APP_URL`

Run the app:

```bash
npm run dev
```

Open http://localhost:3000.

## Testing

Run the unit tests:

```bash
npm test
```

Built with transparency, deterministic pricing logic, and startup-focused financial optimization in mind.

## Deployment

Deploy to Vercel and set the required environment variables in the deployment settings. The app uses secure server-side Supabase and OpenAI credentials.

## Project layout

- `app/` — pages and API routes
- `components/` — reusable UI components and audit workflow
- `lib/` — pricing data, audit engine, API helpers, and prompt templates
- `types/` — shared TypeScript types
- `tests/` — unit tests

## Notes

The core audit logic is intentional and explainable, designed to feel like a real SaaS product rather than a generic coding exercise.
