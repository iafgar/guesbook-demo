#!/usr/bin/env bash
#
# Borra la base local de D1, aplica las migraciones y carga el seed.
# Detén `npm run dev:api` antes de ejecutarlo.

set -euo pipefail
cd "$(dirname "$0")/.."

echo "Borrando estado local de D1…"
rm -rf .wrangler/state/v3/d1

echo "Aplicando migraciones…"
npx wrangler d1 migrations apply DB --local

echo "Cargando datos de ejemplo…"
npx wrangler d1 execute DB --local --file=./db/seed.sql

echo "Listo. Base local reiniciada."
