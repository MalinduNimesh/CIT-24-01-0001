#!/bin/bash
# start-app.sh
# Starts the database and web containers, connected via the app network,
# with the web container backed by the named volume on the db side.

set -e

IMAGE_NAME="app-web-image"
NETWORK_NAME="app-network"
VOLUME_NAME="app-db-data"
DB_CONTAINER="app-db"
WEB_CONTAINER="app-web"
APP_PORT="5000"

echo "Running app..."

# Start PostgreSQL container if not already running
if [ "$(docker ps -aq -f name=^${DB_CONTAINER}$)" ]; then
    echo "Starting existing database container..."
    docker start "$DB_CONTAINER"
else
    echo "Creating and starting database container..."
    docker run -d \
        --name "$DB_CONTAINER" \
        --network "$NETWORK_NAME" \
        --restart unless-stopped \
        -e POSTGRES_DB=appdb \
        -e POSTGRES_USER=appuser \
        -e POSTGRES_PASSWORD=apppass \
        -v "$VOLUME_NAME":/var/lib/postgresql/data \
        postgres:16
fi

# Give Postgres a moment to initialize on first run
sleep 3

# Start web container if not already running
if [ "$(docker ps -aq -f name=^${WEB_CONTAINER}$)" ]; then
    echo "Starting existing web container..."
    docker start "$WEB_CONTAINER"
else
    echo "Creating and starting web container..."
    docker run -d \
        --name "$WEB_CONTAINER" \
        --network "$NETWORK_NAME" \
        --restart unless-stopped \
        -p ${APP_PORT}:5000 \
        -e DB_HOST=$DB_CONTAINER \
        -e DB_NAME=appdb \
        -e DB_USER=appuser \
        -e DB_PASS=apppass \
        "$IMAGE_NAME"
fi

echo "The app is available at http://localhost:${APP_PORT}"
