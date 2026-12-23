#!/bin/sh
# release.sh X.Y.Z : needs a CHANGELOG entry; sets the version, rebuilds, tests, commits and tags. Does NOT push.
set -e; cd "$(dirname "$0")"; V="$1"
echo "$V" | grep -Eq '^[0-9]+\.[0-9]+\.[0-9]+$' || { echo "usage: release.sh X.Y.Z"; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "working tree not clean"; exit 1; }
grep -qF "## [$V]" CHANGELOG.md || { echo "add a '## [$V] - date' entry to CHANGELOG.md first"; exit 1; }
git rev-parse -q --verify "refs/tags/v$V" >/dev/null && { echo "v$V exists"; exit 1; }
npm version "$V" --no-git-tag-version --allow-same-version >/dev/null
npm run build >/dev/null
npm run typecheck && npm test || { echo "release aborted: checks failed (git checkout . to undo)"; exit 1; }
git commit -qam "release $V" --allow-empty
git tag -a "v$V" -m "bunny time $V"
echo "tagged v$V; push with: git push --follow-tags"
