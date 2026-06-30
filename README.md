# Dockerized Flask + PostgreSQL Visit Counter

A simple two-service Docker application demonstrating container orchestration, networking, and persistent storage. Submitted for CCS3308 - Virtualization and Containers, Assignment 1.

## Deployment Requirements

The following software must be installed on the host machine:

- Docker Engine (version 20.10 or later)
- Docker Compose (optional, only required if using `docker-compose.yaml` instead of the bash scripts)
- Bash shell (Linux, macOS, or WSL on Windows)

## Application Description

This is a Docker Guestbook application, built primarily to demonstrate Docker containerization, networking, and persistent storage rather than to showcase complex application functionality. Visitors can submit their name and a short message through a web form. The Flask application writes each submission to a `messages` table in PostgreSQL and displays all past messages in reverse chronological order. Because the messages are stored in PostgreSQL and the PostgreSQL data directory is backed by a named Docker volume, all guestbook entries survive container restarts and even container removal/recreation (as long as the volume itself is not deleted).

## Network and Volume Details

**Network:** `app-network`
A user-defined bridge network created by `prepare-app.sh`. Both the `app-web` and `app-db` containers are attached to this network, allowing the web container to reach the database container by its container name (`app-db`) instead of an IP address.

**Volume:** `app-db-data`
A named Docker volume created by `prepare-app.sh` and mounted into the PostgreSQL container at `/var/lib/postgresql/data`. This is where PostgreSQL stores all of its actual data files, so the volume is what makes the visit count persistent across container stop/start/remove cycles.

## Container Configuration

| Setting | Web container (`app-web`) | DB container (`app-db`) |
|---|---|---|
| Base image | Custom (built from `Dockerfile`, Python 3.12-slim) | `postgres:16` (official Docker Hub image) |
| Port mapping | `5000:5000` | Not published externally (only reachable via the network) |
| Network | `app-network` | `app-network` |
| Volume | None | `app-db-data` mounted at `/var/lib/postgresql/data` |
| Restart policy | `unless-stopped` | `unless-stopped` |
| Environment variables | `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS` | `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` |

The web container reads its database connection details from environment variables, so the credentials are configured at container start time rather than hardcoded into the application.

## Container List

| Container | Role |
|---|---|
| `app-web` | Flask web application; serves the visit counter page on port 5000 |
| `app-db` | PostgreSQL database; stores visit records in the `visits` table |

## Instructions

### Prepare the application
Builds the custom web image and creates the network and volume.
```bash
./prepare-app.sh
```

### Run the application
Starts both containers, connected to each other via the network.
```bash
./start-app.sh
```

### Access the application
Open a web browser and navigate to:
```
http://localhost:5000
```

### Pause the application
Stops both containers without deleting them or their data.
```bash
./stop-app.sh
```
### Test persistence
Stop and restart the app, then refresh the browser — your previously posted messages should still be there:
```bash
./stop-app.sh
./start-app.sh
```

### Delete the application
Removes all containers, the custom image, the network, and the volume. This resets everything to a clean state and deletes the stored visit count.
```bash
./remove-app.sh
```

## Example Workflow

```bash
# Create application resources
./prepare-app.sh
Preparing app...
Creating network: app-network
Creating volume: app-db-data
Building image: app-web-image
Preparation complete.

# Run the application
./start-app.sh
Running app...
Creating and starting database container...
Creating and starting web container...
The app is available at http://localhost:5000

# Open a web browser and interact with the application
# (visit http://localhost:5000, submit a message via the form, refresh to see it appear)

# Pause the application
./stop-app.sh
Stopping app...
App stopped. Data has been preserved.

# Delete all application resources
./remove-app.sh
Removing app...
Removed app.
```

## Notes

- A `docker-compose.yaml` file is also included as an alternative way to run the same setup with `docker compose up -d`, but the primary submission workflow uses the four bash scripts as required by the assignment brief.
- The PostgreSQL container takes a few seconds to initialize on its very first run. `start-app.sh` includes a short delay to account for this; if the web container shows a connection error on the very first run, simply refreshing the browser after a few seconds resolves it.
