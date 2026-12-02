# The Kiosk at L'Ancresse — website

Single-page site for the beachside kiosk in the dunes at L'Ancresse, Guernsey. Plain HTML + Tailwind CSS v3 (compiled), vanilla JS, self-hosted fonts. No frameworks, no CDNs, all paths relative.

## Folder layout

```
index.html              the page (sections separated by comment banners)
thanks.html, 404.html   form thank-you page and not-found page, same design
assets/css/styles.css   compiled Tailwind (committed, don't edit by hand)
assets/js/main.js       header, mobile menu, hero sun arc, sundial menu, bunting, lightbox, form
assets/fonts/           Caprasimo, Onest, Gochi Hand (woff2) + OFL licences
images/work/            photos, each as name.webp (large) + name-sm.webp (small)
images/brand/mark.svg   the sun-over-the-dunes mark used for the favicons
images/                 favicons, og-image.jpg, site.webmanifest
src/input.css           Tailwind source, @font-face, components, keyframes
tailwind.config.js      brand colours (named by role) and fonts
sitemap.xml, robots.txt
_fb-pack/               Facebook research pack (not published by GitHub Pages)
_shots/                 screenshots for the team (not published)
```

## Brand

| Name | Hex | Used for |
|---|---|---|
| ink | `#12343d` | Text, dark grounds (the shaded kiosk front at dusk) |
| action | `#04708c` | Call and form buttons, links only (the blue kiosk doors, deepened) |
| wall | `#8dc5b7` / `#d3ebe3` / `#eef6f2` | Grounds, marquee band, dune edges (the mint kiosk walls) |
| sun | `#f6b532` / `#fcd57a` / `#fde3a0` | The sun, markers, the parties section ground, "Book a party" button (the yellow soft-serve and the yellow float at the kiosk door) |
| accent | `#b3203a` | Form errors, one bunting colour (the red kilim tablecloths) |
| dusk | `#0f2c35` | Contact and footer |

Fonts: **Caprasimo** (display, like the kiosk's hand-painted signs), **Onest Variable** (body), **Gochi Hand** (handwritten captions and notes). The business has no logo on Facebook (the profile picture is a sunset photo), so the header uses a typeset wordmark. Nothing was invented as a logo; the favicon is a simple sun-over-the-dunes mark.

## Editing

- **Text:** edit `index.html`.
- **Colours / fonts:** edit `tailwind.config.js` or `src/input.css`, then `npm install && npm run build`.
- **Menu explorer:** each stop is a `<button role="tab">` in the `.sundial-tabs` block plus a matching `<article role="tabpanel">` in `.menu-panels`. Change the lists inside `<ul class="board">`. To add a fifth stop, add both and a value to `STOPS` in `assets/js/main.js`.
- **Photo wall / lightbox:** each photo is a `<button class="pin" data-lightbox="n">` in the kiosk section. The lightbox opens the large file (it swaps `-sm.webp` for `.webp`), captions come from `.pin-cap`.
- **Adding a photo:** export `name.webp` (~1400px) and `name-sm.webp` (~800px) into `images/work/`, add a `.pin` button with width/height and alt text.

## Going live — checklist

- [ ] Client buys their domain in their own name (roughly £10 a year for .com, £30–40 for .gg)
- [ ] Help the client create a free Cloudflare account in their name; connect this repo to Cloudflare Pages on their account (production branch `main`, no build command, output = repo root) and add their domain to the Pages project
- [ ] Swap `https://sarniasites.github.io/the-kiosk-at-l-2/` for the real domain everywhere: canonical, og tags, JSON-LD, sitemap.xml, robots.txt, the form's `_next`
- [ ] Switch the form from the team's email to the client's (`deirdredudleyowen@gmail.com`?) and activate FormSubmit
- [ ] Confirm phone and email; get the client to sign off the menu wording and the party copy
- [ ] Assumptions to check: party/event hire is based on one customer's review of an 18th birthday on the terrace plus a post about "special events" (they may want different wording or not to advertise it); menu groupings by time of day are ours; "Dogs welcome" comes from the sign in their photo; the access-road line comes from a post
- [ ] Map: the Google Maps embed and "Get directions" use 49.50148, -2.52547 (Google's own pin for the kiosk). The Facebook pack's coordinates (49.50026, -2.52581) land about 135 m south on the common. Confirm the spot with the client
- [ ] Hero photo is the north-coast rocks shot (graded brighter and warmer). The sunset profile photo was too small to use full-screen; it could come back if the client sends a larger original
- [ ] Left out: the review/follower numbers, the weather-and-puddles post detail, the surfboard artwork in the cover photo (cropped), and the "AI-generated content" watermark on the cover image (cropped out)
- [ ] Optional: transfer the repo to the client's own GitHub if they want it

## Source

Built from the Facebook pack in `_fb-pack/` (not published on the live site).
