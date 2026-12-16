# The Sofra · A place at the table

Private React and Vite demonstration for Tērbatas iela 20 in Riga. The restaurant has yet to approve the content, images and use of its name. Keep the demo private. Robots directives alone cannot restrict access.

## Local preview

Use Node 22 and npm. The workspace already has dependencies installed.

```sh
npm ci
npm run build
npm run preview -- --port 4179 --strictPort
```

Open [the Latvian homepage](http://127.0.0.1:4179/lv/). If the preview is already running, open the URL directly. For development run `npm run dev` and use the loopback address Vite prints.

Try the [English grill for four](http://127.0.0.1:4179/en/?dish=mixed-grill&guests=4#sofra), [Russian menu](http://127.0.0.1:4179/ru/menu?q=manti) and [Turkish gallery](http://127.0.0.1:4179/tr/atmosphere). The telephone and maps links lead to external apps. The demo collects no data and has no ordering or booking backend.

## Verification

With preview running in another terminal, run the following.

```sh
export QA_URL=http://127.0.0.1:4179
npx playwright install chromium webkit
npm run lint
npm test
npm run qa
npm run edge
npm run experience
npm run performance
node scripts/review.js final
```

The browser scripts write into reports. See [QA results](reports/qa-results.md), [visual review](reports/visual-qa.md), [implementation](reports/implementation-status.md) and [asset audit](reports/asset-audit.md). Historical evidence and retired assets are archived in reports/baseline outside the production build.

## Content

Keep The_Sofra_Codex_Pack in place. The data adapter in src/data/content.js consumes the source venue, copy and menu JSON. Update all four columns in src/data/translations.js together. Image references and dish associations are centralized in src/data/visuals.js. The campaign in venue.json uses ISO weekdays and Riga time. Set its enabled field to false to suppress it, and update the localized heading if replacing it. Existing content and all original price variants require approval before use in public.
