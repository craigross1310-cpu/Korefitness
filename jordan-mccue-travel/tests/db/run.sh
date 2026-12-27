#!/usr/bin/env bash
# Runs the real migration and its tests on a throwaway local Postgres 16.
# Supabase's auth schema and roles are stubbed. Needs the Postgres server binaries.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
bin="${PG_BIN:-/usr/lib/postgresql/16/bin}"
dir="$(mktemp -d)"; run=()
if [ "$(id -u)" = 0 ]; then chown postgres "$dir"; run=(runuser -u postgres --); fi
port="${PG_TEST_PORT:-54991}"
cd "$dir"
"${run[@]}" "$bin/initdb" -D "$dir/data" -U postgres -A trust >/dev/null
"${run[@]}" "$bin/pg_ctl" -D "$dir/data" -o "-p $port -k $dir -c listen_addresses=" -l "$dir/log" -w start >/dev/null
trap '"${run[@]}" "$bin/pg_ctl" -D "$dir/data" -m immediate stop >/dev/null; rm -rf "$dir"' EXIT
psql() { command psql -h "$dir" -p "$port" -U postgres -v ON_ERROR_STOP=1 -q "$@"; }
psql < "$here/stub.sql"
for f in "$here"/../../supabase/migrations/*.sql; do psql < "$f"; done
psql < "$here/platform.test.sql"

node --disable-warning=ExperimentalWarning "$here/payloads.mts" "$dir" "$port"

# Twelve people try to book the same slot at once: exactly one may succeed.
pids=()
for i in $(seq 1 12); do
  psql -c "set role anon; select public.submit_transfer_booking(tests.booking('race$i@example.com', 40, '10:00'))" >/dev/null 2>&1 & pids+=($!)
done
ok=0; for p in "${pids[@]}"; do if wait "$p"; then ok=$((ok + 1)); fi; done
[ "$ok" = 1 ] || { echo "FAILED: $ok of 12 simultaneous bookings succeeded"; exit 1; }
echo "Database tests passed (1 of 12 simultaneous bookings succeeded)."
