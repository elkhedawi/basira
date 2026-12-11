#!/usr/bin/env bash
# نشر بَصيرة على Cloudflare Workers — أمر واحد بعد تسجيل الدخول.
# المتطلبات: Node 22، حساب Cloudflare، و DB id في wrangler.toml
set -euo pipefail

DB_NAME="${DB_NAME:-basira}"

echo "1/5 تسجيل الدخول إلى Cloudflare..."
npx wrangler whoami >/dev/null 2>&1 || npx wrangler login

echo "2/5 التأكد من قاعدة D1..."
npx wrangler d1 list | grep -q "$DB_NAME" || npx wrangler d1 create "$DB_NAME"

echo "3/5 تطبيق المخطط..."
npx wrangler d1 execute "$DB_NAME" --file=db/schema.sql --remote

echo "4/5 تحميل المحتوى (idempotent)..."
npx wrangler d1 execute "$DB_NAME" --file=db/seed.sql --remote

echo "5/5 البناء والنشر..."
npx opennextjs-cloudflare build
npx wrangler deploy
