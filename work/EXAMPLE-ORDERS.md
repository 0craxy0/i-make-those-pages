# Example orders

Three made-up orders, written the way real buyers fill in the form. Use them to test the auto quote and as portfolio pieces.
None of these businesses are real. Each page says so in its footer.

Prices are worked out with `pricing.ts`.

---

## 1. Halfmoon Coffee, `work/halfmoon/`

- **Name:** Priya Shah
- **Email:** priya@halfmooncoffee.example
- **Startup:** Halfmoon Coffee
- **Need:** A brand new startup page
- **Tell me about it:**
  > We're a tiny roastery in Watford, opened in the summer. Right now we've only got an Instagram. I want a page that shows our three coffees, our opening hours and where we are, and lets people sign up for a monthly bag delivered. Something warm, not corporate. I like how Origin Coffee and Square Mile look. I've got photos but no words, can you write it?

| Line | Price |
|---|---|
| New page | £100 |
| 1 extra section (hero, coffees, subscription, visit, newsletter) | £15 |
| Writing their words | £30 |
| Integrations: newsletter | £20 |
| **Total** | **£165** |

---

## 2. Tallyhook, `work/tallyhook/`

- **Name:** Marcus Bell
- **Email:** marcus@tallyhook.example
- **Startup:** tallyhook.example
- **Need:** A redesign of my current page
- **Tell me about it:**
  > Tallyhook chases unpaid invoices for freelancers. It sends polite reminders on a schedule so you don't have to. We launch in January and our current page is a Carrd template that converts terribly. I need a proper page: what it does, how it works, pricing, FAQ and a waitlist signup. I'd love an animation showing an invoice going from overdue to paid. I've written the copy already. Linear and Stripe are the vibe.

| Line | Price |
|---|---|
| Redesign, one page | £120 |
| 2 extra sections (hero, problem, how it works, animation, pricing, FAQ) | £30 |
| Custom animation | £40 |
| Integrations: waitlist form | £20 |
| **Total** | **£210** |

---

## 3. Fade Street Barbers, `work/fade-street/`

- **Name:** Dev Okafor
- **Email:** dev@fadestreet.example
- **Startup:** Fade Street Barbers
- **Need:** A brand new startup page
- **Tell me about it:**
  > Opening a second shop on the high street on 12 December and I need a page before then. Services and prices, the 3 barbers, opening times, and people need to be able to book a slot. Black and white, bold, a bit loud. I'm rubbish with words so you'd need to write it. Need it quick.

| Line | Price |
|---|---|
| New page (hero, services, barbers, booking, hours) | £100 |
| 1 extra section | £15 |
| Writing their words | £30 |
| Integrations: booking | £20 |
| Rush job | £30 |
| **Total** | **£195** |

---

## Testing the auto quote

Paste each order into the form on the live site with a throwaway email. The auto quote should land within a few pounds of the totals above. If it's way off, the model is reading the order wrong, so fix the prompt in `autoquote.ts`, not the prices.
