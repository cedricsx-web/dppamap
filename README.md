# DPPA map — UN peace operations globe

Interactive 3D globe of United Nations peace operations, 1948 to today, in the six official UN languages.

**Open it:** two self-contained files (they work offline):
- `index.html` – consultation only (no editing buttons). With GitHub Pages: `https://cedricsx-web.github.io/dppamap/`
- `update.html` – the same globe with editing (missions, borders, save / data): `https://cedricsx-web.github.io/dppamap/update.html`

## What it shows
1. **UN missions**
   - Peacekeeping operations
   - Special political missions and other presences (DPPA)
     - Cluster I – Special and personal envoys, advisers and representatives of the Secretary-General
     - Cluster II – Sanctions monitoring teams, groups and panels, and other entities and mechanisms
     - Cluster III – Regional offices, offices in support of political processes and other missions
   - Support offices
2. **Non-UN operations authorized by the UN under Chapter VII** (authorized forces, embargo enforcement)

Also: timeline 1945–today, 193 Member States + 2 observer States (with admission dates),
the 17 Non-Self-Governing Territories, editable borders and missions, statistics, links to resolutions.

## Sources
- *UN Special Political Missions 1945–2025: An Overview* (DPPA) — basis for all special political missions
- DPPA map of special political missions (2026) — current cluster membership
- unmissions.org, peacekeeping.un.org, UN Security Council pages, press.un.org, UN Digital Library
- Natural Earth / world-atlas borders, NASA Blue Marble imagery

## Editing
Open `update.html`, edit in the browser (✎ Edit), then **Download updated HTML**. Send that file to be rebuilt, or replace `update.html` with it; `index.html` is the same file with editing switched off (`VIEW_ONLY = true`) and never reads edits saved in the browser.

## Rebuilding from source (`src/`)
`python3 data.py && python3 i18n_build.py && python3 spm_apply.py && node build5.mjs`
(requires `world-atlas`, `topojson-client`, `i18n-iso-countries`, `polygon-clipping`, `globe.gl`, `three-globe` from npm).
