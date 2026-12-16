# Private build verification · 16 December 2026

All application checks below ran against the rebuilt project, with production browser tests on [loopback port 4179](http://127.0.0.1:4179/lv/). Reproduction commands are in the [README](../README.md).

| Check | Result |
|---|---|
| npm run build | Passed with Vite 7.3.8. 20 localized pages, root, and localized error documents. Main JS 339.85 kB, 106.03 kB gzip. Styles 28.79 kB, 7.52 kB gzip before inlining. |
| npm run lint | Passed |
| npm test | 7 passed. Menu provenance and price variants, translations and routes, cross-script search, campaign boundaries, visual mappings and disabled campaign. |
| npm run qa | [Browser report](browser.json). Chromium 160.0.8195.19 and WebKit 27.2 each checked 20 pages. 260 layout checks, 66 distinct destinations, zero recorded overflow, runtime or network issues. 42 axe scans, zero reported violations. |
| npm run edge | [10 checks](edge-cases.json) passed including five injected clock cases, 320px navigation, focus cycling, reload and intentional image failure. |
| npm run experience | [8 engine and language combinations](experience.json) passed. Covers each header link, all three hero markers, dish discovery, dessert switch, mobile category select, open dish language change, reload, related item history, gallery wraparound, Escape and focus return. Additional Chromium lightbox axe scan returned zero violations. |
| Image verification | All 39 exports in the [asset ledger](asset-ledger.json) decoded in both engines with matching dimensions. No devices or accounts were contacted via outbound links. |

A test initially called image.decode during an active responsive picture source change. No network request failed. The checker now waits for the browser to select a source after resizing and retries a changed URL only. The full rerun passed. The blocked-image edge case also identified an actual failure before React hydration. The hero now checks the image on mount and the test passed.

## Four-language checks

| Locale | Five direct routes in both engines | Menu | Open dish switch |
|---|---|---|---|
| Latvian | Passed | 94 names and prices | LV → EN |
| English | Passed | 94 names and prices | EN → RU |
| Russian | Passed | 94 names and prices | RU → TR |
| Turkish | Passed | 94 names and prices | TR → LV |

Checked lang attributes, unique localized titles, metadata, default LV, 404 handling, category navigation, query persistence, menus in both navigation modes, all six platter prices and rapid selection changes, equivalent Turkish I forms, Cyrillic and accents. Checked phone and Maps hrefs against configuration without placing calls. Automated coverage establishes application behavior. Native editorial review and owner confirmation remain outstanding.

Chromium widths were 320, 360, 375, 390, 430, 768, 844 landscape, 1024, 1280, 1440 and 1920. WebKit checked 390 and 1440, with further mobile and desktop interactions. See [visual review](visual-qa.md). Real Safari hardware, Firefox and a full assistive technology audit were outside these runs. Automated accessibility findings do not establish WCAG conformance.

## Performance

[Lighthouse 12.8.2 mobile](lighthouse-mobile.json) scored **88 performance** and **100 accessibility** at /lv/ in headless Chrome 159. The standard simulated profile used 412 × 823, DPR 1.75, 150 ms RTT, 1638.4 Kbps and 4× CPU slowdown. CLS was 0.006, total blocking time 30 ms. Simulated LCP was **3.85 seconds**, above the 2.5-second target. Initial Lighthouse results were 76 performance and 5.93 seconds LCP. The hero remained the largest element, with most of the final simulated delay attributed to rendering. The improvements included an approximately 55 kB AVIF mobile source in place of a 207 kB WebP request, priority hints, smaller font subsets, inlined CSS, gzip preview HTML and optimized transparent settings. The smaller crop and accurate line measures also removed a font swap shift from the introduction.

[Three cold browser runs](performance.json) used Playwright Chromium with CDP network throttling, 390 × 844, DPR 2, touch, 150 ms latency, 1.6 Mbps down, 750 Kbps up and 4× CPU slowdown. LCP was **1592, 1572 and 1576 ms**. Median 1576 ms. Initial transfer was 764,794 bytes per run. Each sum of layout shifts without recent input was 0.00492. Measured event durations reached 40 ms on the sampled table interactions. This sample does not establish field INP. The simulated and directly throttled measurements use different models and are reported separately. Repeat on the approved host and physical devices with final media before release.
