#!/usr/bin/env bash
# Build with the GitHub Pages base path and push out/ to the gh-pages branch.
set -euo pipefail
cd "$(dirname "$0")/.."
NEXT_PUBLIC_BASE_PATH=/Portfolio-3D npm run build
touch out/.nojekyll
remote=$(git remote get-url origin)
tmp=$(mktemp -d)
cp -r out/. "$tmp"
cd "$tmp"
git init -q -b gh-pages
git add -A
git -c user.name="$(git -C "$OLDPWD" config user.name)" -c user.email="$(git -C "$OLDPWD" config user.email)" commit -q -m "Deploy $(git -C "$OLDPWD" rev-parse --short HEAD)"
git push -f "$remote" gh-pages
