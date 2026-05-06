# Decision Context Log

## 2026-05-06

### Decision 1: Use Vite + React + TypeScript for baseline
- Context: Assignment mandates React + TypeScript and values strong DX/testing speed.
- Options considered: Vite, Next.js.
- Chosen: Vite.
- Why: Faster setup, lower complexity, ideal for focused frontend assignment.
- Trade-off: No framework routing/features out of the box (not needed for this assignment).

### Decision 2: Testing stack limited to Vitest + React Testing Library
- Context: User preference and assignment requirement for tests.
- Options considered: Vitest + RTL only, Vitest + RTL + Playwright.
- Chosen: Vitest + RTL only.
- Why: Strong coverage for logic + UI behavior while keeping scope lean.
- Trade-off: No browser-level e2e coverage.

### Decision 3: UI direction
- Context: User requested polished UI and mobile-friendliness with Saasking-like quality.
- Options considered: Basic utility UI, polished design system UI.
- Chosen: Polished shadcn-based UI with light default and dark toggle.
- Why: Improves reviewer perception while maintaining maintainable components.
- Trade-off: Slightly more styling/design effort.

### Decision 4: Establish `@/` import aliases early
- Context: Upcoming layered architecture will have deep imports.
- Options considered: Relative imports, path aliases.
- Chosen: `@/*` alias to `src/*`.
- Why: Cleaner architecture boundaries and easier refactoring.
- Trade-off: Requires Vite + TS config alignment.

### Decision 5: Tailwind v4 plugin integration before component work
- Context: shadcn CLI validation requires Tailwind setup.
- Options considered: Manual CSS only, Tailwind + shadcn.
- Chosen: Tailwind + shadcn.
- Why: Faster path to consistent, modern, accessible UI primitives.
- Trade-off: Additional dependency setup.

### Decision 6: Add explicit `tailwind.config.ts` for tooling compatibility
- Context: shadcn CLI validation failed without a Tailwind config file.
- Options considered: keep pure Tailwind v4 implicit config, add explicit config.
- Chosen: add explicit `tailwind.config.ts`.
- Why: Ensures shadcn CLI and ecosystem tools detect Tailwind reliably.
- Trade-off: Slightly redundant config with Tailwind v4.

### Decision 7: Use Tailwind v3 for shadcn CLI compatibility
- Context: shadcn CLI repeatedly failed Tailwind validation under Tailwind v4-style setup.
- Options considered: continue debugging v4 validation, switch to standard v3 setup.
- Chosen: Tailwind v3 + PostCSS setup.
- Why: Stable and widely-supported path for shadcn with minimal risk.
- Trade-off: Slightly older Tailwind syntax compared to v4.

### Decision 8: Add path alias configuration to root `tsconfig.json`
- Context: shadcn resolved alias from root TS config and created files in a literal `@/` directory.
- Options considered: keep config only in `tsconfig.app.json`, add alias to root config too.
- Chosen: add alias to root `tsconfig.json` and relocate generated files.
- Why: Prevents toolchain alias mismatches.
- Trade-off: Duplicate alias declaration across TS config files.

### Decision 9: Manual creation of remaining shadcn components
- Context: `shadcn add` failed repeatedly due CLI runtime dependency resolution issues.
- Options considered: keep retrying CLI, manually add components from canonical patterns.
- Chosen: manual component creation.
- Why: Unblocks delivery while preserving shadcn architecture and styling patterns.
- Trade-off: Slightly more manual file authoring.

### Decision 10: Keep frontend-only architecture but enforce controller/service boundaries
- Context: Assignment does not require a backend, but code quality and structure are key evaluation criteria.
- Options considered: single-component logic, layered architecture.
- Chosen: frontend `API controller -> core controller -> service -> data source` flow.
- Why: Demonstrates maintainable architecture while respecting assignment scope.
- Trade-off: More files and orchestration overhead.

