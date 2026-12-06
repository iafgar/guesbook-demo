#!/usr/bin/env bash
#
# Prueba rápida contra un Worker en marcha.
#
#   npm run test:smoke
#   BASE_URL=https://guesbook-demo.tu-subdominio.workers.dev npm run test:smoke
#   ADMIN_TOKEN=... BASE_URL=... npm run test:smoke
#
# En local, si el mensaje de prueba se queda en la base, puedes borrarlo
# pasando ADMIN_TOKEN (el mismo de .dev.vars).

set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:3000}"
ADMIN_TOKEN="${ADMIN_TOKEN:-}"

echo "→ GET $BASE_URL/api/v1/health"
curl -fsS "$BASE_URL/api/v1/health"
echo

echo "→ GET $BASE_URL/api/v1/messages?limit=2"
curl -fsS "$BASE_URL/api/v1/messages?limit=2"
echo

echo "→ POST $BASE_URL/api/v1/messages"
created=$(
  curl -fsS -X POST "$BASE_URL/api/v1/messages" \
    -H "Content-Type: application/json" \
    -H "X-Forwarded-For: 203.0.113.$((RANDOM % 250 + 1))" \
    -d "{\"name\":\"Smoke Test\",\"body\":\"Mensaje de prueba $(date +%s)\",\"mood\":\"feliz\"}"
)
echo "$created"

id=$(printf '%s' "$created" | sed -n 's/.*"entry":{"id":\([0-9]*\).*/\1/p')
echo "ID creado: ${id:-desconocido}"

if [[ -n "$ADMIN_TOKEN" && -n "$id" ]]; then
  echo "→ DELETE $BASE_URL/api/v1/admin/messages/$id"
  curl -fsS -X DELETE "$BASE_URL/api/v1/admin/messages/$id" \
    -H "Authorization: Bearer $ADMIN_TOKEN"
  echo
else
  echo "(sin ADMIN_TOKEN: el mensaje de prueba se queda en la base)"
fi

echo "Smoke test OK."
