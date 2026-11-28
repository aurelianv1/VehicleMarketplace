#!/bin/sh
set -e

export PORT="${PORT:-8080}"

cd /app/backend
PYTHONPATH=/app/backend python /app/deploy/bootstrap.py

uvicorn app.main:app --host 127.0.0.1 --port 8000 \
    --proxy-headers --forwarded-allow-ips 127.0.0.1 --no-server-header &

. /etc/apache2/envvars
mkdir -p "$APACHE_RUN_DIR" "$APACHE_LOCK_DIR" "$APACHE_LOG_DIR"
exec apache2 -D FOREGROUND
