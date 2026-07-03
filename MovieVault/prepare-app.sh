#!/bin/bash
# prepare-app.sh — Build the image and create network + volume

set -e

echo "Preparing MovieVault..."

# Load .env if present
if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
fi

if [ -z "$OMDB_API_KEY" ]; then
  echo "ERROR: OMDB_API_KEY is not set. Create a .env file with your key."
  echo "Example: echo 'OMDB_API_KEY=your_key_here' > .env"
  exit 1
fi

# Create network
if ! docker network inspect movie-network >/dev/null 2>&1; then
  echo "Creating network: movie-network"
  docker network create movie-network
else
  echo "Network movie-network already exists, skipping."
fi

# Create volume
if ! docker volume inspect movie-db-data >/dev/null 2>&1; then
  echo "Creating volume: movie-db-data"
  docker volume create movie-db-data
else
  echo "Volume movie-db-data already exists, skipping."
fi

# Build image
echo "Building image: movie-app-image"
docker build -t movie-app-image .

echo "Preparation complete."
