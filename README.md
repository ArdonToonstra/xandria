# Xandria — Static Site (Hugo)

Xandria is a small multilingual static site built with Hugo (Ananke theme) used to list rental apartments and related services.

## Quick Overview
- Framework: Hugo (GoHugo)
- Theme: Ananke (vendored copy in `themes/ananke`)
- Hosting: GitHub Pages, custom domain `xandria.be` (`static/CNAME`)
- Default language: Dutch (`nl`) — content in `content/nl`; English translations in `content/en`

## Run locally
1. Make sure Hugo Extended is installed.
2. From the repository root run:

```powershell
hugo server
```

Open `http://localhost:1313` (or the port printed by Hugo).

## Important project structure
- `hugo.toml` — site configuration
- `content/` — content (language subfolders `nl`, `en`)
- `layouts/` — project-specific template overrides and partials
- `assets/css/custom.css` — custom styling
- `layouts/partials/site-footer.html` — project footer
- `layouts/partials/carousel-scripts.html` — Flickity + initialization

## Recent Refactors & Notes
- The `aanbod` section was renamed to `te-huur` to better reflect the site's URLs and content. When creating or migrating content, place listing pages under `content/nl/te-huur/<slug>/index.md`.
- Homepage (`layouts/index.html`) now displays up to 3 listings. It selects randomly from listings with `status = "Beschikbaar"` first, then fills from other listings if fewer than 3 are available.
- Carousel behavior is handled via Flickity; initialization code lives in `layouts/partials/carousel-scripts.html`. Custom nav buttons are used in the template — avoid double initialization.
- Footer is implemented as a partial with maintainable CSS rules in `assets/css/custom.css`.

## Adding a Listing
Create a new listing markdown file under `content/nl/te-huur/<slug>/index.md` with front matter similar to existing listings (see `content/nl/te-huur/tweede-appartement.md`). Required fields used in templates:
- `title`, `status` (e.g., `Beschikbaar`), `price`, `images` (array)
- Optional: `surface`, `bedrooms`, `garden`, `balcony`, , `address`, etc.

## Editing & deploying
Edit the files in this repo (locally or on github.com) and open a pull request:
1. Every PR gets a preview at `https://xandria.be/pr-preview/pr-<number>/`; the link is posted as a PR comment (`.github/workflows/preview.yml`).
2. Merging to `main` builds and publishes the live site (`.github/workflows/deploy.yml`). The preview is removed automatically.

Both workflows push the built site to the `gh-pages` branch, which GitHub Pages serves. Never edit that branch by hand.

## Contact Form
- Implemented in `layouts/partials/contact-form.html`, embedded with the `{{< contact-form >}}` shortcode, submitted via `static/js/contact-form.js`.
- Submissions go to [Web3Forms](https://web3forms.com), which emails them. The access key is set in `hugo.toml` under `params.web3formsAccessKey`; it is public by design, and the key determines the receiving address. To change the address, create a new key.
- Spam protection: hidden honeypot field + minimum 3-second fill time.

## Styling
- Keep site-specific styles in `assets/css/custom.css`. If you need to override theme styles, add specific selectors here.

## If Something Breaks
- Check the site builds locally with `hugo server` from ``.
- Check `layouts/partials/carousel-scripts.html` if carousels misbehave — double initialization or missing scripts are common causes.
- The `public/` folder contains generated output — do not manually edit it; let the build pipeline generate it.

## Want changes?
- To change the number of homepage listings, modify the selection limit in `layouts/index.html` (currently set to 3).
- To change the `/te-huur` slug back to `aanbod`, rename the folder and update templates accordingly.

