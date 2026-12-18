#!/usr/bin/env bash
# Downloads openapi.yaml for the API release named in API_VERSION and regenerates src/api/schema.d.ts.
#
#   pnpm api:sync                        # uses API_VERSION and the GitHub release (needs `gh auth login`)
#   API_SPEC=../agrixpert-api/docs/openapi.yaml pnpm api:sync   # use a local checkout instead
#
# Commit openapi/openapi.yaml and src/api/schema.d.ts together with the API_VERSION change.
set -euo pipefail
cd "$(dirname "$0")/.."

VERSION="$(tr -d '[:space:]' < API_VERSION)"
OWNER="${GITHUB_OWNER:-$(gh repo view --json owner -q .owner.login 2>/dev/null || true)}"
mkdir -p openapi

if [[ -n "${API_SPEC:-}" ]]; then
  cp "$API_SPEC" openapi/openapi.yaml
  echo "Copied $API_SPEC (local; API_VERSION $VERSION not checked)."
else
  if [[ -z "$OWNER" ]]; then
    echo "Set GITHUB_OWNER or run inside a GitHub-connected clone." >&2
    exit 1
  fi
  gh release download "$VERSION" -R "$OWNER/agrixpert-api" -p openapi.yaml -O openapi/openapi.yaml --clobber
  echo "Downloaded openapi.yaml from $OWNER/agrixpert-api@$VERSION."
fi

pnpm exec openapi-typescript openapi/openapi.yaml -o src/api/schema.d.ts
