# Off Script Freedom Calculator

Off Script Freedom Calculator is a static financial independence calculator built with plain HTML, CSS, and JavaScript.

It is designed to be dropped directly into a public GitHub repo and published with GitHub Pages without a build step, framework, or package manager.

## What It Does

- Walks users through lifestyle, finances, location, and results in a 4-step flow
- Estimates a financial independence target using a 4% rule model
- Adjusts spending assumptions by selected destination
- Accounts for monthly passive income in the final target
- Works as a static site with no dependencies beyond Google Fonts

## Stack

- `index.html`: document shell and metadata
- `styles.css`: layout, motion, responsive styling, and visual system
- `script.js`: calculator state, rendering, transitions, and calculations
- `favicon.svg`: lightweight site icon for browser tabs and Pages deploys

## Customize

Update the `CONFIG` object in `script.js` before publishing:

- `auditBookingUrl`: your real booking link
- `newsletterAction`: your newsletter form endpoint
- `newsletterMethod`: form method if your provider needs something other than `POST`

If you leave `newsletterAction` empty, the site shows a helpful placeholder instead of a broken form.

## Local Preview

Because this is a static site, you can open `index.html` directly in a browser.

If you prefer a local server:

```bash
cd /Users/hoff/dev/off-script
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Publish To GitHub Pages

1. Create a public GitHub repo.
2. Push this folder to the repo root.
3. Open the repo on GitHub.
4. Go to `Settings` -> `Pages`.
5. Set `Source` to `Deploy from a branch`.
6. Select `main` and `/ (root)`.
7. Save and wait for the Pages deploy to finish.

Your Pages URL will follow this format:

```text
https://<github-username>.github.io/<repo-name>/
```

## Notes

- The original React-style draft has been converted to vanilla JS for GitHub Pages compatibility.
- `passiveIncome` now affects the result instead of being collected and ignored.
- `.nojekyll` is included so GitHub Pages treats this as a plain static site.
