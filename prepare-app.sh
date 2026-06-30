#!/bin/bash
# prepare-app.sh
# Builds the custom web image and creates the network + named volume.

set -e

IMAGE_NAME="app-web-image"
NETWORK_NAME="app-network"
VOLUME_NAME="app-db-data"

echo "Preparing app..."

# Create the Docker network if it doesn't already exist
if ! docker network inspect "$NETWORK_NAME" >/dev/null 2>&1; then
    echo "Creating network: $NETWORK_NAME"
    docker network create "$NETWORK_NAME"
else
    echo "Network $NETWORK_NAME already exists, skipping."
fi

# Create the named volume if it doesn't already exist
if ! docker volume inspect "$VOLUME_NAME" >/dev/null 2>&1; then
    echo "Creating volume: $VOLUME_NAME"
    docker volume create "$VOLUME_NAME"
else
    echo "Volume $VOLUME_NAME already exists, skipping."
fi

# Build the custom Flask web app image
echo "Building image: $IMAGE_NAME"
docker build -t "$IMAGE_NAME" .

echo "Preparation complete."
