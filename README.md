# Delivery Order Price Calculator UI (DOPC)

A React + TypeScript implementation of the Home Assignment pricing calculator.

## Stack
- React 19 + TypeScript
- Vite
- Tailwind CSS + shadcn-style UI components
- Vitest + React Testing Library

## Architecture
The app follows this flow:

`Frontend UI -> API controller -> Core controller -> Service -> Data source (Home Assignment API)`

Key files:
- `src/App.tsx`: UI composition, form handling, theme switcher
- `src/api/deliveryPricingApiController.ts`: input orchestration and error mapping
- `src/core/deliveryPricingCoreController.ts`: business orchestration
- `src/services/venueService.ts`: API payload mapping
- `src/services/homeAssignmentApiDataSource.ts`: external API access
- `src/domain/*`: pure domain types, validation, and calculations

## Features implemented
- Required inputs and actions with exact `data-test-id` attributes:
  - `venueSlug`
  - `cartValue`
  - `userLatitude`
  - `userLongitude`
  - `getLocation`
  - `calculateDeliveryPrice`
- Required output values with `data-raw-value`:
  - Money values in cents
  - Delivery distance in meters
- Straight-line distance calculation (Haversine)
- Delivery fee + surcharge + total price calculations
- Delivery unavailable and API error handling
- Light premium UI with dark mode switch
- Mobile responsive layout

## Local setup
```bash
npm install
npm run dev
```

## Quality checks
```bash
npm run lint
npm run typecheck
npm run test:run
npm run build
```

## Tests
- `src/domain/__tests__/*`: validation and pricing logic
- `src/api/__tests__/*`: API controller behavior
- `src/App.test.tsx`: UI contract checks (`data-test-id`, `data-raw-value`)

## Notes
- Currency is kept in EUR only (as required).
- No authentication, persistence, deployment, or backend service is added.
