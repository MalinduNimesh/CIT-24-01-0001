#!/bin/bash
# remove-app.sh
# Removes all containers, the custom image, the network, and the named
# volume created by this app — full reset to a clean state.

echo "Removing app..."

# Remove containers (force, in case they're still running)
docker rm -f app-web 2>/dev/null || echo "Web container already removed."
docker rm -f app-db 2>/dev/null || echo "DB container already removed."

# Remove the custom image
docker rmi app-web-image 2>/dev/null || echo "Web image already removed."

# Remove the named volume (this deletes persistent DB data)
docker volume rm app-db-data 2>/dev/null || echo "Volume already removed."

# Remove the network
docker network rm app-network 2>/dev/null || echo "Network already removed."

echo "Removed app."
