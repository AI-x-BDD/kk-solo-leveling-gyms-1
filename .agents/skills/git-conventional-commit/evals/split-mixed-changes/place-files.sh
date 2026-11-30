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
cat > src/export.js <<'EOF'
export function toCsv(rows) {
  return rows.map((r) => r.join(',')).join('\n');
}
EOF
cat > README.md <<'EOF'
# demo-shop

## 安裝

需要 Node.js 22 以上，執行 `npm install`。
EOF
git add src/export.js README.md
