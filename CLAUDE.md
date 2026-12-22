# Working in this repository

## Merging a PR

Merge a pull request with `scripts/merge-when-green.sh <pr>`, in the background
once the PR is open; `--dry-run` shows what it would do. It merges only when
every check and commit status is green on a head that already contains all of
`main`. If `main` has moved on, it first merges `main` into the PR branch
(GitHub's "Update branch": never a rebase or force-push) and waits for CI on
that head, then squash-merges. A red check, a conflict, or CI that doesn't
finish stops it with `NOT MERGED` and the reason; fix the cause and run it again
rather than merging around it. Why: two PRs that each pass CI on their own base
can break `main` together (on 22 Dec 2026 that stopped cabeazy's `dev`
building). This repository is public, so branch protection could require
up-to-date branches too; until it does, this script is the check, and it works
the same either way.

