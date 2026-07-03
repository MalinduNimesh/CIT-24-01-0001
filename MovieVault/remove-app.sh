#!/bin/bash
# remove-app.sh — Remove all MovieVault resources

echo "Removing MovieVault..."

docker rm -f movie-app 2>/dev/null || echo "movie-app already removed."
docker rm -f mongodb   2>/dev/null || echo "mongodb already removed."

docker rmi movie-app-image 2>/dev/null || echo "Image already removed."

docker volume rm movie-db-data 2>/dev/null || echo "Volume already removed."

docker network rm movie-network 2>/dev/null || echo "Network already removed."

echo "Removed MovieVault."
