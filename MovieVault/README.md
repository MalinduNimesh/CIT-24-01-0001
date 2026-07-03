# MovieVault

A personal movie tracking web application built with Node.js, Express, and MongoDB, containerized with Docker. Submitted for CCS3308 – Virtualization and Containers, Assignment 1.

## Application Description

MovieVault lets you search for any movie using the OMDb API, rate it out of 5 stars, write a personal review, mark it as a favorite, and add it to a "Want to Watch" list. All personal data (ratings, reviews, watched dates) is stored in MongoDB and persisted in a named Docker volume, so your data survives container restarts and rebuilds.

**Features:**
- 🔍 Search movies by title via OMDb API
- 🎬 View full movie details (poster, plot, cast, runtime, IMDb rating)
- ⭐ Rate movies (1–5 stars) and write a personal review
- 📜 Watched movies list with sort (by date/rating) and filter (by min rating)
- ❤️ Favorites list
- 🔖 "Want to Watch" list
- 📈 Dashboard stats (total watched, average rating, favorites, watchlist count)
- ✏️ Edit or delete any rating

## Deployment Requirements

- Docker Engine (v20.10 or later)
- Docker Compose (optional)
- Bash shell (Linux, macOS, or WSL on Windows)
- OMDb API key (free at https://omdbapi.com/apikey.aspx)

## Network and Volume Details

| Resource | Name | Purpose |
|---|---|---|
| Network | `movie-network` | Bridge network connecting the web app and MongoDB containers |
| Volume  | `movie-db-data` | Named volume persisting MongoDB data at `/data/db` |

The web app container reaches MongoDB using the container name `mongodb` as the hostname, made possible by the shared `movie-network`.

## Container Configuration

| Setting | `movie-app` | `mongodb` |
|---|---|---|
| Image | Custom (built from Dockerfile, Node.js 20 Alpine) | `mongo:7` (Docker Hub) |
| Port | `3000:3000` | `27017` (internal only) |
| Network | `movie-network` | `movie-network` |
| Volume | None | `movie-db-data:/data/db` |
| Restart policy | `unless-stopped` | `unless-stopped` |
| Environment vars | `OMDB_API_KEY`, `MONGO_URI`, `PORT` | None required |

## Container List

| Container | Role |
|---|---|
| `movie-app` | Node.js + Express web server; serves the frontend and REST API on port 3000 |
| `mongodb` | MongoDB database; stores all user ratings, reviews, and watchlist data |

## Setup Instructions

### 1. Get an OMDb API key
Register for a free key at https://omdbapi.com/apikey.aspx and activate it via the confirmation email.

### 2. Create your .env file
```bash
cp .env.example .env
# Edit .env and replace your_omdb_api_key_here with your actual key
```

### 3. Prepare the application
```bash
./prepare-app.sh
```
Builds the Node.js Docker image and creates the `movie-network` and `movie-db-data` resources.

### 4. Start the application
```bash
./start-app.sh
```
Starts both containers. MovieVault will be available at **http://localhost:3000**.

### 5. Access via browser
Open **http://localhost:3000** in your browser.

### 6. Stop the application (data preserved)
```bash
./stop-app.sh
```

### 7. Delete all resources
```bash
./remove-app.sh
```
Removes containers, image, network, and volume (database data will be lost).

## Example Workflow

```bash
# Set up your API key
cp .env.example .env
nano .env   # add your OMDB_API_KEY

# Create application resources
./prepare-app.sh
Preparing MovieVault...
Creating network: movie-network
Creating volume: movie-db-data
Building image: movie-app-image
Preparation complete.

# Run the application
./start-app.sh
Running MovieVault...
MovieVault is running!
Access it at http://localhost:3000

# Open browser at http://localhost:3000
# Search for a movie, rate it, add a review

# Stop without losing data
./stop-app.sh
Stopping MovieVault...
MovieVault stopped. All data preserved in volume movie-db-data.

# Restart — your ratings are still there
./start-app.sh

# Full cleanup
./remove-app.sh
Removing MovieVault...
Removed MovieVault.
```

## Technologies Used

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js 20, Express 4 |
| Database | MongoDB 7 (via Mongoose ODM) |
| Movie Data | OMDb API (external REST API) |
| Containerization | Docker, Docker Compose |

## Folder Structure

```
MovieVault/
│
├── app/
│   ├── server.js          # Express app entry point
│   ├── routes/
│   │   └── movies.js      # API routes (search, rate, watched, stats)
│   ├── models/
│   │   └── Rating.js      # Mongoose schema for user ratings
│   ├── public/
│   │   ├── index.html     # Single-page frontend
│   │   ├── css/style.css  # Dark theme stylesheet
│   │   └── js/app.js      # Frontend JavaScript
│   └── package.json
│
├── Dockerfile             # Node.js container definition
├── docker-compose.yaml    # Optional Compose configuration
├── prepare-app.sh         # Build image, create network + volume
├── start-app.sh           # Start both containers
├── stop-app.sh            # Stop containers (data preserved)
├── remove-app.sh          # Remove all resources
├── .env.example           # Environment variable template
└── README.md              # This file
```
