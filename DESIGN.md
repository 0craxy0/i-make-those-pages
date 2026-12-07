# DESIGN.md: I Make Those Pages

Theme: **a quiet, well-made document.** Obsidian dark colours, one violet accent, plain-spoken copy.
The page should feel calm and sure of itself. It shows its craft by being fast, clear and honest, not by moving.

The voice stays blunt and friendly ("Your startup needs a page. I make those."). The look stays dark, violet and a bit developer. What changed in December 2026 is the feeling: the effects showroom is gone.

## Rules
- **One moving thing.** The ASCII sunset in the hero is the only animation on the home page, apart from the demo's loading shimmer and small hover changes. Don't add scroll effects, cursor effects, marquees or pinned sections. If a new idea needs motion to work, the idea isn't clear enough yet.
- Purple is the only accent. Other hues only appear inside previews of a buyer's page: the demo's brand colour (green by default, or the swatch you pick) and the green "paid" note in the order page preview.
- Structure comes from 1px `--line` rules and plain spacing. No cards inside cards, no glows, no glass, no drop shadows.
- No emoji, fake testimonials, made-up stats or fake terminals. The code tab shows the real HTML of the preview.
- "This page, measured" figures must be true. Re-measure after any change (see Weight).
- No em dashes in copy, no "not X, it's Y" lines. Sentence case.

## Colour (Obsidian default dark)
| Token | Value | Role |
|---|---|---|
| `--stone` | #1E1E1E | Page background |
| `--paper` | #262626 | Raised surfaces: demo, "How it works" band, contact section, panels |
| `--field` | #161616 | Inputs, code panel, previews |
| `--line` | #363636 | Borders and rules |
| `--ink` | #DADADA | Text |
| `--muted` | #A3A3A3 | Secondary text |
| `--sun` | #7B53E6 | Violet fills: buttons, logo, first-step rule (white text on it is 5:1) |
| `--gold` | #A88BFA | Light violet: mono labels, hovers, focus rings |
| `--leaf` | #44CF6E | Green, only inside the demo preview and code attributes |
| `--error` | #FB464C | Form errors |

## Type
- Display: Bricolage Grotesque 700/800, tracking -0.03em.
- Body: Instrument Sans 400 and 600, 17px. (500 was dropped to save a font file.)
- Labels, step numbers, the hero's small print, code: JetBrains Mono 400, subset to ASCII plus £ and curly quotes (21 KB to 5 KB). Add characters to the subset if a label needs them.
All self-hosted in `assets/fonts/`.

## Shape
| Token | Value | Role |
|---|---|---|
| `--card-r` | 8px | Demo, form, example cards, panels |
| `--btn-r` | 6px | Buttons |
| `--r` | 4px | Inputs, tags |

## Home page, top to bottom
1. **Sticky top bar**: logo, four section links, "Get a quote".
2. **Hero**: three-line headline, one-line pitch, two CTAs, two mono lines on price and how paying works ("£100 to £300, fixed before you pay", the range quotes are set in per ORDERS.md). The live demo on the right: type a name and a line, pick a brand colour, see the page and its real HTML (the colour shows up as a `--brand` variable).
3. **What you get**: a 3×2 ruled grid. Mono label, title or figure, one line.
4. **Example pages**: three made-up orders with their quotes. Static screenshots in `assets/work/`, so the home page doesn't load three whole sites. Re-shoot them if an example changes (1280×880 viewport, saved at 800×550 WebP).
5. **How it works**: the "promise a site then vanish" line on the raised band. The three steps are tabs; each one switches an example order page (real step names and headlines from `js/order.js`) to that stage: quote, draft with a message, handover. On phones the unpicked steps collapse to one line. Then a strip of three promises that aren't said anywhere else (no surprise fees, no logins, open work). "The deal" used to be its own section; it repeated the steps, so it was folded in.
6. **Questions**: five answers in plain `<details>`, all from facts in the terms and order flow: price, what to send, draft changes, editing it yourself, hosting. Don't add an answer the site can't back up (no turnaround time until there's a real one).
7. **Contact**: pitch and email on the left (sticky on desktop), plain order form on a raised panel on the right. "Tell me about it" is a plain textarea.
8. **Footer**: the huge "I make those." sign-off.

## Weight
Everything the home page loads, fonts and example pictures included: about 245 KB uncompressed (measured December 2026, was about 800 KB). The bento figure says "<250 KB". Measure by loading the page in a browser, scrolling to the bottom and adding up every response body.

Files the home page loads: `index.html`, `css/styles.css`, `js/main.js`, `js/consent.js`, `js/gradient-ascii.js`, four fonts, the logo SVGs, one icon and three example screenshots.

## Motion
All of it is off under `prefers-reduced-motion`.
- **ASCII sunset** (`js/gradient-ascii.js`): React Bits' GradientASCII, ported to plain JS with its shaders untouched. Shape `rise`, Obsidian violets, slowed down and with no click wave. Characters scramble a little under the cursor. Falls back to a flat CSS sun without WebGL2.
- **Demo shimmer**: a short skeleton while the preview "rebuilds" after typing.
- **Hover**: colour changes, and example screenshots scale by 2%.

## Removed in December 2026, and why
Don't bring these back without a reason that beats the one below.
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

## Orders
The order form on the home page, the buyer's `order.html` and the owner's `admin.html` share `.panel`, buttons and inputs from `styles.css`, plus `orders.css`. Messages: the sender's own bubbles sit right in faint violet, the other side's sit left on `--field`. New messages pop in with `RB.popIn` from `js/react-bits.js`, which also holds `RB.markdown` for rendering order descriptions safely (escapes all HTML, links only http(s) and mailto). Payment and setup details are in `ORDERS.md`.
