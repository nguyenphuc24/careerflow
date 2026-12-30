#!/usr/bin/env bash
# Stop hook: chặn kết thúc lượt (exit 2) khi typecheck hoặc lint trong frontend/ lỗi.
input=$(cat)

# Đang chạy tiếp vì chính hook này: cho dừng để không lặp vô hạn.
grep -Eq '"stop_hook_active"[[:space:]]*:[[:space:]]*true' <<<"$input" && exit 0
# Subagent chạy nền có thể đang viết dở; hook sẽ chạy lại khi phiên chính dừng lần sau.
grep -Eq '"type"[[:space:]]*:[[:space:]]*"subagent"' <<<"$input" && exit 0

root=${CLAUDE_PROJECT_DIR:-$(dirname "${BASH_SOURCE[0]}")/../..}
[ -f "$root/frontend/package.json" ] || exit 0
cd "$root/frontend" || exit 2

failed=
for script in typecheck lint; do
  if ! out=$(npm run "$script" 2>&1); then
    failed="$failed $script"
    printf '== npm run %s lỗi ==\n%s\n' "$script" "$(tail -n 60 <<<"$out")" >&2
  fi
done

[ -z "$failed" ] && exit 0
# Claude Code bỏ qua exit 2 khi stdout trống và stderr có "No such file", nên luôn in một dòng.
echo "gate: lỗi$failed"
exit 2
