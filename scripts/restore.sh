#!/usr/bin/env bash
# Restaura una copia: ./scripts/restore.sh backups/track-AAAAMMDD-HHMMSS.sql
set -euo pipefail
cd "$(dirname "$0")/.."
file="${1:?Indica el archivo .sql a restaurar}"
docker compose exec -T db psql -U track -d track < "$file"
echo "Restaurado desde $file"
