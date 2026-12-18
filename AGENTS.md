# pacanele-map

React 19, TypeScript, Vite, React Router and Redux Toolkit Query. This repository renders the Romanian county and UAT maps. The sibling API lives in `../pacanele-be`.

## Collaboration

- Explain decisions and trade-offs in Romanian. Use English identifiers. This is a learning project. For a review or a "how would I" question, explain with examples. For an implementation request, make and verify the change.
- Inspect the working tree first. Preserve unrelated edits. For a feature spanning both repositories, agree on the HTTP contract, failure cases and acceptance criteria before implementation. Check the sibling repository when available and flag assumptions when it is unavailable.
- Keep tasks focused. Delegate only when explicitly requested. Give parallel contributors separate ownership of files. Report changed behavior, checks run, existing failures and unverified cases separately.
- Never print or commit secrets, passwords, confirmation codes, tokens, private keys or database dumps. Use synthetic credentials in tests. Update these instructions when the workflow changes.

## Run and verify

- Run npm commands from this root. Use `npm ci` for a fresh checkout. `npm run dev` uses Vite mode dev and .env.dev. Use VITE_API_URL=http://localhost:3000 with the local backend. The API currently allows http://localhost:5173.
- Treat all VITE_* values as public. Keep Cognito client secrets on the backend. Check Git ignore rules before adding environment files, especially .env.prod.
- `npm run prod` starts Vite in mode prod. `npm run build` runs TypeScript project builds followed by the Vite production build. These modes can read different environment files.
- Run `npm run lint` and `npm run build` for integration changes. For focused checks use `npx eslint <changed-files>` and `npx tsc --noEmit -p tsconfig.app.json`. There is no npm test script. Compare failures with the baseline. Do not exclude files to force a pass.

## Data flow and UI

- Start at src/main.tsx and src/app/App.tsx. Homepage handles / and /:countySlug. AboutCampaign uses /despre-campanie. Keep UI copy in Romanian with diacritics.
- Use src/app/apiSlice.ts for server data and src/app/types.ts for contracts. GET /counties returns an array. Distinguish CountyDTO from the transformed County with countyScore. The query result generic describes the transformed data. Verify nullable fields against actual responses.
- Resolve the open county from the URL and RTK Query data in Homepage. Pass that same county to CountyMap and MapHeader. Fetch GET /uats?countyId=<numeric id> only after resolving it. Use currentData to avoid showing the previous county during navigation.
- MapContext holds transient hover and selection. Keep the four views in components/MapHeader/resolveMapHeaderState.ts. On the national map, hover takes priority over selection. On county routes consider only UATs belonging to that county, with the same priority. Keep PageHeader presentational and independent of map queries.
- Use components/Map for SVG rendering. Use County and UatDTO from src/app/types.ts for map interactions.
- Keep zero distinct from unknown data. Guard score calculations against zero denominators. Verify the 15,000 boundary and the population filters used for both numerator and denominator with the API. A status count and a weighted score have different meanings.
- Admin login is /admin/login and editing is /admin-panel. Recovery pages are /admin/forgot-password and /admin/reset-password. Session code lives in src/auth. UI guards cannot enforce server permissions.

## Manual acceptance checks

For map changes, exercise desktop and mobile layouts, direct links, refresh, Back/Forward, invalid slugs, hover then selection, switching counties with a selected UAT, empty results, loading, error and retry. Confirm that header content, links and SVG match. Check /despre-campanie independently.


## Future work

- Add an automated quality baseline with lint, type checks and tests when requested.

- See ../pacanele-be/docs/admin-auth.md for session and password recovery configuration.
