# Changelog
[Semantic Versioning](https://semver.org): MAJOR = breaks calendar files or page shells, MINOR = new features, PATCH = fixes. 0.x = still settling.

## [0.4.0] - 2026-12-27
- Hop, skip and jump, smallest first, each with its dates and time left: three columns on a wide page, three rows on a phone. The hop message says skip before jump.
- Between hops, the hop shown is the next one.
- The week is as wide as the page, with the season's name ("Winter 2027") above it. Calendar files need `season.name` in both languages.
- Page shells: style `.bt-now`, `.bt-unit`, `.bt-name`, `.bt-dates`, `.bt-when`, `.bt-note`, `.bt-season`, `.bt-week`, `.bt-day`, `.bt-bunny` and `.bt-last`; `.bt-title` and `.bt-line` are gone.

## [0.3.0] - 2026-12-27
- "Season 1" / "Temporada 1" now reads "Jump 1" everywhere, the hop message included.

## [0.2.0] - 2026-12-23
- The version shows next to the name; page shells can use `{{version}}`.
- Changelog and `release.sh`.

## [0.1.0] - 2026-12-23
- First release: season, skip and hop with days left, one week with the bunny under today, copy button for the hop message, English and Spanish.
