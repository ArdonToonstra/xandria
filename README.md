# Xandria — Static Site (Hugo)

Xandria is a small multilingual static site built with Hugo (Ananke theme) used to list rental apartments and related services.

## Quick Overview
- Framework: Hugo (GoHugo)
- Theme: Ananke (vendored copy in `themes/ananke`)
- Repo root for Hugo site: `xandria/`
- Default language: Dutch (`nl`) — content in `content/nl`; English translations in `content/en`

## Run locally
1. Make sure Hugo Extended is installed.
2. From the repository root run:

```powershell
cd xandria
hugo server
```

Open `http://localhost:1313` (or the port printed by Hugo).

## Important project structure
- `xandria/hugo.toml` — site configuration
- `xandria/content/` — content (language subfolders `nl`, `en`)
- `xandria/layouts/` — project-specific template overrides and partials
- `xandria/assets/css/custom.css` — the whole visual system (see Design system)
- `xandria/layouts/partials/skyline.html` — the generated hero skyline
- `xandria/layouts/partials/property-row.html` — one listing as a register row
- `xandria/layouts/partials/carousel-scripts.html` — Flickity + initialization

## Design system

The site has its own visual system; **Ananke's Tachyons stylesheet is deliberately
not loaded**. `layouts/partials/site-style.html` links only Google Fonts and
`assets/css/custom.css`. Re-adding the theme CSS restarts the specificity war that
the old 1,450-line `!important` stylesheet existed to fight.

- **Colour** — `--paper` ground, `--ink` text, `--ultra` (`#1800ad`, the logo blue)
  used as one full-bleed field on the homepage hero and nowhere else at that scale.
  `--slate` for secondary text, `--brick` only for "Binnenkort beschikbaar".
- **Type** — `Archivo` (variable width + weight) does every structural job:
  display, nav, register, tabular data. `Literata` is for running prose only.
- **The 23.3 degree pitch** — measured off the two gables in `static/images/logo.svg`
  (apex `160.89,126.89` to eave `107.70,149.81`). It sets the hero skyline and the
  footer ridge. It is the one geometric constant; keep new geometry on it.
- **Spacing** — `.band` / `.band--tight` own all vertical section rhythm and each
  contributes *half* the gap, so adjacent sections never sum into a canyon. Don't
  add padding to section-specific classes.

### Layout lookup gotcha

Every root-level content page (`over-ons.md`, `panden.md`, `contact.md`) sets an
explicit `type:` in its front matter, and its template lives at
`layouts/<type>/single.html` — e.g. `content/nl/panden.md` has `type: panden`
and is rendered by `layouts/panden/single.html`.

Do **not** go back to a `layout:` front matter param with a template under
`layouts/page/` or `layouts/_default/`. That was tried first, and which template
Hugo actually picks for a page with no section (Kind=page, Type=page,
Section="") turned out to be Hugo-version-dependent: it worked on Hugo 0.140.2
but on 0.165.0 those pages silently fell through to a bare, content-less
`single.html` with no error (verified against both versions). An explicit
`type:` plus its own directory is Hugo's most fundamental and stable lookup
rule — the same mechanism `te-huur/` already relies on via its section — and
it behaves identically on both versions.

`layouts/_default/single.html` still exists as a last-resort fallback for a
future root page nobody's given a `type:` yet (e.g. one added straight from the
CMS), but don't rely on it for a real page — the same cross-version ambiguity
applies to it. Give any new root-level page a `type:` and a matching
`layouts/<type>/single.html` instead.

### Homepage

`layouts/index.html` branches on real availability rather than always advertising:
if any listing is `Beschikbaar` it leads with those; otherwise it states plainly
that everything is rented and offers the contact route. The hero skyline in
`layouts/partials/skyline.html` is generated from listing `gemeente` and
`property_type` — add a listing and it grows a building. Roof profile encodes
type: gable for appartement/huis, flat for garage/kantoor, sawtooth for overig.

### Rented listings are shown but never clickable

The homepage and `/te-huur` show the full portfolio, including `status:
Verhuurd` (rented) units — that's deliberate, it's what demonstrates the scale
of what Xandria manages. But a rented listing is never a link: no `<a href>`
anywhere points at its detail page, on either page. This is enforced inside
`layouts/partials/property-row.html` itself — it renders the row (dimmed, plain
text title) but only wraps the title in a link when the status isn't
`Verhuurd` — so the rule holds no matter which page calls it.
`property-card.html` (the bigger, promotional treatment used for `Beschikbaar`
listings on the homepage) still refuses to render a `Verhuurd` unit at all —
that treatment is reserved for what you can actually rent.

The individual listing page for a rented unit still builds and is reachable by
direct URL — for when the unit is for rent again — but carries `noindex,
nofollow` (see `baseof.html`) so it doesn't surface in search. `Binnenkort
beschikbaar` (upcoming) listings are unaffected by any of this: they stay
clickable like `Beschikbaar` ones.

## Adding a Listing
Create a new listing markdown file under `content/nl/te-huur/<slug>/index.md` with front matter similar to existing listings (see `content/nl/te-huur/tweede-appartement.md`). Required fields used in templates:
- `title`, `status` (e.g., `Beschikbaar`), `price`, `images` (array)
- Optional: `surface`, `bedrooms`, `garden`, `balcony`, , `address`, etc.

## Admin / CMS
- The Decap (Netlify) admin config lives in `static/admin/config.yml`. It was updated to point to `content/te-huur`.

## Contact Form
- A reusable contact form is implemented in `layouts/partials/contact-form.html`.
- It can be embedded into any content page using the `{{< contact-form >}}` shortcode.
- The form submits data to a Google Apps Script web app via an AJAX request handled by `static/js/contact-form.js`.
- **Configuration**:
    - The Apps Script URL must be set in `hugo.toml` under `params.contactScriptURL`.
    - For security, a secret token can be passed to the script via the `CONTACT_FORM_SECRET` environment variable. The build configuration in `hugo.toml` is set up to allow Hugo to access this variable.

## Styling
- All styles live in `assets/css/custom.css`. There should be no `!important` in it
  and no `style="..."` attributes in templates; use the tokens and helper classes.
- `static/css/custom.css` is a stale leftover that nothing links to. It can go.

## If Something Breaks
- Check the site builds locally with `hugo server` from `xandria/`.
- Check `layouts/partials/carousel-scripts.html` if carousels misbehave — double initialization or missing scripts are common causes.
- The `public/` folder contains generated output — do not manually edit it; let the build pipeline generate it.
