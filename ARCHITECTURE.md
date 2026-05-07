# Architecture

## System diagram

```mermaid
flowchart LR
  A[User browser] -->|Form input| B[Next.js client]
  B -->|POST /api/summary| C[OpenAI API]
  B -->|POST /api/lead| D[Supabase]
  D -->|Store audits/leads| E[(Supabase database)]
  D -->|Send confirmation| F[Resend email]
  B -->|GET /audit/[id]| D
  style A fill:#0b1120,stroke:#1f2937,color:#ffffff
  style B fill:#111827,stroke:#374151,color:#ffffff
  style C fill:#0f172a,stroke:#475569,color:#ffffff
  style D fill:#111827,stroke:#374151,color:#ffffff
  style E fill:#0f172a,stroke:#475569,color:#ffffff
  style F fill:#111827,stroke:#374151,color:#ffffff
```

## Data flow

1. The landing page guides the user to the audit form at `/audit`.
2. The client-side audit form stores entries in `localStorage` and validates them with React Hook Form + Zod.
3. On submit, the deterministic audit engine calculates savings and recommendations from `lib/pricing.ts`.
4. The app requests an AI summary from `/api/summary`, which calls the OpenAI API and falls back locally if needed.
5. When the user saves the report, `/api/lead` persists a sanitized audit payload to Supabase and optionally stores lead details.
6. The public report route `/audit/[id]` loads the sanitized audit from Supabase and renders a shareable breakdown without exposing personal data.

## Stack justification

- **Next.js App Router**: fast full-stack routing and API integration.
- **Tailwind CSS**: lightweight expressive styling for a polished SaaS UI.
- **React Hook Form + Zod**: reliable form UX and strong validation.
- **Supabase**: easy backend persistence for audits and leads.
- **OpenAI + Resend**: professional summary generation and transactional email delivery.

## Scalability considerations

- Client-side form state persists in localStorage to reduce accidental loss and minimize back-end dependency.
- The audit engine is stateless and deterministic; it can scale horizontally without coordination.
- Supabase tables support thousands of audit writes per day with simple row inserts.
- The app uses a lightweight rate limiter and honeypot for basic abuse protection.
- Open Graph metadata is generated server-side for shared public audit links.
