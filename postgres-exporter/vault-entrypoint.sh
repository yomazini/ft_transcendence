#!/bin/sh
set -eu

TOKEN=$(curl -fsS \
  -X POST \
  -H "Content-Type: application/json" \
  --data-binary @/run/vault/login.json \
  http://vault:8200/v1/auth/approle/login \
  | jq -er '.auth.client_token')

JSON=$(curl -fsS \
  -H "X-Vault-Token: $TOKEN" \
  http://vault:8200/v1/secret/data/database)

DATA_SOURCE_USER=$(printf '%s' "$JSON" | jq -er '.data.data.user')
DATA_SOURCE_PASS=$(printf '%s' "$JSON" | jq -er '.data.data.password')
POSTGRES_DB=$(printf '%s' "$JSON" | jq -er '.data.data.database')
DATA_SOURCE_URI="postgres:5432/${POSTGRES_DB}?sslmode=disable"
export DATA_SOURCE_USER DATA_SOURCE_PASS DATA_SOURCE_URI
unset TOKEN JSON POSTGRES_DB

exec /bin/postgres_exporter "$@"
