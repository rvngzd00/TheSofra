# Private demo QA · 16 December 2026

**Functional demo passed the recorded checks.** Authentic media and owner approvals remain blocked. See the [release checklist](implementation-status.md). Tests used local servers only. Nobody contacted the venue.

## Build and content

- Node 22.23.2, npm 10.9.8. Dependencies installed successfully with a new lockfile. ESLint 9 issued an end-of-support warning during installation. `npm run lint` passed. `npm test` passed five suites in 98 ms. `npm run build` passed with a Vite 7.3.8 client build in 960 ms followed by prerendering of all 20 locale routes, root and a 404 document.
- Source validation covered 94 unique IDs, all 11 categories, four draft names per item, manifest references, unknown allergen and dietary fields, EUR price shape and both variant families. Rendered menu rows were compared with the supplied JSON in all four languages. The tests do not independently verify historical transcriptions, translations or current business facts.
- Confirmed breakfast prices of €7.95, €14.99 and €29.90 and mixed grill prices of €15.90, €28 and €49 for one, two and four. Checked keyboard and touch, state after a rapid burst of 84 alternating button activations, title and price in the linked dish dialog, guest changes there, and language persistence.
- Menu checks include every category, mantı, manti, Менемен, ISKeNDer, accent-insensitive Latvian, no results, reset, history, refresh and dialog focus. Guest changes use replace navigation. Back from a list-opened detail restores the previous list. A direct detail link closes in place.
- Verified candidate tel and Maps destinations against venue.json without calling, messaging, submitting data or opening external links. Checked local route targets and the expected external href allowlist. Social accounts remain candidates.
- Injected Riga boundary checks include local midnight at start and end, ISO weekdays, Tuesday noon and 16:00, Friday and January. Chromium in America/Los_Angeles also checked five timestamps on the rendered page. Availability appears only within the configured hours. The schedule remains visible outside those hours during the campaign.

## Browser evidence

`npm run preview` served the production build on 127.0.0.1 port 4173. `npm run qa` completed in 17.011 seconds. [Browser record](browser.json) and [edge cases](edge-cases.json) include results from the final run.

| Engine | Routes | Layout checks | Result |
|---|---:|---:|---|
| Playwright Chromium 160.0.8195.19 | 20 | 200 | Passed |
| Playwright WebKit 27.2 | 20 | 40 | Passed |

Chromium used 320×640, 375×844, 390×844, 430×900, 768×1024, 844×390, 1024×768, 1280×720, 1440×900 and 1920×1080. WebKit used 390×844 and 1440×900. No document overflow, runtime errors, unexpected external requests or failed local asset loads were recorded in the normal run. Root, localized direct loads and an unknown Russian route were checked. The optimized server returned 404 for that invalid path. A separate `npm run edge` run deliberately blocked the artwork and confirmed a usable menu. At 320 px it checked navigation, search, dialog tab cycling, Escape, return focus and saved selection across reload in every language.

The [50 Chromium captures](screens/) include all four languages for home, menu and visit at 390, 768 and 1440, plus the six selector states and other views. Inspected full-size examples and comparison sheets across languages, including [Latvian home](screens/lv-home-full.jpg), [Turkish tablet](screens/tr-home-768.jpg), [English grill](screens/mixed-grill-4.jpg), [Russian mobile grill](screens/ru-grill-mobile.jpg), [Russian menu](screens/ru-menu-390.jpg), [story](screens/en-story-390.jpg) and [visit](screens/tr-visit-390.jpg).

Corrections included headline balance in Turkish and English, keeping Latvian italic words together, reducing visible illustration edges, improving the tablet image source, preserving the selected platter during rapid updates, matching language button names to the visible codes, serving correct HTML before hydration, and detecting image failures that occurred before hydration.

## Accessibility and performance

- Axe 4.14.1 ran 42 scans against WCAG A and AA tags through 2.2, including both menu dialogs and desktop and mobile routes. Zero reported violations. Background texture made some contrast checks inconclusive. Calculated flat-color ratios include oxblood on paper 9.50 to 1, muted text on cream 6.30 to 1, body ink on paper 14.60 to 1 and light copper on the fire background 9.05 to 1. These are sample checks.
- Verified skip link, focus and keyboard activation, Escape, mobile drawer selection, reduced-motion state, search and touch controls. An additional Chromium check with 200% root text size at 640×450 found no horizontal overflow on the 20 routes. Mobile action bar hides for text input, modal dialogs and short landscape viewports.
- Vite reported 101.67 KB gzip JS and 5.48 KB gzip CSS. [Three local cold runs](performance.json) used `npm run performance`, Chromium 390×844, DPR 2, cache disabled, 4× CPU slowdown, 150 ms latency, 1.6 Mbps down and 0.75 Mbps up. Navigation and resources before interaction totaled 430,919 bytes including 88,953 bytes for the selected AVIF hero. The 200 KB JS, 250 KB mobile hero and 1 MB initial targets passed in this setup.
- Hero LCP measured 2148, 2148 and 2140 ms. Median 2.148 s. Sum of non-input layout shifts was 0.00062 per run. No long tasks were observed. Recorded event durations for the sample platter taps were 32–64 ms. This is local lab evidence only. Field INP, real-user Core Web Vitals and Lighthouse scores were not measured.
- Checked noindex,nofollow, localized titles and document languages. No live canonical URLs, hreflang, schema or sitemap were published.

## Limits

Playwright Firefox failed to launch with “Could not find profile folder” using default, alternate temporary and persistent profiles. Real Safari, physical phones, screen readers and native speaker reviews were not tested. No automated scan establishes WCAG conformance. The real gallery and lightbox are deferred because approved room, exterior and food photos are missing. Verified the localized gallery explanation instead. No external provider tests were attempted. Public launch remains blocked.
