# Kharcha Wahi

A phone expense tracker for the family. It works offline, and each person's data stays on their own phone.

Plain HTML, CSS and JavaScript. There is no build step.

| File | What it does |
|---|---|
| `index.html` | The whole screen: layout, styles and logic |
| `store.js` | Saves entries on the phone (IndexedDB) |
| `report.js` | Draws the one-page PDF report |
| `sw.js` | Lets the app open without internet |
| `manifest.webmanifest`, `icons/` | Name and icon on the Home Screen |

## Put it online with GitHub Pages

1. Create a **public** repository, for example `kharcha-wahi`. Free GitHub accounts can use Pages only on public repositories.
2. Upload everything in this folder to the top level of the repository.
3. Open **Settings > Pages**. Under **Source** choose **Deploy from a branch**, then `main` and `/ (root)`, and save.
4. After a minute or two the app is at `https://YOUR-NAME.github.io/kharcha-wahi/`.

The repository holds only code. Never upload a backup file, because it contains someone's spending.

Keep the same address. Entries are tied to it, so moving to a new address starts empty until a backup is restored.

## Add it to a phone

- **iPhone:** open the link in Safari, tap Share, then **Add to Home Screen**. Do this before adding entries, because the Home Screen app keeps its own data, separate from Safari.
- **Android:** open the link in Chrome, then use **Install app** on the page or in the menu.

## Change it

Edit the files, then raise `VERSION` in `sw.js` (for example `v4` to `v5`, and the same number in the feedback link in `index.html`). Phones get the new version in the background and show it the next time the app is opened. Entries are kept.

To try it on a computer: `npx serve .`
