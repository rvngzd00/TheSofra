# Visual review · 16 December 2026

## Baseline

[Captured original at 1440](screenshots/before.jpg) and [previous long page](baseline/screens/lv-home-full.jpg). The live local React site loaded without a page error on inspection. Watercolor cutouts and the 50/50 cream layout carried most of the visual weight. Changing guests could not visibly set additional places. The gallery was an approval notice. Older artifacts remain outside the release build.

## First browser pass

[Desktop](screenshots/first/home1440.jpg) · [tablet](screenshots/first/home768.jpg) · [phone](screenshots/first/home390.jpg) · [menu](screenshots/first/menu390.jpg)

The new dark table, light type, copper accents, three dish markers and foreground glass were visible on entry. The final letter in the Latvian heading touched the tea rim. At 768 the tea marker encroached on the visit action. On narrow phones the address competed with the image caption. The initial menu exposed both category controls and a cramped thumbnail row. The first gallery needed an explicit grid.

## Corrections and second pass

[New 1440 crop](screenshots/second/home1440.jpg) · [portrait 768](screenshots/second/home768.jpg) · [320 phone](screenshots/second/home320.jpg) · [menu](screenshots/second/menu390.jpg) · [gallery](screenshots/second/atmosphere1440-full.jpg)

Moved the desktop image plane right while preserving the original marker locations relative to the food. Switched portrait tablets to the dedicated food crop, separated mobile address and caption, and centered the cuisine line. Mobile now uses one native category control, with featured photographs above the names. The gallery uses a variable grid, full-screen image viewer, arrow keys and restored focus. Reserved space under the compact planner keeps the caption away from the plates. Fixed the pre-hydration image error handler and verified the menu remains reachable after blocking all food images.

## Final inspection

| View | Wide | Compact |
|---|---|---|
| Home | [1440 full](screenshots/final/home1440-full.jpg) | [390 full](screenshots/final/home390-full.jpg) |
| Menu | [1440](screenshots/final/menu1440.jpg) | [320](screenshots/final/menu320.jpg) |
| Story | [1440](screenshots/final/story1440-full.jpg) | [390](screenshots/final/story390-full.jpg) |
| Atmosphere | [1440](screenshots/final/atmosphere1440-full.jpg) | [390](screenshots/final/atmosphere390-full.jpg) |
| Visit | [1440](screenshots/final/visit1440-full.jpg) | [390](screenshots/final/visit390-full.jpg) |

I inspected representative screenshots in both passes and after the fixes, including [Russian at 1024](screenshots/ru-1024.jpg), [Latvian at 1920](screenshots/lv-1920.jpg), [Turkish on mobile](screenshots/tr-home-390.jpg), [English on desktop](screenshots/en-home-1440.jpg), the [dish dialog](screenshots/dish-mobile.jpg) and [lightbox](screenshots/gallery-mobile.jpg). The large platter intentionally continues beyond the desktop right edge. The phone crop brings the tea back into frame below both actions. A set of [one](screenshots/breakfast-platter-1.jpg), [two](screenshots/breakfast-platter-2.jpg) and [four](screenshots/mixed-grill-4.jpg) shows the central serving and guest settings anchored on the runner. Mobile uses tighter spacing. The table visually indicates party size. It cannot verify restaurant portions.

The automated suite captured further language and viewport combinations. Still frames were captured with animations disabled. Interaction tests also exercised motion-enabled and reduced-motion flows. Device emulation cannot verify physical iPhone rendering or real touch latency. A photographic review of the actual restaurant remains pending.
