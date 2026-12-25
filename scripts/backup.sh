#!/usr/bin/env bash
# Copia de seguridad de la base de datos en ./backups/track-AAAAMMDD-HHMMSS.sql
# Guarda las últimas KEEP copias (14 por defecto) y anota cada ejecución en backups/backup.log.
#   ./scripts/backup.sh            copia manual
#   KEEP=30 ./scripts/backup.sh    conservar 30 copias
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p backups
KEEP="${KEEP:-14}"
log() { echo "$(date '+%Y-%m-%d %H:%M:%S') $*" | tee -a backups/backup.log; }

if ! docker compose ps --status running --services 2>/dev/null | grep -qx db; then
  log "ERROR: el contenedor db no está en marcha (¿Docker Desktop abierto?). No se ha hecho copia."
  exit 1
fi

file="backups/track-$(date +%Y%m%d-%H%M%S).sql"
tmp="$file.part"
if docker compose exec -T db pg_dump -U track -d track --clean --if-exists > "$tmp" && [ -s "$tmp" ]; then
  mv "$tmp" "$file"
  log "OK: copia guardada en $file ($(du -h "$file" | cut -f1))"
else
  rm -f "$tmp"
  log "ERROR: pg_dump ha fallado. No se ha hecho copia."
  exit 1
fi

# Rotación: borra las copias más antiguas y deja las KEEP más recientes.
ls -1t backups/track-*.sql 2>/dev/null | tail -n +"$((KEEP + 1))" | while read -r old; do
  rm -f -- "$old"
  log "Rotación: borrada $old"
done
