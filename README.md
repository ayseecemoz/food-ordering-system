Scenario: S3 — Food Ordering

# Lezzet Durağı

A food-delivery kitchen app built with **TypeScript, Ionic 9 and Angular** using object-oriented design and a four-layer architecture. A restaurant can browse its menu, track kitchen stock, take delivery orders that reserve ingredients, and cook prepared ingredients (dough, sauce) in batches. All data is saved in the browser and survives a page refresh.

> **Demo video (max. 6 min):** https://youtu.be/REPLACE_WITH_DEMO_VIDEO_ID
> The same link is shown on the app's Dashboard (`src/environments/demo.ts`).

## Features

| Feature | What it does | Where |
| --- | --- | --- |
| **F1 Menu** | List, search (name / code / category), category filter, detail with price and ingredients | `/menu` |
| **F2 Kitchen Stock** | Stock list with low-stock flag, receive goods, record usage, count adjustment, full signed history | `/stock` |
| **F3 Delivery Orders** | Cart, campaign choice, live price and stock check, stock reservation, order statuses, cancel | `/orders` |
| **F4 Prep Batches** | Plan and complete batches that turn raw ingredients into a prepared ingredient | `/prep` |
| **F5 Seed, Persistence, Dashboard** | Starting data, browser-storage persistence, dashboard with totals, reset button | `/dashboard` |

### Order rules

- Order statuses: `Cart → Placed → Preparing → OnTheWay → Delivered`, and `Cancelled` (only from `Cart` or `Placed`).
- Placing an order **reserves** every ingredient, all or nothing. If one ingredient is short, nothing is reserved.
- Starting to cook (`Placed → Preparing`) **consumes** the reservation and writes a `Usage` record in the stock history.
- Cancelling a placed order **releases** the reservation.
- Campaigns: *No campaign*, *Member discount (5%)*, *10% off orders of ₺400+*.
- A combo costs 85% of its items; beverage size S / M / L scales price (×0.75 / ×1 / ×1.25) and recipe.

## Architecture

```
src/
  domain/          business rules, no framework code
  application/     use cases, repository interfaces, AppServices
  infrastructure/  in-memory and browser-storage repositories, seed data
  app/             Ionic + Angular pages (presentation)
```

Dependencies only point inwards: presentation → application → domain, and infrastructure implements application interfaces. The package diagram is in `docs/uml/package-diagram.svg`.

## Object-oriented requirements

| Requirement | Implementation |
| --- | --- |
| Encapsulation | Private/readonly fields everywhere; state changes only through methods (`KitchenStock.reserve`, `Order.place`, …). `Money` and `Quantity` are immutable. Getters return copies (`Order.getLines`, `KitchenStock.getHistory`). |
| Inheritance | Abstract `MenuItem` → `Dish`, `Beverage`, `ComboMenu`. Abstract `TrackedDocument<TStatus>` → `Order`, `PrepBatch`. Abstract `DomainError` → 5 concrete errors. |
| Polymorphism | `CampaignPolicy` with `NoCampaign`, `MemberCampaign`, `PercentOffAboveThreshold`; `Order` never knows which one it uses. `MenuItem.price()` / `ingredientsNeeded()` are overridden per subclass. |
| Interfaces | `CampaignPolicy`, `Clock`, `Repository<T, Id>` (+ four specific repositories), `KeyValueStorage`, `EntityMapper`. |
| Repository | Generic `Repository<T, Id>` with `InMemoryRepository` (tests) and `BrowserStorageRepository` (app). |
| Composition | `Order` ◆ `OrderLine`; `KitchenStock` ◆ `StockRecord` history; `Dish`/`Beverage`/`PrepRecipe` ◆ `Recipe`. |
| Domain errors | `DomainError` → `ValidationError`, `UnitMismatchError`, `InsufficientStockError`, `InvalidStatusTransitionError`, `EntityNotFoundError`. |
| Clock | `Clock` interface; `SystemClock` in the app, `FakeClock` in tests. No domain class calls `new Date()` itself. |

TypeScript **strict mode** is on (plus `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, …).

## Getting started

Requirements: Node.js 20+ and npm.

```bash
npm install
npm start          # or: npx ionic serve   (opens http://localhost:4200 / 8100)
```

Other commands:

```bash
npm test           # 134 unit tests + 7 component tests, no browser needed
npm run test:watch # unit tests in watch mode
npm run build      # production build into www/
npm run lint       # eslint, type check of tests and e2e, prettier
npm run test:e2e   # 6 end-to-end tests in Chrome (starts the app itself)
```

`npm test` runs in Node/jsdom with an in-memory repository and a fake clock; it never opens a browser. The e2e tests do need Chrome. If Playwright's own browser is not installed, run `npx playwright install chromium` or set `CHROME_PATH` to an installed Chrome.

## Tests

- `tests/domain` — value objects, menu hierarchy, campaigns, order lifecycle, stock rules, domain errors, clock.
- `tests/application` — every use case on in-memory repositories with `FakeClock` (ordering, reservation, cancellation, stock movements, prep batches, dashboard).
- `tests/infrastructure` — in-memory repositories, browser-storage repository (round trip of every menu item kind, orders with history, reload simulation, corrupted data).
- `src/app/**/*.spec.ts` — page components rendered in jsdom.
- `e2e/` — full flows in a real browser, including "data survives a reload".

## UML and report

- Class diagram: `docs/uml/class-diagram-final.svg` (source `.mmd`)
- Sequence diagram (place an order): `docs/uml/sequence-place-order.svg`
- Package diagram (four layers): `docs/uml/package-diagram.svg`
- Report: `docs/REPORT.pdf`
- Earlier milestone diagram: `docs/uml/class-diagram-v1.svg`

![Class diagram](docs/uml/class-diagram-final.svg)

## Screenshots

| Menu | Menu detail | New order |
| --- | --- | --- |
| ![Menu](docs/screenshots/01-menu.png) | ![Detail](docs/screenshots/02-menu-detail.png) | ![New order](docs/screenshots/03-new-order.png) |

| Orders | Stock | Stock history |
| --- | --- | --- |
| ![Orders](docs/screenshots/04-orders.png) | ![Stock](docs/screenshots/05-stock.png) | ![History](docs/screenshots/06-stock-history.png) |

| Prep batches | Dashboard |
| --- | --- |
| ![Prep](docs/screenshots/07-prep.png) | ![Dashboard](docs/screenshots/08-dashboard.png) |

## Bonus features

- Live price quote **and** per-ingredient stock check while building the cart; the order button is disabled when stock is short.
- All-or-nothing reservation: a failed order never leaves a half reservation.
- Prepared ingredients feed orders: when dough runs out, a pizza cannot be ordered until a prep batch is completed.
- Menu search with category filter; signed stock history (`+1000`, `-200`) with running balance.
- Versioned storage keys and tolerance of corrupted saved data.
- "Reset demo data" button on the Dashboard.
- Playwright end-to-end tests on top of the required unit tests.

## Milestones

M1 and M2 keep their own tags. This final version is released as **`v1.0`**.

## Project structure

```
docs/            uml/, screenshots/, REPORT.pdf
e2e/             Playwright tests
src/domain/      menu, order, stock, prep, policies, value-objects, errors, Clock
src/application/ use-cases, repositories, services, campaigns, AppServices
src/infrastructure/ repositories, storage, seed
src/app/         dashboard, menu, orders, stock, prep pages, di, shared
tests/           domain, application, infrastructure, support (FakeClock)
```
