# DESIGN.md: I Make Those Pages

Theme: **a plain white page with one violet page on it.** Black ink on white, one violet, plain-spoken copy.
The site shows its craft by being fast, clear and honest. The one loud thing is the hero itself: the whole first screen is a violet sheet with a folded top-right corner, the same shape as the logo, with the white headline and the live demo on it. The page you land on is a page. Everything under it is white and quiet.

The voice stays blunt and friendly ("Your startup needs a page. I make those."). On 8 December 2026 the site went from dark Obsidian to light, and the ASCII sunset and mono labels went with it (see "Removed").

## Changelog
- **9 Dec 2026, overnight run 1:** the violet sheet grew from a box behind the demo into the whole hero. Reason: on a phone the first screen was black text on white and the one memorable thing sat below the fold. Now the first thing anyone sees is the folded violet page. Don't undo: the hero sheet, white primary button on it, demo without its own sheet, white below the hero. `.hero-sheet` is used on the home hero and the 404 page.
- **9 Dec 2026, overnight run 2:** the 404 page is now the violet folded sheet too, with the white setting sun at the bottom, so it reads as the logo itself; the header sits on white above it. Share image redone as the violet hero. Example pages in `work/` keep their own made-up brands on purpose: they're buyers' pages, not this site.

## Rules
- **One loud thing.** The hero is the violet folded sheet (`.hero-sheet`, inset 16px from the screen edge, 10px on phones, fold 72px / 44px). Headline, pitch and price lines are white on it; the primary button is white with violet text; the demo sits straight on the violet with no sheet of its own. Nothing else on the page gets a coloured background block except the pale "How it works" band. Don't add a second violet slab.
- **Nothing moves on its own.** Only the demo's loading shimmer and small hover changes. Don't add scroll effects, cursor effects, marquees, pinned sections or a background animation.
- Violet is the only accent. Other hues only appear inside previews of a buyer's page: the demo's brand colour (green by default, or the swatch you pick) and the green "paid" notes.
- Structure comes from rules (2px ink above each "What you get" item, 1px `--line` elsewhere) and plain spacing. No boxed card grids, no glows, no glass, no drop shadows (the mobile sticky button's shadow is the one exception, so it reads over the violet demo).
- **No small-label chrome.** No mono or caps labels above headings or items, no slash or middle-dot meta strings. Mono is for code and file names only.
- The one dark panel is the demo's Code tab (`--code`).
- **Order and admin pages** follow the same rules: panels are ruled sections (2px ink rule on top, no grey box). On the order page the quote is the violet folded sheet, the page's one loud thing, and the home page's order preview mirrors it.
- Share image (`assets/og-image.png`) is the hero: white headline on the violet folded sheet, inset on white. App icons are the logo mark on white. Regenerate them if the look changes.
- No emoji, fake testimonials, made-up stats or fake terminals. The code tab shows the real HTML of the preview.
- "This page, measured" figures must be true. Re-measure after any change (see Weight).
- No em dashes in copy, no "not X, it's Y" lines. Sentence case.

- **Touch.** On phones and iPads (`pointer:coarse`, at any width) the small buttons, demo tabs, colour swatches and footer links get bigger tap targets, about 44px tall. Inputs stay at 16px or more, or iOS zooms the page on focus.

## Colour (light)
Token names are left over from the dark theme; the values are what count.
| Token | Value | Role |
|---|---|---|
| `--stone` | #FFFFFF | Page background |
| `--paper` | #F6F5F9 | Raised surfaces: "How it works" band, form panel, preview address bar, panels |
| `--field` | #FFFFFF | Inputs and previews |
| `--line` | #E2DFE8 | Borders and rules |
| `--ink` | #17131F | Text, the 2px rules |
| `--muted` | #5D5868 | Secondary text (6:1 on white) |
| `--sun` | #6A3FE0 | Violet fills: the demo sheet, buttons, ticks, big figures (white text on it passes AA) |
| `--gold` | #5B30D6 | Violet as text: hovers, highlights, focus |
| `--leaf` | #1A7F45 | Green as text: paid notes. The demo's preview green is #44CF6E. |
| `--code` | #17131F | The Code tab background |
| `--error` | #C8283A | Form errors |
Logo: violet #7B53E6 page, pale violet #CFC3F7 fold, white sun; wordmark text #17131F.

## Type
- Display: Bricolage Grotesque 700/800, tracking -0.03em.
- Body: Instrument Sans 400 and 600, 17px. (500 was dropped to save a font file.)
- Code and file names only: JetBrains Mono 400, subset to ASCII plus £ and curly quotes (5 KB). Step numbers are Bricolage 800 in violet.
All self-hosted in `assets/fonts/`.

## Shape
| Token | Value | Role |
|---|---|---|
| `--card-r` | 8px | Demo, form, example cards, panels |
| `--btn-r` | 6px | Buttons |
| `--r` | 4px | Inputs, tags |

## Home page, top to bottom
1. **Sticky top bar**: logo, four section links, "Get a quote".
2. **Hero** (on the violet sheet): three-line white headline, one-line pitch, two CTAs, two short lines on price and how paying works behind a white left rule ("£100 to £300, fixed before you pay", the range quotes are set in per ORDERS.md). The live demo on the right (below on phones), straight on the violet: type a name and a line, pick a brand colour, see the page and its real HTML (the colour shows up as a `--brand` variable).
3. **What you get**: six items in three columns, each under a 2px ink rule. Title or a big violet figure, then one line. No labels.
4. **Example pages**: three made-up orders. The screenshot is the card (bordered, rounded); name, one line and "New page, quoted £165" sit under it, no box. Static screenshots in `assets/work/`, so the home page doesn't load three whole sites. Re-shoot them if an example changes (1280×880 viewport, saved at 800×550 WebP).
5. **How it works**: the "promise a site then vanish" line on the raised band. The three steps are tabs; each one switches an example order page (real step names and headlines from `js/order.js`) to that stage: quote, draft with a message, handover. On phones the unpicked steps collapse to one line. Then three promises under a plain rule, ones that aren't said anywhere else (no surprise fees, no logins, open work). "The deal" used to be its own section; it repeated the steps, so it was folded in.
6. **Questions**: five answers in plain `<details>`, all from facts in the terms and order flow: price, what to send, draft changes, editing it yourself, hosting. Don't add an answer the site can't back up (no turnaround time until there's a real one).
7. **Contact**: pitch and email on the left (sticky on desktop), plain order form on a raised panel on the right. "Tell me about it" is a plain textarea. A name typed in the hero demo fills "Startup name or website", never over what someone typed there and never with the default "Fernway".
8. **Footer**: the huge "I make those." sign-off.

## Weight
Everything the home page loads, fonts and example pictures included: about 210 KB uncompressed (measured 8 December 2026 after the sunset script went; was about 800 KB in November). The "What you get" figure says "<250 KB". Measure by loading the page in a browser, scrolling to the bottom and adding up every response body.

Files the home page loads: `index.html`, `css/styles.css`, `js/main.js`, `js/consent.js`, four fonts, the logo SVGs, one icon and three example screenshots.

## Motion
All of it is off under `prefers-reduced-motion`.
- **Demo shimmer**: a short skeleton while the preview "rebuilds" after typing.
- **Hover**: colour changes, and example screenshots scale by 2%.

## Removed in December 2026, and why
Don't bring these back without a reason that beats the one below.
- **Dark Obsidian theme** (8 Dec): dark grey plus one violet read as a developer template, the same look as a thousand tool sites. A light page makes the violet demo sheet and the example screenshots the only colour, which is the point.
- **ASCII sunset** (8 Dec): a WebGL shader under the hero, 31 KB of script for a mood. It said "dev toy", not "your page". The flat CSS sun stays on the 404 page only.
- **Mono labels** (8 Dec): "Design", "This page, measured", "/ £100 to £300", work tags. Small caps-and-mono chrome above everything is a generated-page tell. The info moved into the sentences.
- **Scroll Velocity band**: giant outlined words repeating facts already on the page. Filler.
- **HoloMosaic** behind the contact form: a field of shiny tiles behind the one thing you want people to fill in.
- **Pinned "How it works" scrollytelling**: took about two screens of scrolling to say three sentences, and needed a motion-blur hack to let links skip it.
- **Magic Bento, Animated List, Specular Button, Glare, Click Spark, Count Up, Scroll Reveal, decrypt headline, parallax, magnetic button, motion-blur section jumps**: each was fine alone. Together the page was a component demo, and the product (a clear, fast page) got lost. Scroll Reveal also left section intros nearly invisible until you scrolled.
- **Markdown editor on the contact form**: founders describing their startup don't need a formatting toolbar. The order page still renders Markdown if someone types it.
- **Slide-to-pay** on the order page: Stripe Checkout already asks for confirmation. A normal button is faster and works better with a mouse.
- **Live iframes for the example cards**: three whole sites loading and running inside the home page. Replaced with screenshots.
- **Duplicate sticky mini bar**: the top bar is sticky now.
- **Separate "The deal" section**: the payment terms were on the page four times. Say each thing once.

## Logo
A violet page with a folded corner and a sun rising from its bottom corner.
- `assets/logo-mark.svg`: 4 rays. Header, footer, anything 24px and up.
- `assets/favicon.svg`, `favicon.ico`, `favicon-32.png`: 3 rays and wider gaps, for 16px.
- `assets/logo.svg`: mark plus "I Make Those Pages", text as outlines.
- App icons and `og-image.png`: the mark on `--stone`.
- Never recolour it beyond `--sun` and `--ink`, never add a gradient or glow, never stretch it.

## State Of That
The website inspector (`stateofthat/`) has its own yellow look on purpose. `fix.html` is where its "Get a quote" goes, in the same look, so nobody lands on the violet startup page. Orders from there start with "From State Of That.", and `js/order.js` uses that to load `css/order-sot.css` on the order page. Don't bring the yellow into the rest of this site.

## Orders
The order form on the home page, the buyer's `order.html` and the owner's `admin.html` share `.panel`, buttons and inputs from `styles.css`, plus `orders.css`. Messages: the sender's own bubbles sit right in faint violet, the other side's sit left on `--field`. New messages pop in with `RB.popIn` from `js/react-bits.js`, which also holds `RB.markdown` for rendering order descriptions safely (escapes all HTML, links only http(s) and mailto). Payment and setup details are in `ORDERS.md`.
