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
export default {
  extends: ['@commitlint/config-conventional'],
  rules: { 'type-enum': [2, 'always', ['feature', 'bugfix', 'docs', 'chore']] },
};
EOF
git add -A
git commit -q -m "chore: 初始化專案"
cat > src/orders.js <<'EOF'
export const listOrders = (db) => db.orders;
EOF
git add -A
git commit -q -m "feature(order): 新增訂單列表"
cat > src/export-orders.js <<'EOF'
export function exportOrders(orders) {
  return orders.map((o) => `${o.id},${o.total}`).join('\n');
}
EOF
git add src/export-orders.js
