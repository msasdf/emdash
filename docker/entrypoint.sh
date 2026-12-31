#!/bin/sh
set -e

cd /app

# Start the EmDash server; the first request applies pending migrations.
node ./dist/server/entry.mjs &
SERVER_PID=$!

# Create the first admin account once the database is ready (idempotent).
node ./scripts/bootstrap.mjs || echo "[entrypoint] bootstrap failed (non-fatal)"

wait "$SERVER_PID"
