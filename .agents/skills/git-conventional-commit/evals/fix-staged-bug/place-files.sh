#!/usr/bin/env bash
set -eu
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
git config commit.gpgsign false
git config core.autocrlf false
mkdir -p src
cat > package.json <<'EOF'
{ "name": "demo-shop", "version": "1.2.0", "type": "module" }
EOF
cat > commitlint.config.mjs <<'EOF'
export default { extends: ['@commitlint/config-conventional'] };
EOF
cat > README.md <<'EOF'
# demo-shop
EOF
git add -A
git commit -q -m "chore: 初始化專案"
cat > src/paginate.js <<'EOF'
export function paginate(items, page, size) {
  const start = (page - 1) * size;
  return items.slice(start, start + size - 1);
}
EOF
git add -A
git commit -q -m "feat(list): 新增分頁功能"
cat > src/paginate.js <<'EOF'
export function paginate(items, page, size) {
  const start = (page - 1) * size;
  return items.slice(start, start + size);
}
EOF
git add src/paginate.js
