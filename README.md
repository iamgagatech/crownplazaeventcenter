# Crown Plaza Events Centre — website

A single-page static site for **Crown Plaza Events Centre**, 157 Ijesha Road, Itire, Surulere, Lagos.

No framework, no build step, no dependencies at runtime. Open `index.html` and it works.

```bash
# local preview
python3 -m http.server 8000
# → http://localhost:8000
```

Any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages, cPanel) can serve this folder as-is.

---

## What changed in this rebuild

The previous site was a Bootstrap template page with a duplicated copy of itself in a sub-folder. What was kept, and what was replaced:

**Kept**

- The logo and the navy-and-gold brand palette (they suit the business).
- The quick-quote idea — three questions, then a WhatsApp message. It is the right flow for a Lagos venue, so it was rebuilt rather than removed.
- The Google Maps embed, the phone number and the hall/level structure of the venue.

**Fixed**

- Navigation had a literal `Third Item` placeholder and `href="#"` links; the gallery button went nowhere.
- The contact form had `method="post"` and no action — it looked functional and did nothing.
- Four hall cards, one of them a duplicate of another, all three describing the same hall; a grid that left an orphan column.
- A 478 KB loading GIF behind a full-screen overlay, jQuery code with no jQuery loaded, two dead JS blocks that threw errors on every page load, and a WhatsApp popup whose markup did not exist.
- No footer, no address, no opening hours, no page description, no social preview, no structured data.
- Bootstrap + AOS + Animate.css + Typed.js (~380 KB of CSS/JS) for one page of content.

**Rebuilt**

- A bespoke design system (`assets/css/site.css`): ivory paper, midnight navy, warm gold, Fraunces for display, Instrument Sans for text. Self-hosted variable fonts, no third-party font request.
- A proper information order for how people actually book a Nigerian venue: what it is → what it costs you in compromises (parking, sightlines) → the rooms → the occasions → check a date → come and see it → questions → contact.
- Honest content: the site no longer claims "spacious parking" or "1,000+ guests". See *Content provenance* below.

---

## Files

```
index.html                  the page
assets/css/site.css         design tokens, layout and components
assets/js/site.js           menu, scroll reveal, scroll spy, availability checker
assets/fonts/               Fraunces + Instrument Sans (variable, latin, OFL)
assets/img/logo.png         header/footer logo (160 px, transparent)
assets/img/icons/           favicon + apple touch icon
assets/img/og-image.jpg     1200×630 social preview
assets/img/venue/           responsive WebP 640 / 960 / 1280 (+1920 hero)
assets/img/originals/       untouched master images — keep these for future crops
sitemap.xml, robots.txt     search engine basics
```

---

## Content provenance

Everything factual on the page comes from either the original site or public business listings. Nothing else was invented.

**From the original site:** phone number `0708 822 3918`, WhatsApp number, the hall/gallery/meeting-hall structure, stage and screen, standby generators, air-conditioning, the Google Maps place.

**From public listings (Google Maps, JoyRibbons, Surulere venue guides):** street address `157 Ijesha Road, Itire, Lagos 101241`, geo coordinates, viewing hours (Mon–Fri 8:00–18:30, Sat 8:00–18:00), "two-storey building with a gallery, seats 500", "fully air-conditioned", "neat toilets", and the parking situation (a handful of cars on site, roadside or the school ~40 m away).

**Deliberate omissions** — the business should confirm these before they are added:

- Exact capacity per layout (the page says "up to 500, layout dependent").
- Hire times, deposit and cancellation terms.
- Caterer / décor rules and access times.
- Any prices.
- Named testimonials or reviews (none are used).

**Photography.** The four supplied photographs are presented as example room set-ups, not as documented history of specific events; captions describe the set-up only. Replace them with real venue photography when it is available — same file names and widths keep the responsive markup working.

---

## Before launch

1. **Domain.** Open `index.html`, replace `https://crownplazaeventscentre.com/` in the canonical link, the `og:url`, `og:image`, `twitter:image` tags and the JSON-LD block. Update `sitemap.xml` and `robots.txt` too.
2. **Verify the practical details** with the owners: capacity per layout, viewing hours, the parking arrangement wording, caterer rules, and whether Sunday viewings happen ("By arrangement" is used today).
3. **Confirm the phone number** appears correctly — it is used in every `tel:` and `wa.me` link plus `data-whatsapp` on `<body>`:

   ```bash
   grep -rl "2347088223918" .        # every file that holds the number
   sed -i 's/2347088223918/234XXXXXXXXXX/g' index.html
   ```

4. If analytics is wanted, add it as a single script before `</body>`; nothing else needs to change.

---

## Editing notes

- **Colour and type scales** live at the top of `site.css` under `:root`. Change `--navy`, `--gold` and `--paper` to re-skin the whole page.
- **New images:** export WebP at 640 / 960 / 1280 px wide, drop them in `assets/img/venue/`, then add `<img srcset>` entries. Keep `width` and `height` attributes to prevent layout shift.
- **Availability message:** edited in `assets/js/site.js` (the `lines` array inside the submit handler).
- **Content blocks** are plain HTML — no templating, no JSX.

## Accessibility and technical notes

- Semantic landmarks, one `h1`, no skipped heading levels, skip link, visible focus rings, 44 px+ touch targets.
- Contrast checked against WCAG AA for every text/background pair used (lowest: 5.06:1).
- Motion respects `prefers-reduced-motion`; content is visible without JavaScript.
- Fonts are self-hosted and preloaded; the hero image is preloaded and `fetchpriority="high"`; the rest is lazy-loaded.
- `EventVenue` structured data, Open Graph/Twitter cards, canonical URL, sitemap and robots file.
- The page renders and reads correctly with JavaScript disabled (the availability checker swaps to direct WhatsApp/phone links).

## What was tested

- HTML validated with `html-validate` (recommended preset + WCAG rules): clean.
- CSS validated with `csstree-validator`: clean, and no undefined custom properties.
- Behaviour tested headlessly with jsdom: 34 checks covering anchors, alt text, form labels, JSON-LD, planner validation (empty and past dates, missing guest count), summary output, WhatsApp message construction, and the mobile menu. All pass with no runtime errors.
- Rendered in headless Chromium at 1440, 1280, 834 and 390 px wide:
  - no JavaScript errors, no console errors, no failed requests;
  - no horizontal overflow at any of those widths;
  - both fonts load and the fallback never flashes in;
  - the planner was clicked through all four steps, including the error state;
  - the mobile menu was opened and closed with the keyboard.
- Contrast checked for every text/background pair (lowest is 5.06:1) and every asset reference verified.

Known gap: the Google Maps iframe could not load inside the test sandbox (outbound network is restricted there), so the embedded map itself was not visually verified. The iframe markup is standard and a "Open in Google Maps" link sits beneath it as a fallback.
