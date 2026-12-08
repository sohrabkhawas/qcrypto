#!/usr/bin/env bash
# One-time upload of the film's sprite sheets to a Cloudflare R2 bucket.
# Requires: `npm install -g wrangler` and `wrangler login` first.
# Usage: ./scripts/upload-to-r2.sh <bucket-name>   (e.g. ./scripts/upload-to-r2.sh qrypto-film)
set -euo pipefail

BUCKET="${1:-}"
if [ -z "$BUCKET" ]; then
  echo "Usage: $0 <bucket-name>" >&2
  exit 1
fi

if ! command -v wrangler >/dev/null 2>&1; then
  echo "wrangler is not installed. Run: npm install -g wrangler" >&2
  exit 1
fi

cd "$(dirname "$0")/.."

if [ ! -d cdn-assets/sheets ]; then
  echo "cdn-assets/sheets not found. Unzip the original export's sheets/ folder into cdn-assets/sheets first." >&2
  exit 1
fi

count=$(find cdn-assets/sheets -type f -name '*.webp' | wc -l | tr -d ' ')
echo "Uploading $count sprite-sheet files from cdn-assets/sheets to R2 bucket '$BUCKET'..."

find cdn-assets/sheets -type f -name '*.webp' | while read -r file; do
  key="sheets/${file#cdn-assets/sheets/}"
  echo "  $key"
  wrangler r2 object put "$BUCKET/$key" --file "$file" --content-type image/webp --remote
done

echo "Done. If you haven't already, enable public access for this bucket:"
echo "  wrangler r2 bucket dev-url enable $BUCKET"
echo "then set NEXT_PUBLIC_SHEETS_BASE_URL to <public-url>/sheets"
