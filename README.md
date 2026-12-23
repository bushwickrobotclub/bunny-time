# bunny time

What bunny time is it? A jump is a season, a skip is two weeks, a hop is a check-in.
One small static page, English and Spanish, no server, no tracking.

- `calendars/` the dates (change these for your group)
- `src/` the engine
- `default/` a plain page around it

    npm install
    npm test
    npm run typecheck
    npm run build

Your own look: `node build.ts --shell <dir> --out <dir>`, with `en.html` and `es.html` in the shell dir.

License: AGPL-3.0-or-later.
