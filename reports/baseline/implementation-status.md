# The Sofra · implementation ledger

- Intake, 16 December 2026. Project contained only the nested source pack. No Git metadata, app, lockfile, logo or local photos. The attached brief matches CODEX_MASTER_PROMPT.md. Source pack retained unchanged.
- Inspected all listed documents, venue, copy, menu and media manifest before scaffolding. Public directory, social and review references provide no reuse grant. No matching reusable Riga press kit or Wikimedia photos identified. No third-party photos imported.
- Direction is a warmly illustrated Turkish table, plain typographic name and a woven divider. Illustrations are mood studies, never portion guides. Real photography remains a release dependency.

## Private functional demo · built

The React and Vite project is in the workspace root. Run `npm install` and `npm run dev` for development or `npm run build` and `npm run preview` for the private optimized preview. See [README](../README.md) for all commands and [QA results](qa-results.md) for evidence.

| Locale | Home | Menu | Story | Atmosphere | Visit |
|---|---|---|---|---|---|
| Latvian | /lv/ | /lv/menu | /lv/story | /lv/atmosphere | /lv/visit |
| English | /en/ | /en/menu | /en/story | /en/atmosphere | /en/visit |
| Russian | /ru/ | /ru/menu | /ru/story | /ru/atmosphere | /ru/visit |
| Turkish | /tr/ | /tr/menu | /tr/story | /tr/atmosphere | /tr/visit |

- Root opens Latvian. Each route has localized prerendered HTML, metadata and language. Header and footer preserve locale context, filters and URL selections. An invalid locale defaults to a Latvian error page. Private production preview returns HTTP 404 for unknown extensionless routes.
- Home follows the welcome, shared table, live fire, menu, December lunch, tea and visit sequence. Two families and three guest counts use source variants throughout. The category illustration changes only with the family. No fabricated portion sizes or parallax from unverified image layers.
- All 94 historical entries, 11 categories and four-language search use the pack through a single adapter. Details retain Turkish names and source prices. Ingredient and allergen questions go to staff. No dietary classification inferred. Menu, story and address pages link to each other.
- Campaign uses a Riga date window and hour check. The active indication is separate from the schedule. The date block is hidden outside December 2026. No cost or dishes were assumed.
- Contact uses the candidate phone, hours and map URL from venue.json. Social links are labeled unverified. No reservation form, checkout, delivery links, tracking, cookies for analytics or external runtime dependencies. No identity data requested.
- Five original, labeled food illustrations were generated with the built-in Imagegen tool and saved under [public/art](../public/art). [Prompts](art-prompts.json) and [asset ledger](asset-ledger.json) identify the files and references. No photos, screenshots or third-party restaurant artwork were downloaded for the site. The breakfast reference URL returned HTTP 200 on a metadata-only request. Access did not establish reuse rights.

## Pitch-ready visual gate · BLOCKED

Request written permission to use the name, logo, originals, photographer rights and consent for identifiable people. Obtain the actual shared-table hero, matched breakfast and grill shots for one, two and four people, frontage, dining room and owner logo. Obtain the additional fire, pide, dessert, tea, lunch and room-detail shots listed in the [manifest](../The_Sofra_Codex_Pack/assets/manifest.json). Record attribution, dimensions, focal points, alt and permitted uses for each. The atmosphere page explicitly explains the missing photos. Add a grouped, keyboard-accessible gallery and verify lightbox controls, Escape, focus restoration, crop and consent once real assets arrive. Repeat visual review on all breakpoints.

## Public launch · BLOCKED

1. Obtain owner authorization and verify every translated name, current offering, price, portion, description, allergy procedure and any dietary claims. Arrange native LV, EN, RU and TR review.
2. Confirm phone, postcode, regular and holiday hours, campaign dates and scope, and social accounts, including the differing TikTok handles. Confirm group policy and all proposed services. Enable booking, inquiries or delivery only after provider, workflow and testing approval.
3. Agree the domain, hosting, editing workflow, backups, privacy responsibilities and any future data collection. Domain access controls are required for any shared private hosting. No public deployment has been made.
4. Production indexing remains disabled in HTML and preview response headers. After written approval, add host-specific canonical URLs, reciprocal language alternates with x-default, approved Restaurant schema, sitemap and robots policy. Map all static route files and 404s, then check metadata, campaign expiry, links, keyboard access, mobile browsers and performance on the production host before enabling indexing.