### Decision 11: Light premium default theme with optional dark mode toggle
- Context: User requested polished light UI and theme switching.
- Options considered: dark-first, light-first with switch.
- Chosen: light-first with switch.
- Why: Better recruiter readability while still showcasing theming capability.
- Trade-off: Additional theme-state wiring and UI testing.

### Decision 12: Mobile-first layout and touch-friendly controls
- Context: User explicitly requested mobile friendliness.
- Options considered: desktop-first with fallback, mobile-first responsive structure.
- Chosen: mobile-first responsive grid and control sizing.
- Why: Improves usability and reviewer impression on smaller screens.
- Trade-off: Slightly more CSS composition effort.

### Decision 13: Isolate test coverage around domain logic and UI contract markers
- Context: Assignment emphasizes tests and testability attributes.
- Options considered: smoke tests only, layered tests.
- Chosen: domain+API unit tests plus UI test for `data-test-id` and `data-raw-value` behavior.
- Why: Verifies both business correctness and assignment-specific test contracts.
- Trade-off: More up-front test setup.

### Decision 14: Remove shadcn v4 CSS imports incompatible with Tailwind v3 pipeline
- Context: Build produced many non-fatal warnings from unsupported at-rules in imported shadcn CSS.
- Options considered: keep warnings, align CSS to current pipeline.
- Chosen: remove incompatible imports and keep local theme tokens/utilities.
- Why: Cleaner production build output and lower maintenance noise.
- Trade-off: We forgo some optional prepackaged style utilities not needed in this project.

### Decision 15: Reject empty coordinate fields explicitly
- Context: Empty latitude/longitude strings were parsed as numeric zero by JavaScript coercion.
- Options considered: rely on range checks only, add explicit empty checks.
- Chosen: explicit required-field checks before numeric parsing.
- Why: Prevents silent `(0,0)` fallbacks and improves input correctness.
- Trade-off: Slightly more validation branching.

### Decision 16: Clear prior result when a new calculation fails
- Context: UI could display stale totals alongside a fresh error response.
- Options considered: retain previous result with warning, clear result on failure.
- Chosen: clear stale result on failure.
- Why: Avoids contradictory UI state and reduces user confusion.
- Trade-off: User loses previous output after an error.

### Decision 17: Force polling-based file watching for stable HMR
- Context: User reported hot reload not triggering reliably.
- Options considered: keep default Vite watcher, enforce polling watcher with explicit HMR host.
- Chosen: explicit `server.watch.usePolling` and `server.hmr.host` in Vite config.
- Why: Polling is more robust across environments where filesystem events are inconsistent.
- Trade-off: Slightly higher CPU usage in development.

### Decision 18: Compact desktop viewport layout for single-screen fit
- Context: User reported form appeared too wide and oversized, requiring scrolling.
- Options considered: only reduce card width, or reduce width + typography + spacing + control density.
- Chosen: compact desktop composition with constrained form column, smaller hero text, tighter paddings/gaps, and shorter inputs.
- Why: Maximizes chance that entire form is visible without vertical scrolling on typical laptop screens.
- Trade-off: Slightly less visual breathing room on large monitors.

### Decision 19: Route assignment API through local Vite proxy to bypass browser CORS blocking
- Context: Direct browser calls to `consumer-api.development.dev.woltapi.com` returned `403` and CORS errors for localhost origin.
- Options considered: keep direct fetch, add local proxy route.
- Chosen: use relative `/home-assignment-api/...` URL in frontend data source and proxy it via Vite `server.proxy`/`preview.proxy`.
- Why: Preserves frontend-only architecture while making browser requests same-origin in local/preview environments.
- Trade-off: Requires running through Vite server (dev/preview) for API access.

### Decision 20: Use proportional 2:1 desktop panel widths
- Context: User requested `Order Inputs : Price Breakdown` width ratio of 2:1.
- Options considered: fixed pixel widths, proportional grid fractions.
- Chosen: `md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]`.
- Why: Preserves requested ratio across desktop sizes while keeping responsive behavior.
- Trade-off: No strict pixel guarantee; ratio scales with viewport.

