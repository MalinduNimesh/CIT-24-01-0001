#!/bin/bash
# start-app.sh — Start MongoDB and the web app

set -e

# Load .env
if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
fi

echo "Running MovieVault..."

# Start MongoDB
if [ "$(docker ps -aq -f name=^mongodb$)" ]; then
  echo "Starting existing MongoDB container..."
  docker start mongodb
else
  echo "Creating and starting MongoDB container..."
  docker run -d \
    --name mongodb \
    --network movie-network \
    --restart unless-stopped \
    -v movie-db-data:/data/db \
    mongo:7
fi

# Wait for MongoDB to be ready
echo "Waiting for MongoDB to be ready..."
sleep 5

# Start web app
if [ "$(docker ps -aq -f name=^movie-app$)" ]; then
  echo "Starting existing movie-app container..."
  docker start movie-app
else
  echo "Creating and starting movie-app container..."
  docker run -d \
    --name movie-app \
    --network movie-network \
    --restart unless-stopped \
    -p 3001:3000 \
    -e OMDB_API_KEY=$OMDB_API_KEY \
    -e MONGO_URI=mongodb://mongodb:27017/movievault \
    -e PORT=3000 \
    movie-app-image
fi

echo ""
echo "MovieVault is running!"
echo "Access it at http://localhost:3001"
