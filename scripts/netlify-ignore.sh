#!/usr/bin/env bash
# Netlify ignore command for the two sites built from this repo.
# Exit 0 skips the build. Exit 1 runs it.
#
# Each site builds only when its own paths, or the shared root files,
# changed since its last deploy. Anything uncertain builds.

shared=(package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc tsconfig.base.json netlify.toml scripts/netlify-ignore.sh)

case "${SITE_NAME:-}" in
  ncss-monorepo)
    paths=(sites/ncss packages/_lib packages/components packages/tokens-base packages/tokens-ncss "${shared[@]}")
    ;;
  veil-monorepo)
    paths=(sites/veil packages "${shared[@]}")
    ;;
  *)
    echo "netlify-ignore: unknown site '${SITE_NAME:-}', building"
    exit 1
    ;;
esac

base="${CACHED_COMMIT_REF:-}"
head="${COMMIT_REF:-HEAD}"

if [[ -z "$base" || "$base" == "$head" ]]; then
  echo "netlify-ignore: no previous deploy to compare against, building"
  exit 1
fi

if ! git cat-file -e "${base}^{commit}" 2>/dev/null; then
  echo "netlify-ignore: base ${base} is not a known commit, building"
  exit 1
fi

if git diff --quiet "$base" "$head" -- "${paths[@]}"; then
  echo "netlify-ignore: no changes for ${SITE_NAME} since ${base:0:8}, skipping"
  exit 0
fi

echo "netlify-ignore: ${SITE_NAME} changed since ${base:0:8}, building"
exit 1
