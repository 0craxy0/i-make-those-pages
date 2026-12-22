# State Of That (website roaster)

The page is its own site in `stateofthat/`, with its own look. It posts an address to the `roast` function. The function reads the page's words, runs eight plain checks, and Claude Haiku 5.5 writes the roast and rewrites the top of the page (headline, line, button). The rewrite is thrown away if it has a number that isn't on their page. The total is an even split: message, trust and next step come from the AI, basics come from the checks.

## Where it is
Live at https://i-make-those-pages.tinkerdevs.workers.dev/stateofthat/, served from this repo. The `roast` function and its `ANTHROPIC_API_KEY` secret are in Supabase. If it moves to its own address, change the canonical, `og:url` and `og:image` tags in `stateofthat/index.html`; stateofthat.com and stateofthat.netlify.app are already allowed in `supabase/functions/roast/common.ts`.

## Private preview
The Claude artifact can't call outside servers, so `preview/bridge.js` goes through the owner's Supabase connector instead: `preview_start` sends the inspection, `preview_get` picks up the answer. The API key stays in Supabase. Don't put `bridge.js` on the public site.

## Languages and reading options
English is in the HTML. Romanian, Polish, Urdu and Portuguese are in `stateofthat/lang/`, one file each, same keys. `stateofthat/settings.js` swaps the words and runs the text size, plain letters and black-on-white options for both the inspector and `fix.html`. `?lang=ro` opens a page in that language, which is handy in emails. The order page and terms are English only. Change a line of English in the HTML and you have to change it in all four files too.

## Limits
5 roasts per visitor per hour, 300 a day in total, both in `start_roast` in the migration. The same page within 24 hours gets the saved roast, which is free.

## What it can't do
- See the page. No comments on looks, photos or speed.
- Read sites that only show words after their scripts run. It says so instead of guessing.

Tests: `deno test supabase/functions/roast/lib_test.ts`
