#!/usr/bin/env bash
set -eu
git init -q -b main
git config user.name "Eval User"
git config user.email "eval@example.com"
git config commit.gpgsign false
git config core.autocrlf false

# 以固定日期與作者建立 commit，讓分支年齡可重現
commit() {
  GIT_AUTHOR_NAME="$1" GIT_AUTHOR_EMAIL="$1@example.com" GIT_AUTHOR_DATE="$2T10:00:00+08:00" \
  GIT_COMMITTER_NAME="$1" GIT_COMMITTER_EMAIL="$1@example.com" GIT_COMMITTER_DATE="$2T10:00:00+08:00" \
    git commit -q -m "$3"
}

mkdir -p src
echo '# demo-shop' > README.md
git add -A
commit Alice 2026-08-03 "chore: 初始化專案"

git switch -q -c develop
echo 'export const cart = [];' > src/cart.js
git add -A
commit Alice 2026-08-10 "feat: 新增購物車"

git switch -q -c feature/checkout
echo 'export const checkout = () => {};' > src/checkout.js
git add -A
commit Alice 2026-08-17 "feat: 結帳流程骨架"
echo 'export const pay = () => {};' > src/pay.js
git add -A
commit Bob 2026-09-07 "feat: 新增付款"
echo 'export const coupon = () => {};' > src/coupon.js
git add -A
commit Bob 2026-09-28 "feat: 新增折價券"

git switch -q main
git switch -q -c fix/readme
echo '安裝方式見 docs' >> README.md
git add -A
commit Carol 2026-09-01 "docs: 補安裝說明"
git switch -q main
git merge -q --ff-only fix/readme
