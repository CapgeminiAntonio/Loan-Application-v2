#!/usr/bin/env sh
set -e

export PGHOST="${PGHOST:-localhost}"
export PGPORT="${PGPORT:-5432}"
export PGUSER="${PGUSER:-postgres}"
export PGDATABASE="${PGDATABASE:-personal-loan-v2}"

dropdb --if-exists "$PGDATABASE"
createdb --owner="$PGUSER" "$PGDATABASE"
echo "Database reset complete. Start the backend with the dev profile to apply migrations and seed demo data."
