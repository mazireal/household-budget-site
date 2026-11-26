# HearthLedger — Household Budget

![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)
![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/mazireal/household-budget-site/rank.svg)
![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/mazireal/household-budget-site/reward.svg)

Entry for the make.fun bounty [Make the best household budget site](https://make.fun/c/best-household-budget-site-20261126-1457).

HearthLedger keeps a household's money in one calm place: what came in,
what went out, what is still to pay, and what the family is saving toward.
It opens on a real month of figures — two salaries, weekly shops, bills,
school costs and goal transfers — and every number on screen is computed
from those entries.

## Pages

- **Overview** — money in, money out, left to allocate and saving rate;
  a category donut, a six-month income-vs-spending trend, budget progress,
  bills still to pay, live alerts and the latest activity.
- **Budget** — editable per-category budgets with progress bars, a
  needs / wants / savings split against the 50-30-20 guide, and a
  month-end forecast that blends unpaid bills with the daily pace.
- **Bills & Goals** — recurring bills with due status and mark-paid
  toggles, plus savings goals with progress, months-to-target estimates
  and add-contribution controls.
- **Transactions** — search, category and direction filters, delete, and
  an add-transaction form; totals update everywhere at once.
- **Insights** — six-month trend, weekly spending rhythm, category
  changes versus last month, biggest payments and concrete next steps.

Everything runs from static files under `app/` with no build step and no
network requests. Entries persist in the browser's local storage, and a
demo reset restores the seeded month. Preview with `node serve.ts`, then
open http://localhost:8080. Hand in with
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

## Structure

- `app/data.js` — the seeded household: categories, budgets, transactions, bills, goals.
- `app/store.js` — state, local persistence and every money calculation.
- `app/charts.js` — hand-rolled SVG donut, trend and weekly charts.
- `app/views.js` — one render function per page.
- `app/main.js` — hash routing, month picker and control wiring.
- `main.ts` — copies `app/` and `screenshots/` out and writes the dossier.

## License

MIT — see LICENSE.
