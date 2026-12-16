# حلاق موس ٢١ · Moos 21 Barber (Al-Shakireen and Al-Fayha, Jeddah)

Arabic-first website with an English toggle. Plain HTML, CSS and JavaScript, no build step.

- The first screen is a haircut preview: pick the fade, length, beard and extras, watch the drawing change, and send the request on WhatsApp.
- A branch picker switches the address, phone, map, ratings, opening status and booking demo together. Branch details live in `assets/js/branches.js`.
- A booking demo (`booking/`): Mamar Booking's own screens with sample data. It runs in the browser, so nothing is booked or sent.
- Facts come from the two Google Maps listings, December 2026.
- `tools/` holds the scripts that draw the man and the maps. Run `node tools/draw.mjs` only after changing them.

Map data © OpenStreetMap contributors (ODbL). Type: Zain, with the digits ٢١ from Alexandria (both OFL).

A preview prepared by [Mamar](https://mamar.site). Not yet the shop's official site.

Live preview: https://projects.mamar.site/Moos-21-Barber/
