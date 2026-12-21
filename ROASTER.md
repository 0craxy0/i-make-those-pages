# State Of That (website roaster)

The page is its own site in `stateofthat/`, with its own look. It posts an address to the `roast` function. The function reads the page's words, runs eight plain checks, and Claude Haiku 5.5 writes the roast and rewrites the top of the page (headline, line, button). The rewrite is thrown away if it has a number that isn't on their page. The total is an even split: message, trust and next step come from the AI, basics come from the checks.

## Switching it on
1. Run `supabase/migrations/20261221_roasts.sql`.
2. Deploy `supabase/functions/roast` with JWT checking off, like the other functions.
3. Supabase, Edge Functions, Secrets: add `ANTHROPIC_API_KEY`.
4. In `stateofthat/app.js`, set `LIVE` to `true`.
5. Netlify: new site from this repo, publish folder `stateofthat`.
6. Once the address is final, add `og:url` and `og:image` (`share.png`, full address) to `stateofthat/index.html`.
7. Merge this branch so the privacy page and the pre-filled order form go live too.

## Limits
5 roasts per visitor per hour, 300 a day in total, both in `start_roast` in the migration. The same page within 24 hours gets the saved roast, which is free.

## What it can't do
- See the page. No comments on looks, photos or speed.
- Read sites that only show words after their scripts run. It says so instead of guessing.

Tests: `deno test supabase/functions/roast/lib_test.ts`
