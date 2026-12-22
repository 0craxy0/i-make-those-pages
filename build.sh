#!/bin/sh
# Cloudflare runs this on every push. It makes two public folders, so notes and server code are never published:
#   dist/              I Make Those Pages  (wrangler.jsonc)
#   dist-stateofthat/  State Of That       (wrangler.stateofthat.jsonc)
set -e
cd "$(dirname "$0")"
rm -rf dist dist-stateofthat
mkdir dist
cp -R ./*.html favicon.ico robots.txt site.webmanifest sitemap.xml _headers assets css js demos work stateofthat dist/
find dist -name '*.md' -delete

cp -R stateofthat dist-stateofthat
cat > dist-stateofthat/_headers <<'H'
/fonts/*
  Cache-Control: public, max-age=31536000, immutable
/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
H
