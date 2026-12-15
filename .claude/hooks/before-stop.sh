#!/bin/bash
# Stop hook: the full check (lint, typecheck, tests, about 16 s) must pass before Claude finishes.
# Exit 2 blocks the stop and sends the failure back to Claude.
cd "$CLAUDE_PROJECT_DIR" || exit 0
# Nothing changed in code or config (a question, a docs edit)? Skip the 16 s.
git status --porcelain -- src package.json tsconfig.json vite.config.ts eslint.config.js index.html | grep -q . || exit 0
counter="${TMPDIR:-/tmp}/math-practice-stop-count"
if out=$(npm run check 2>&1); then rm -f "$counter"; exit 0; fi
n=$(( $(cat "$counter" 2>/dev/null || echo 0) + 1 )); echo "$n" > "$counter"
if [ "$n" -ge 3 ]; then                                    # never loop forever on an unfixable failure
  rm -f "$counter"
  echo "npm run check is still failing after 3 attempts. Stopping so a human can look. Last output:" >&2
  echo "$out" | tail -30 >&2
  exit 0
fi
echo "npm run check failed (attempt $n of 3). Fix it, then finish:" >&2
echo "$out" | tail -60 >&2
exit 2
