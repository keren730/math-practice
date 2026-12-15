#!/bin/bash
# PostToolUse hook: fast feedback after every edit (about 2 s).
# Lints the changed file and typechecks the project. Exit 2 = the output is shown to Claude.
cd "$CLAUDE_PROJECT_DIR" || exit 0
file=$(jq -r '.tool_input.file_path // empty')            # the hook receives JSON on stdin
case "$file" in *.ts|*.tsx) ;; *) exit 0 ;; esac           # only TypeScript files
failed=0; report=""
lint=$(npx eslint "$file" 2>&1)   || { failed=1; report+="ESLint ($file):"$'\n'"$lint"$'\n'; }
types=$(npx tsc --noEmit 2>&1)    || { failed=1; report+="TypeScript:"$'\n'"$types"$'\n'; }
if [ $failed -ne 0 ]; then
  echo "$report" | head -40 >&2
  exit 2
fi
