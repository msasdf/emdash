#!/bin/sh
set -e

cd /app

# Start the EmDash server; the first request applies pending migrations.
node ./dist/server/entry.mjs &
SERVER_PID=$!

# Create the first admin account once the database is ready (idempotent).
node ./scripts/bootstrap.mjs || echo "[entrypoint] bootstrap failed (non-fatal)"

# Apply the site seed (collections, block types, content, media) — idempotent.
if [ -x ./node_modules/.bin/emdash ]; then
  ./node_modules/.bin/emdash seed seed/seed.json -d data/emdash.db --uploads-dir ./uploads --on-conflict skip || echo "[entrypoint] seed failed (non-fatal)"
fi

wait "$SERVER_PID"
