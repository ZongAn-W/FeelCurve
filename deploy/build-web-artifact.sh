#!/usr/bin/env bash
# Build a self-contained Linux Web artifact inside WSL/Linux.
# The production server only validates, extracts, switches, and restarts the
# artifact; it never installs dependencies or runs Next.js builds.
set -Eeuo pipefail
umask 022

log() { printf '[FeelCurve artifact] %s\n' "$*"; }
fail() { printf '[FeelCurve artifact] ERROR: %s\n' "$*" >&2; exit 1; }

[[ $# -ge 1 && $# -le 2 ]] || fail 'Usage: build-web-artifact.sh <output.tar.gz> [NEXT_PUBLIC_API_URL]'
output_archive=$1
api_url=${2:-https://feelcurve.com}
[[ $output_archive == /* ]] || fail 'Output archive path must be absolute.'

project_root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
[[ -f $project_root/package.json && -f $project_root/packages/web/package.json ]] || fail 'Run this script from the repository copy in WSL.'

# Node 22 is required by the Web toolchain. Prefer an explicit toolchain dir
# when the WSL distribution has no system Node installation.
if [[ -n ${FEELCURVE_WSL_NODE_BIN:-} ]]; then
  PATH="$FEELCURVE_WSL_NODE_BIN:$PATH"
fi
if ! command -v node >/dev/null 2>&1; then
  for candidate in "$HOME/.local/toolchains"/node-v22*/bin "$HOME"/.nvm/versions/node/v22*/bin; do
    if [[ -x $candidate/node ]]; then
      PATH="$candidate:$PATH"
      break
    fi
  done
fi
command -v node >/dev/null 2>&1 || fail 'Node.js 22 was not found in WSL. Install Node 22 or set FEELCURVE_WSL_NODE_BIN.'
command -v npm >/dev/null 2>&1 || fail 'npm was not found in WSL.'
command -v rsync >/dev/null 2>&1 || fail 'rsync is required in WSL.'
command -v curl >/dev/null 2>&1 || fail 'curl is required in WSL.'
node_major=$(node -p 'process.versions.node.split(".")[0]')
[[ $node_major == 22 ]] || fail "Node.js 22 is required for the Web build (found $(node -v))."

work_root=$(mktemp -d "$HOME/feelcurve-web-artifact.XXXXXX")
build_dir=$work_root/build
prod_dir=$work_root/prod
smoke_pid=''
cleanup() {
  if [[ -n $smoke_pid ]]; then
    kill "$smoke_pid" 2>/dev/null || true
    wait "$smoke_pid" 2>/dev/null || true
  fi
  if [[ ${FEELCURVE_KEEP_ARTIFACT_WORK:-0} == 1 ]]; then
    log "Kept temporary work directory: $work_root"
  else
    rm -rf -- "$work_root"
  fi
}
trap cleanup EXIT

mkdir -p "$build_dir" "$prod_dir"
log 'Copying the worktree into WSL without local dependencies, build output, or secrets.'
rsync -a --delete \
  --exclude node_modules --exclude .next --exclude .git --exclude output \
  --exclude /packages/api/catalog-data \
  --exclude .secrets --exclude '.env*' \
  --exclude '*.db' --exclude '*.db-journal' --exclude '*.db-wal' --exclude '*.db-shm' \
  --exclude '*.pem' --exclude '*.key' --exclude '*.pfx' --exclude '*.p12' \
  --exclude '*.tsbuildinfo' --exclude '*.log' \
  "$project_root"/ "$build_dir"/
rsync -a --delete \
  --exclude node_modules --exclude .next --exclude .git --exclude output \
  --exclude /packages/api/catalog-data \
  --exclude .secrets --exclude '.env*' \
  --exclude '*.db' --exclude '*.db-journal' --exclude '*.db-wal' --exclude '*.db-shm' \
  --exclude '*.pem' --exclude '*.key' --exclude '*.pfx' --exclude '*.p12' \
  --exclude '*.tsbuildinfo' --exclude '*.log' \
  "$project_root"/ "$prod_dir"/

export NEXT_TELEMETRY_DISABLED=1
log 'Installing Web dependencies in the Linux build directory.'
(
  cd "$build_dir"
  npm ci --no-audit --no-fund --prefer-offline --workspace @feelcurve/web --include-workspace-root
)
log "Building Next.js with NEXT_PUBLIC_API_URL=$api_url."
(
  cd "$build_dir"
  NEXT_PUBLIC_API_URL="$api_url" npm run build:web
)
[[ -s $build_dir/packages/web/.next/BUILD_ID ]] || fail 'The local Linux build did not produce .next/BUILD_ID.'

log 'Installing only production dependencies for the runtime artifact.'
(
  cd "$prod_dir"
  npm ci --omit=dev --no-audit --no-fund --prefer-offline --workspace @feelcurve/web --include-workspace-root
)
for required in \
  "$prod_dir/node_modules/next/dist/bin/next" \
  "$prod_dir/packages/web/package.json" \
  "$prod_dir/deploy/ecosystem.config.cjs"; do
  [[ -e $required ]] || fail "Production dependency tree is incomplete: $required"
done

rm -rf -- "$prod_dir/packages/web/.next"
cp -a -- "$build_dir/packages/web/.next" "$prod_dir/packages/web/.next"
# The offline compiler and isolated frame are generated during prebuild, outside .next.
cp -a -- "$build_dir/packages/web/public/demo-runtime" "$prod_dir/packages/web/public/demo-runtime"
rm -rf -- "$prod_dir/packages/web/.next"/{cache,dev,diagnostics,types,trace,trace-build}
rm -rf -- "$prod_dir/node_modules/@feelcurve"
# The production host is glibc Linux; drop optional musl variants to keep the upload small.
rm -rf -- \
  "$prod_dir/node_modules/@next/swc-linux-x64-musl" \
  "$prod_dir/node_modules/@img/sharp-linuxmusl-x64" \
  "$prod_dir/node_modules/@img/sharp-libvips-linuxmusl-x64"

log 'Smoke-testing the packaged Next.js server before upload.'
smoke_port=$(node -e 'const net=require("node:net");const s=net.createServer();s.listen(0,"127.0.0.1",()=>{console.log(s.address().port);s.close();});')
smoke_log=$work_root/next-smoke.log
(
  cd "$prod_dir/packages/web"
  exec env NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_API_URL="$api_url" \
    node "$prod_dir/node_modules/next/dist/bin/next" start --hostname 127.0.0.1 --port "$smoke_port"
) > "$smoke_log" 2>&1 &
smoke_pid=$!
ready=0
for _ in $(seq 1 60); do
  if curl --fail --silent --max-time 2 "http://127.0.0.1:$smoke_port/api/health" >/dev/null 2>&1; then
    ready=1
    break
  fi
  if ! kill -0 "$smoke_pid" 2>/dev/null; then
    break
  fi
  sleep 1
done
if [[ $ready != 1 ]]; then
  tail -60 "$smoke_log" >&2 || true
  fail 'The packaged Next.js server did not become healthy.'
fi
runtime_path=$(node -e 'const fs=require("node:fs");const m=JSON.parse(fs.readFileSync(process.argv[1],"utf8"));process.stdout.write(m.versions[m.current].url)' "$prod_dir/packages/web/public/demo-runtime/runtime-manifest.json")
for path in / /admin/growth /admin/mcp /admin/catalog "$runtime_path" /demo-runtime/esbuild.wasm; do
  status=$(curl --silent --output /dev/null --max-time 15 --write-out '%{http_code}' "http://127.0.0.1:$smoke_port$path")
  [[ $status == 200 ]] || { tail -60 "$smoke_log" >&2 || true; fail "Smoke test failed for $path (HTTP $status)."; }
done
kill "$smoke_pid" 2>/dev/null || true
wait "$smoke_pid" 2>/dev/null || true
smoke_pid=''
log 'Artifact smoke test passed.'

mkdir -p "$(dirname -- "$output_archive")"
tmp_archive=$work_root/source.tar.gz
log 'Creating the upload archive with dereferenced runtime files.'
tar -C "$prod_dir" --dereference --hard-dereference -czf "$tmp_archive" \
  --exclude='packages/web/.next/cache' \
  --exclude='packages/web/.next/dev' \
  --exclude='packages/web/.next/diagnostics' \
  --exclude='packages/web/.next/types' \
  --exclude='packages/web/.next/trace' \
  --exclude='packages/web/.next/trace-build' \
  --exclude='*.log' \
  package.json package-lock.json packages/web deploy node_modules
mv -f -- "$tmp_archive" "$output_archive"
archive_bytes=$(wc -c < "$output_archive" | tr -d ' ')
archive_sha=$(sha256sum "$output_archive" | awk '{print $1}')
log "Artifact ready: $output_archive"
log "Bytes: $archive_bytes"
log "SHA-256: $archive_sha"
