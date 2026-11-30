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
cat > .releaserc.json <<'EOF'
{ "branches": ["main"] }
EOF
cat > src/routes.js <<'EOF'
export const routes = {
  'POST /v1/login': loginV1,
  'POST /v2/sessions': createSession,
};
EOF
git add -A
git commit -q -m "feat(api): 新增 v2 登入端點"
cat > src/routes.js <<'EOF'
export const routes = {
  'POST /v2/sessions': createSession,
};
EOF
git add src/routes.js
