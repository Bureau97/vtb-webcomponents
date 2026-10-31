# Agent Instructions

## Repository Overview
VTB Webcomponents is a library of web components and tools for building the Visual Tour Builder (VTB) output for TravelSpirit. It handles data loading (VTB API), media display, price calculation, flight schedules, maps, and editable text.

## Key Architecture Facts
- **Core Library**: The main logic resides in `src/` and is exported via `src/index.ts`.
- **Development Environment**: 
  - `src/dev/main.ts` serves as the primary entry point for local development and testing.
  - `dev/` directory contains HTML files for previewing individual components.
  - The dev server (Webpack) serves `dev/` at `http://localhost:8000`.
- **Data Flow**: 
  - Loads a `travelplan.json` file (or `travelplan-dev.json`) to populate the components.
  - Uses a `Vtb` class to manage data, filtering, and calculation logic.
- **Components**: Located in `src/components/` (e.g., `calculator`, `flightschedule`, `map`, `media`, `text`).
- **Models & Types**: Centralized in `src/models.ts` and `src/utils/types.ts` (or `src/utils/interfaces.ts` in some files).

## Developer Commands
- **Install**: `npm i github:Bureau97/vtb-webcomponents`
- **Development**: `npm run webpack:dev` (starts dev server at `http://localhost:8000`)
- **Build**: `npm run build:prod` (runs clean, format, lint, analyze, and build)
- **Lint**: `npm run lint` (runs lit-analyzer and eslint)
- **Test**: `npm test` (runs jest)
- **Documentation**:
  - Serve: `npm run docs:serve` (starts 11ty at `http://localhost:8080`)
  - Build: `npm run docs`
- **Clean**: `npm run clean` (removes `dist/esm` and `dist/cjs`)

## Operational Gotchas & Quirks
- **Node Version**: Requires Node.js >= 20.0.0 (use `.nvmrc` if available).
- **Webpack Entry**: Note that `webpack.config.cjs` has multiple entries: `src/index.ts` and `src/dev/main.ts`.
- **Static Assets**: The `dev` directory is served as static content.
- **Mock Data**: `dev/travelplan.json` is often used for local testing.
- **TypeScript Plugins**: Uses `ts-lit-plugin` for Lit-specific type checking.
- **Environment Variables**: `GOOGLE_MAPS_KEY` is currently hardcoded in `src/dev/main.ts` for development.

## Verification Workflow
1. Start dev server: `npm run webpack:dev`
2. Verify components in `http://localhost:8000`
3. Run linting: `npm run lint`
4. Run tests: `npm test`