### Decision 21: Switch CSS theme tokens to HSL-compatible values
- Context: Tailwind color utilities were configured as `hsl(var(--token))`, while tokens were defined with `oklch(...)`, causing invalid computed colors in key components.
- Options considered: update Tailwind config to `oklch()`, or keep `hsl()` mapping and rewrite token values.
- Chosen: rewrite theme tokens to HSL-compatible numeric values.
- Why: Immediate compatibility with existing Tailwind config and consistent rendering.
- Trade-off: Less direct use of OKLCH in base tokens.

### Decision 22: Add branded page framing and stronger CTA emphasis
- Context: UI looked monochrome and under-filled at page edges; primary action did not visually read as a button.
- Options considered: minimal color accent only, or full visual framing with top/bottom bars and CTA elevation.
- Chosen: introduce primary/secondary palette usage across background accents, add top/bottom gradient bars, and strengthen primary CTA button styling.
- Why: Improves hierarchy, visual polish, and action clarity while keeping assignment scope intact.
- Trade-off: Slightly more opinionated visual treatment.

### Decision 23: Shift brand palette to saturated blue/cyan
- Context: User requested stronger primary/secondary color direction; previous palette was still too monochrome.
- Options considered: subtle tinting, saturated accent system.
- Chosen: richer blue primary + cyan secondary tokens with matching dark-theme counterparts.
- Why: Improves visual identity and CTA clarity while keeping readability.
- Trade-off: Slightly bolder appearance than neutral enterprise themes.

### Decision 24: Deploy assignment app as a new Netlify project
- Context: User requested hosting after UI refinements.
- Options considered: reuse existing site, create dedicated new site.
- Chosen: create new site `saasking-dopc` and deploy current build.
- Why: Clean project separation for recruiter sharing and easier rollback/history.
- Trade-off: Additional Netlify project to manage.

### Decision 25: Add retry with backoff for upstream 5xx errors
- Context: Production users encountered intermittent `503` from Home Assignment API.
- Options considered: no retry, single retry, bounded retry with backoff.
- Chosen: up to 3 attempts for 5xx responses with incremental short backoff.
- Why: Improves resilience against transient upstream instability while keeping request latency bounded.
- Trade-off: Slightly longer wait before surfacing persistent failure.

### Decision 26: Add managed document head metadata with React Helmet
- Context: User requested proper title/favicon/logo and deployment-ready metadata behavior.
- Options considered: static `index.html` only, runtime metadata management.
- Chosen: `react-helmet-async` + fallback metadata in `index.html`.
- Why: Allows precise per-page control while preserving robust defaults for initial load and crawlers.
- Trade-off: One additional runtime dependency.

### Decision 27: Introduce branded logo asset and favicon
- Context: Existing default iconing lacked project identity.
- Options considered: keep generic favicon, add custom logo mark.
- Chosen: custom blue/cyan SVG logo reused for favicon and social metadata image.
- Why: Consistent brand identity across tab icon, app header, and preview cards.
- Trade-off: SVG social preview support can vary by platform.

### Decision 28: Add explicit location reset control
- Context: After using live geolocation outside service area, users had no quick way to return to demo coordinates.
- Options considered: rely on manual input edits, reload page, or provide reset action.
- Chosen: add a `Reset location` button beside location actions.
- Why: Improves usability and avoids unnecessary full-page reloads.
- Trade-off: One additional control in the form action row.

### Decision 29: Contextual reset location action only for delivery-unavailable error
- Context: User wanted `Reset location` directly under the calculation issue warning, only when the issue is out-of-radius delivery.
- Options considered: keep reset button always visible in form actions, show reset conditionally near error context.
- Chosen: remove reset from base action row and show it under the alert only when `error.kind === delivery_unavailable`.
- Why: Keeps UI focused and provides recovery action exactly where users need it.
- Trade-off: Reset action is hidden during other error states.
