FROM node:22-slim AS frontend
WORKDIR /build
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM python:3.13-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends apache2 \
    && rm -rf /var/lib/apt/lists/* \
    && a2enmod proxy proxy_http proxy_wstunnel headers rewrite remoteip \
    && a2dissite 000-default \
    && echo 'Listen ${PORT}' > /etc/apache2/ports.conf

WORKDIR /app/backend
COPY backend/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/ ./
COPY deploy/ /app/deploy/
COPY deploy/apache/site.conf /etc/apache2/sites-enabled/site.conf
COPY --from=frontend /build/dist/ /var/www/html/

RUN mkdir -p uploads logs && chmod +x /app/deploy/start.sh

ENV PORT=8080 \
    PYTHONUNBUFFERED=1 \
    COOKIE_SECURE=true \
    REFRESH_COOKIE_PATH=/api/auth

EXPOSE 8080
CMD ["/app/deploy/start.sh"]
