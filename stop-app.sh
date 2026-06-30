#!/bin/bash
# stop-app.sh
# Stops both containers without removing them, so the named volume
# and container configuration are preserved for a later restart.

echo "Stopping app..."

docker stop app-web 2>/dev/null || echo "Web container already stopped or not found."
docker stop app-db 2>/dev/null || echo "DB container already stopped or not found."

echo "App stopped. Data has been preserved."
