# RentalCar

A car-rental web application for the GoIT final test task. It retrieves real vehicle data from the official GoIT Rental Car API, helps users find a suitable vehicle, and sends a booking request.

## Features

- Home page with a hero and a direct link to the catalog.
- Responsive catalog with real vehicle images, prices, locations and mileage.
- Server-side filtering by one brand, one maximum hourly price and independent minimum/maximum mileage.
- **Load More** pagination powered by TanStack Query's `useInfiniteQuery`. The query key contains the applied filters; changing filters starts at page 1 and requests additional pages with the same filters.
- Car detail pages opened in a new browser tab, with rental conditions, specifications, features, and a booking form.
- Booking request via the official API with success and error messages; the optional preferred date is included in the API comment.
- Favorite vehicles stored locally, accessible labels, loading indicators, empty and error states.
- Applied filters are shareable in the catalog URL; direct navigation, browser history and reload preserve their values.
- Requests have a 12-second timeout and runtime response validation. A repeated search shows a refresh indicator.

## Technology

Next.js (App Router), React, TypeScript, TanStack Query, CSS Modules, React Icons, ESLint, Prettier, Vitest and Playwright.

## Install and run

Prerequisites: Node.js 20.9+ and npm.

```bash
git clone https://github.com/slipkoliudmyla/goit-rental-car.git
cd goit-rental-car
npm ci
npm run dev
```

Open http://localhost:3000. No API key is required. The default API is `https://car-rental-api.goit.study`. You can optionally set `NEXT_PUBLIC_API_URL` in `.env.local` (see `.env.example`).

## Routes

| Route              | Purpose                                      |
| ------------------ | -------------------------------------------- |
| `/`                | Home                                         |
| `/catalog`         | Catalog, filtering, loading additional pages |
| `/catalog/[carId]` | Individual car information and booking       |

## API

Official [Swagger documentation](https://car-rental-api.goit.study/api-docs/).

| Method | Endpoint                         | Purpose                                                                                    |
| ------ | -------------------------------- | ------------------------------------------------------------------------------------------ |
| GET    | `/cars`                          | Paginated car list. Query: `page`, `perPage`, `brand`, `price`, `minMileage`, `maxMileage` |
| GET    | `/cars/filters`                  | Available brands and price range                                                           |
| GET    | `/cars/{id}`                     | Car details                                                                                |
| POST   | `/cars/{carId}/booking-requests` | Send booking data: `name`, `email`, optional `comment`                                     |

The API interprets `price` as an upper limit. It also silently ignores `maxMileage=0`, so the form requires a positive maximum while allowing a zero minimum. Photos are chosen by the live API image URL. The 22 unique photos in the current educational dataset have locally optimized WebP derivatives; newly introduced URLs from the official image host use lazy-loaded originals, with an unavailable-photo fallback. The home-page hero is an original generated photograph-style asset.

## Architecture

- `src/app/`: App Router pages, metadata, route loading and error states.
- `src/components/`: reusable UI and interactive client components.
- `src/lib/`: typed API client and pure filtering / form utilities.
- `src/types/`: shared interfaces.
- `tests/`: unit and browser integration tests.

Home, layout, catalog route shell and car detail content are server components; the catalog queries, interactive filters, favorite state and booking form are client components.

## Verification

```bash
npm run lint
npm run typecheck
npm run format:check
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The browser integration checks use real read-only API requests for the catalog and details. The automated booking test intercepts POST to exercise the UI safely. A separate one-off integration smoke test against the educational booking endpoint returned HTTP 201 using synthetic test data and a comment marking it as an educational test.

## Deployment

**Live demo:** [https://goit-rental-car-bay.vercel.app](https://goit-rental-car-bay.vercel.app)

Import this repository into Vercel. Select the Next.js framework preset, leave the default build settings, and deploy. The API URL is already configured by default.

## Student

Liudmyla Slipko — GoIT student, [@slipkoliudmyla](https://github.com/slipkoliudmyla). Educational project prepared with AI assistance.
