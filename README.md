# Starfall Courier

A tiny turn-based space-courier game built as a multi-screen web demo. Choose a
delivery contract, scan for cargo, manage hull/fuel/shields, earn credits, and
upgrade your ship in the hangar. Progress saves in the browser's local storage.

## Play

The live demo is published by GitHub Pages after a successful push to `main`.

## Screens

- **Home:** set a pilot callsign, start or continue a flight, and open settings.
- **Route board:** compare distance, cargo, danger, and contract reward.
- **Flight:** use Move, Scan, Recharge, and Pulse Fire; keyboard shortcuts are
  shown beside each action.
- **Flight recorder:** review the result and route back to the board or hangar.
- **Ship hangar:** spend credits on hull, engine, shield, and weapon upgrades.
- **Settings:** toggle sound and reduced motion, or reset the local campaign.

## Local development

Requires Node.js 22 or later. No runtime packages are needed.

```sh
npm test
```

Open `index.html` in a local static server for the full UI. The project has no
backend and stores pilot progress only in the browser where it was played.

## CI/CD

`.github/workflows/pages.yml` runs JavaScript syntax checks and game-logic tests
for pull requests and pushes. A passing push to `main` deploys the static files
to GitHub Pages. GitHub Pages serves the site publicly; do not commit secrets
or private company material to this demo repository.
