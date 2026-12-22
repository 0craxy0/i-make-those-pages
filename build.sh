#!/bin/sh
# Copies only the public site into dist/, so notes and server code are never published.
# Cloudflare runs this on every push. wrangler.jsonc tells it to publish dist/.
set -e
cd "$(dirname "$0")"
rm -rf dist
mkdir dist
cp -R ./*.html favicon.ico robots.txt site.webmanifest sitemap.xml _headers assets css js demos work stateofthat dist/
find dist -name '*.md' -delete
