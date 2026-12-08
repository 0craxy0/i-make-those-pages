# Working rules for this repo

Read this and DESIGN.md before any refinement work.

## Merging
- Message typed by the owner (desktop or phone): commit, then fast-forward main
  (`git fetch origin main && git merge-base --is-ancestor origin/main HEAD && git push origin HEAD:main`).
- Scheduled/automated runs: push to the working branch only, never main.

## How to refine
- Refine, don't add. No new sections or features nobody asked for.
- Check mobile (390px) first, then desktop. The owner reviews on a phone.
- Keep the light direction in DESIGN.md: white page, one violet folded sheet as the loud thing, rules not boxes.
- No AI-slop tells: cream backgrounds, caps/mono eyebrow labels, middle-dot meta, one recoloured headline word,
  identical rounded card kits, slogan headings, aphoristic kickers, em dashes. Headings name the content.
- Verify before pushing: axe clean, home page under 250 KB, screenshots at 390 and 1440.

## Tone
- Replies: blunt, lowercase, short. Call out bad ideas.
