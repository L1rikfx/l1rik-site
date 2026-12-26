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
| VERSION | /VERSION | Number of the released version |
| qarz/ | /qarz/ | Separate personal app (Qarzlarim v2: debts, wallets, expenses, credits, deposits, brokers), not part of L1rik; data in Telegram CloudStorage, d_ keys = format of v1; test tools/qarz_test.cjs |

## Shared files
site.css (styles), logo.svg, favicon / icons, manifest.webmanifest (installable web app), CNAME (l1rik.com).

## How it is deployed
- Source: L1rikfx/back-test, folder `site/`. This repo (l1rik-site) only receives the finished files: **never upload or edit files here by hand**, the next release stops when it finds such a change.
- Release: L1rikfx/l1rik-deploy -> Actions -> "site deploy" (first `check`, then `live`); GitHub Pages then publishes by itself.
- `VERSION` holds the released version; every release is tagged with it in back-test. Way back: "site deploy" with ref and version = the old tag.
- All data comes from the L1rik server https://app.l1rik.com (Cloudflare worker, source in L1rikfx/back-test miniapp/worker.src.js).
- A site change that needs new server fields is released only after the matching worker is deployed.

## Rules
- Plans for the site: L1rikfx/back-test robots/L1rik_NEXT.md, INDEX row "Site"; done work: back-test docs/CHANGELOG.md "Site".
- Before delivery the changed page is opened in a browser and checked on screen (rule 2026-12-09).
- Everything in `site/` becomes public: no secrets, no private notes.
