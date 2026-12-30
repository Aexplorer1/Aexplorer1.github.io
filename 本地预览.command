#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
if [[ ! -f node_modules/astro/package.json ]]; then ./site install; fi
./site run build
./site run verify
exec ./site preview
