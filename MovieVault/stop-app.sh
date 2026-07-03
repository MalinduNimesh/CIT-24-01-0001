#!/bin/bash
# stop-app.sh — Stop containers, preserve all data

echo "Stopping MovieVault..."

docker stop movie-app 2>/dev/null || echo "movie-app already stopped or not found."
docker stop mongodb   2>/dev/null || echo "mongodb already stopped or not found."

echo "MovieVault stopped. All data preserved in volume movie-db-data."
