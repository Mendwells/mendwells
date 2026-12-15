#!/usr/bin/env bash
# Creates the standard issue labels (docs/05 section 7) and the "Sprint 0" ... "Sprint 6"
# milestones on GitHub. Idempotent: anything that already exists is skipped, never modified.
#
# THIS WRITES TO GITHUB. It is never run by CI or by any pnpm script; a person runs it by hand.
#
# Usage (on Windows, use Git Bash):
#   1. Install the GitHub CLI: https://cli.github.com
#   2. gh auth login                # an account with write access to the repository
#   3. bash scripts/gh-bootstrap.sh
#
# Target another repository:
#   REPO=owner/name bash scripts/gh-bootstrap.sh
#
# Sourcing this file only defines functions; nothing runs.

REPO="${REPO:-Mendwells/mendwells}"

# name|color|description
LABELS=(
  "type:feature|1d76db|New functionality"
  "type:bug|d73a4a|Something is not working"
  "type:chore|c5def5|Tooling, config or maintenance"
  "type:docs|0075ca|Documentation only"
  "svc:gateway|5319e7|services/gateway"
  "svc:identity|5319e7|services/identity"
  "svc:customer|5319e7|services/customer"
  "svc:repair|5319e7|services/repair"
  "svc:inventory|5319e7|services/inventory"
  "svc:media|5319e7|services/media"
  "svc:web|5319e7|apps/web"
  "svc:infra|5319e7|Shared packages, Docker, CI/CD and repository setup"
  "priority:must|b60205|Required for the MVP"
  "priority:should|fbca04|Important, can be cut if time runs out"
  "priority:could|0e8a16|Nice to have"
  "sprint:0|bfdadc|Sprint 0"
  "sprint:1|bfdadc|Sprint 1"
  "sprint:2|bfdadc|Sprint 2"
  "sprint:3|bfdadc|Sprint 3"
  "sprint:4|bfdadc|Sprint 4"
  "sprint:5|bfdadc|Sprint 5"
  "sprint:6|bfdadc|Sprint 6"
  "blocked|000000|Waiting on another issue or person"
)

MILESTONES=("Sprint 0" "Sprint 1" "Sprint 2" "Sprint 3" "Sprint 4" "Sprint 5" "Sprint 6")

# has_line <list> <value>: true if <value> is a whole line of <list> (case-insensitive)
has_line() {
  grep -Fxiq -- "$2" <<<"$1"
}

create_labels() {
  local existing entry name color description
  existing="$(gh label list --repo "$REPO" --limit 1000 --json name --jq '.[].name')"
  for entry in "${LABELS[@]}"; do
    IFS='|' read -r name color description <<<"$entry"
    if has_line "$existing" "$name"; then
      echo "skip    label $name"
    else
      gh label create "$name" --repo "$REPO" --color "$color" --description "$description"
      echo "created label $name"
    fi
  done
}

create_milestones() {
  local existing title
  existing="$(gh api --paginate "repos/$REPO/milestones?state=all&per_page=100" --jq '.[].title')"
  for title in "${MILESTONES[@]}"; do
    if has_line "$existing" "$title"; then
      echo "skip    milestone $title"
    else
      gh api --method POST "repos/$REPO/milestones" -f title="$title" --silent
      echo "created milestone $title"
    fi
  done
}

main() {
  set -euo pipefail
  if ! command -v gh >/dev/null 2>&1; then
    echo "error: GitHub CLI (gh) not found, see https://cli.github.com" >&2
    exit 1
  fi
  if ! gh auth status >/dev/null 2>&1; then
    echo "error: not logged in, run: gh auth login" >&2
    exit 1
  fi
  echo "Repository: $REPO"
  create_labels
  create_milestones
  echo "done"
}

# Run only when executed directly, not when sourced.
if [[ "${BASH_SOURCE[0]}" == "$0" ]]; then
  main "$@"
fi
