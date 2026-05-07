# Tests

## What is covered

- Savings recommendations when a small team uses a larger plan than needed.
- No savings when spending is already aligned with a cost-effective plan.
- High OpenAI API spend flagged for credit and committed pricing review.
- Detection of overlapping assistant subscriptions.
- Fallback summary generation when AI output is unavailable.

## How to run

```bash
npm test
```

The test suite uses Vitest and is configured in `vitest.config.ts`.
