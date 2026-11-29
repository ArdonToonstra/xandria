# Xandria — Static Site

Website of Xandria (rental listings and services), Dutch only. Markdown content + one small Node build script, no framework.

- Hosting: GitHub Pages, custom domain `xandria.be` (`static/CNAME`)
- Build: `node build.js` writes the site to `public/` (generated, never edit, not in Git)

## Where things are
| What | Where |
|------|-------|
| Listings (te huur) | `content/te-huur/<slug>.md`, page at `/te-huur/<slug>/` |
| Contact, Over ons, Panden gezocht | `content/contact.md`, `content/over-ons.md`, `content/panden.md` |
| All HTML (header, footer, homepage, page layouts, icons) | `templates.js` |
| Build logic (which file becomes which page) | `build.js` |
| Styling | `static/css/custom.css` |
| Images, JS, favicon, CNAME | `static/` (copied as-is) |

## Adding or changing a listing
Copy an existing file in `content/te-huur/` and change the front matter:
- `title`, `status` (`Beschikbaar`, `Binnenkort beschikbaar` or `Verhuurd`), `images` (list of `/images/...`)
- Optional: `price`, `vaste_kosten`, `beschikbaar_vanaf` (date), `property_type` (`Appartement`, `Huis`, `Kantoor`, `Garage`), `surface`, `bedrooms`, `gemeente`, `address` (shows a map), `garden`, `balcony`, and the "Kenmerken": `epc`, `staat`, `beglazing`, `verwarming`, `water`, `mobiscore`, `keuken`, `badkamer`, `parkeerplaats`, `lift`, `verdieping`, `huisdieren`
- `aliases`: old URLs that should redirect to this listing
- `draft: true` leaves it out of the site

Rented (`Verhuurd`) listings show on the overview without price, link or carousel. The homepage shows 3 random listings, available ones first.

## Editing & deploying
Edit the files in this repo (on github.com, with an AI assistant, or locally) and open a pull request:
1. Every PR gets a preview at `https://xandria.be/pr-preview/pr-<number>/`; the link is posted as a PR comment (`.github/workflows/preview.yml`).
2. Merging to `main` builds and publishes the live site (`.github/workflows/deploy.yml`). The preview is removed automatically.

Both workflows push the built site to the `gh-pages` branch, which GitHub Pages serves. Never edit that branch by hand.

## Run locally (optional)
Needs Node 22+.
```sh
npm install
npm run serve     # builds and serves public/ on http://localhost:3000
```

## Contact form
- HTML in `templates.js` (`contactForm`), placed where `content/contact.md` says `<!-- contact-form -->`; submitted via `static/js/contact-form.js`.
- Submissions go to [Web3Forms](https://web3forms.com), which emails them. The access key is `web3formsAccessKey` at the top of `templates.js`; it is public by design, and the key determines the receiving address. To change the address, create a new key.
- Spam protection: hidden honeypot field + minimum 3-second fill time.

## If something breaks
- Run `node build.js`; it stops with an error on a broken front matter block.
- Carousels and the photo lightbox live in `static/js/carousel.js` (Flickity).
