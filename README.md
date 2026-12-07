# School Gloss — Landing page

Static HTML/CSS/JS build of the Figma landing page **"School Gloss — Landing (Simple · motion)"** (Figma node `447:8289`).

## Run locally

No build step. Serve the folder with any static server:

```bash
python -m http.server 5610
# open http://localhost:5610
```

## What's inside

- `index.html` — all 18 sections, in Figma order: announcement marquee → header → hero → The Pencil detail → holiday gift edit → energy strip → Worth the hype → Pick your pencil case → review → four words → purpose → triangle box → what's in it → about → reels → FAQ → join the class → footer.
- `css/style.css` — brand tokens (#6900FF, #BD00FF, #FF00CF, #8F99FF + tints), components, sections.
- `css/responsive.css` — 1100–1439px scales the fixed hero/product/review compositions; below 1100px everything stacks.
- `js/main.js` — The Pencil flavour slider (Strawberry ⇄ Watermelon Shimmer, arrows or swipe), Worth-the-hype arrows that rotate the line-up, scroll reveals, marquees, mobile menu, FAQ accordion, bag counter, newsletter message, and the **pencil fly**: on scroll the pencil leaves the girl's hand in the hero photo and lands in The Pencil product card.
- `assets/` — images and pixel icons exported from Figma.

## Motion (from the Figma timeline)

Marquees, product float (−10px, 3s), splash-stamp wiggle (±7°, 2s), play-button pulse, marching dashed ring. Extra: headings rise in word by word, scroll progress bar, parallax on splashes and stickers, button sheen, add-to-bag triangle that flies to the bag, footer pile that drops in, hover motion on product cards. All motion is turned off for `prefers-reduced-motion`.

## Still to connect / confirm

- The Pencil slider has 2 of 4 slides designed (Strawberry, Watermelon); the counter shows "1 / 4" and "2 / 4" as in Figma.
- Add-to-bag and newsletter are front-end only (no Shopify or email platform wired up yet).
- Placeholders from the design: holiday order-by date, market + boutique list.
- FAQ answers other than the first are drafted from copy already on the page; "What age is it for?" needs client guidance.
- Fonts: Alegreya, Nunito Sans and Anton via Google Fonts.
