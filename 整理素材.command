#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
url="http://127.0.0.1:4322/"
is_ready() {
  /usr/bin/curl --fail --silent --max-time 1 "$url" | /usr/bin/grep -q 'name="life-session"'
}
if is_ready; then
  /usr/bin/open "$url"
  exit 0
fi
if [[ ! -f node_modules/astro/package.json ]]; then ./site install; fi
(
  for ((i=0; i<90; i++)); do
    if is_ready; then
      /usr/bin/open "$url"
      exit 0
    fi
    /bin/sleep 1
  done
) &
opener=$!
trap 'kill "$opener" 2>/dev/null || true' EXIT
./site studio
