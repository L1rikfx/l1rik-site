# l1rik-site - l1rik.com (static site on GitHub Pages)

**Contents**
- [Pages](#pages)
- [Shared files](#shared-files)
- [How it is deployed](#how-it-is-deployed)
- [Rules](#rules)

## Pages
| File | URL | What |
|---|---|---|
| index.html | / | Sales landing: robots, prices, results link (EN / RU) |
| results.html | /results.html | Backtest results |
| guide.html | /guide.html | Setup guide for buyers |
| cart.html + l1cart.js | /cart.html | Cart and checkout (NOWPayments, crypto only) |
| login.html | /login.html | Sign in (Google or email code) |
| account.html | /account.html | Client cabinet |
| admin.html | /admin.html | Owner admin panel (accounts, robots, strategies, people, settings) |
| terms.html, privacy.html | | Legal pages |
| qarz/ | /qarz/ | Separate personal app (Qarzlarim), not part of L1rik |

## Shared files
site.css (styles), logo.svg, favicon / icons, manifest.webmanifest (installable web app), CNAME (l1rik.com).

## How it is deployed
- Push to `main` = live in 1-2 minutes (GitHub Pages). No build step.
- All data comes from the L1rik server https://app.l1rik.com (Cloudflare worker, source in L1rikfx/back-test miniapp/worker.src.js).
- A site change that needs new server fields goes to a branch first and is merged to `main` only after the matching worker is deployed
  (example 2026-12-08: branch r2 merged after worker v68).

## Rules
- Plans for the site: L1rikfx/back-test robots/L1rik_NEXT.md, INDEX row "Site"; done work: back-test docs/CHANGELOG.md "Site".
- Before delivery the changed page is opened in a browser and checked on screen (rule 2026-12-09).
- No secrets in this repo (it is public).

Publishing: every push to main waits for the approval of the owner (environment github-pages).
