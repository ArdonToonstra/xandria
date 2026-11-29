# CLAUDE.md

@README.md

The README above is the reference for structure, front matter fields, deploys and the contact form. The rules below are what to follow when changing things.

## Ground rules
- Plain Node, no framework. All HTML is in `templates.js`, page routing in `build.js`, styling in `static/css/custom.css`. Don't add a framework, bundler, CSS preprocessor or CMS (the old Hugo setup and the Decap CMS were removed on purpose). Add an npm dependency only if a few lines of code can't do the job.
- Site content is Dutch (nl-BE). Write user-facing text in Dutch; code and comments in English.
- Never edit `public/` (build output, gitignored) or the `gh-pages` branch (written by CI).
- Use root-relative links (`/images/...`, `/contact/`). `build.js` prefixes them with `BASE` for PR previews; absolute `https://xandria.be/...` links or relative links break previews.

## Images
- Listing photos go in `static/images/` named `<listing-slug>-<n>.jpg`, numbered in the order they appear in the listing's `images:` list (e.g. `damhertenlaan-7-appartement-3.jpg`). Lowercase, `.jpg` not `.jpeg`.
- Images are stored with Git LFS (`.gitattributes`). Git LFS must be installed before adding images. An image committed without LFS shows up as permanently "modified" and blocks pulls.
- When removing or replacing a photo, delete the old file too, and check nothing else references it: `grep -rn '<name>' content templates.js static`.

## Verifying a change
- `node build.js` must finish with `Built N pages into public/`; it throws on broken front matter.
- For layout or CSS changes, run `npm run serve` and look at the affected page on http://localhost:3000, including at phone width.
- After renaming or adding images, check every reference resolves:
  `for p in $(grep -rhoE '/images/[^ "]+' content); do [ -f "static$p" ] || echo "MISSING $p"; done`

## Git
- Every push to `main` deploys the live site. Layout and code changes go through a PR first, so the preview at `https://xandria.be/pr-preview/pr-<number>/` can be checked.
