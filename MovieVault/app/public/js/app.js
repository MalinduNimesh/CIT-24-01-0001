/* ── State ── */
let selectedRating = 0;
let currentMovie   = null;

/* ── Utils ── */
const $  = id => document.getElementById(id);
const qs = s  => document.querySelector(s);

function showToast(msg, error = false) {
  const t = $("toast");
  t.textContent = msg;
  t.className = "toast" + (error ? " error" : "");
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 3000);
}

function stars(n, max = 5) {
  return "★".repeat(n) + "☆".repeat(max - n);
}

/* ── Navigation ── */
document.querySelectorAll(".nav-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    btn.classList.add("active");
    $(btn.dataset.page).classList.add("active");
    if (btn.dataset.page === "page-watched")    loadWatched();
    if (btn.dataset.page === "page-favorites")  loadFavorites();
    if (btn.dataset.page === "page-watchlist")  loadWatchlist();
    if (btn.dataset.page === "page-search")     loadStats();
  });
});

/* ── Stats ── */
async function loadStats() {
  const r = await fetch("/api/movies/stats").then(r => r.json());
  $("stat-total").textContent    = r.total;
  $("stat-avg").textContent      = r.avgRating || "—";
  $("stat-fav").textContent      = r.favorites;
  $("stat-watchlist").textContent = r.watchlist;
}

/* ── Search ── */
$("search-btn").addEventListener("click", doSearch);
$("search-input").addEventListener("keydown", e => { if (e.key === "Enter") doSearch(); });

async function doSearch() {
  const q = $("search-input").value.trim();
  if (!q) return;
  $("search-results").innerHTML = '<div class="empty">Searching...</div>';
  const { results, error } = await fetch(`/api/movies/search?q=${encodeURIComponent(q)}`).then(r => r.json());
  if (error || !results.length) {
    $("search-results").innerHTML = `<div class="empty">${error || "No results found."}</div>`;
    return;
  }
  $("search-results").innerHTML = "";
  const grid = document.createElement("div");
  grid.className = "movie-grid";
  results.forEach(m => {
    const card = document.createElement("div");
    card.className = "movie-card";
    card.innerHTML = `
      <img src="${m.Poster !== "N/A" ? m.Poster : "https://via.placeholder.com/150x225?text=No+Poster"}" alt="${m.Title}">
      <div class="card-info">
        <div class="card-title">${m.Title}</div>
        <div class="card-year">${m.Year}</div>
      </div>`;
    card.addEventListener("click", () => openModal(m.imdbID));
    grid.appendChild(card);
  });
  $("search-results").appendChild(grid);
}

/* ── Modal ── */
async function openModal(imdbId) {
  const overlay = $("modal-overlay");
  $("modal-content").innerHTML = '<div class="empty">Loading...</div>';
  overlay.classList.add("open");

  const { movie, saved } = await fetch(`/api/movies/details/${imdbId}`).then(r => r.json());
  currentMovie = movie;
  selectedRating = saved ? saved.rating : 0;

  $("modal-content").innerHTML = `
    <button class="modal-close" id="modal-close-btn">✕</button>
    <div class="modal-body">
      <img class="modal-poster" src="${movie.Poster !== "N/A" ? movie.Poster : "https://via.placeholder.com/160x240?text=No+Poster"}" alt="${movie.Title}">
      <div class="modal-info">
        <div class="modal-title">${movie.Title}</div>
        <div class="modal-meta">
          📅 ${movie.Year} &nbsp;|&nbsp; 🎭 ${movie.Genre}<br>
          🎬 ${movie.Director}<br>
          🎤 ${movie.Actors}<br>
          ⏱ ${movie.Runtime}
        </div>
        <span class="imdb-badge">IMDb ${movie.imdbRating}</span>
        <div class="modal-plot">${movie.Plot}</div>

        <label>Your Rating</label>
        <div class="star-row" id="star-row">
          ${[1,2,3,4,5].map(i => `<span class="star ${i <= selectedRating ? "on" : ""}" data-v="${i}">★</span>`).join("")}
        </div>

        <label>Date Watched</label>
        <input type="date" id="watch-date" value="${saved ? saved.watchedDate : new Date().toISOString().slice(0,10)}">

        <label>Personal Review (optional)</label>
        <textarea id="review-text" placeholder="What did you think?">${saved ? saved.review : ""}</textarea>

        <div class="checkbox-row">
          <label><input type="checkbox" id="chk-fav" ${saved?.favorite ? "checked" : ""}> ⭐ Favorite</label>
          <label><input type="checkbox" id="chk-wtw" ${saved?.wantToWatch ? "checked" : ""}> 🔖 Want to Watch</label>
        </div>

        <div style="display:flex;gap:10px;margin-top:16px;">
          <button class="btn btn-primary" id="save-btn">Save</button>
          ${saved ? `<button class="btn btn-danger" id="delete-btn">Delete</button>` : ""}
        </div>
      </div>
    </div>`;

  // Star interaction
  const starEls = document.querySelectorAll(".star");
  starEls.forEach(s => {
    s.addEventListener("mouseover", () => starEls.forEach(x => x.classList.toggle("on", x.dataset.v <= s.dataset.v)));
    s.addEventListener("mouseout",  () => starEls.forEach(x => x.classList.toggle("on", x.dataset.v <= selectedRating)));
    s.addEventListener("click",     () => { selectedRating = Number(s.dataset.v); starEls.forEach(x => x.classList.toggle("on", x.dataset.v <= selectedRating)); });
  });

  $("modal-close-btn").addEventListener("click", closeModal);
  $("save-btn").addEventListener("click", saveRating);
  if ($("delete-btn")) $("delete-btn").addEventListener("click", deleteRating);
}

function closeModal() { $("modal-overlay").classList.remove("open"); currentMovie = null; }
$("modal-overlay").addEventListener("click", e => { if (e.target === $("modal-overlay")) closeModal(); });

async function saveRating() {
  if (!selectedRating) return showToast("Please select a star rating first.", true);
  const body = {
    movieId:    currentMovie.imdbID,
    title:      currentMovie.Title,
    year:       currentMovie.Year,
    poster:     currentMovie.Poster,
    genre:      currentMovie.Genre,
    director:   currentMovie.Director,
    imdbRating: currentMovie.imdbRating,
    rating:     selectedRating,
    review:     $("review-text").value.trim(),
    watchedDate: $("watch-date").value,
    favorite:   $("chk-fav").checked,
    wantToWatch: $("chk-wtw").checked,
  };
  const r = await fetch("/api/movies/rate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(r => r.json());
  if (r.success) { showToast("Saved!"); closeModal(); loadStats(); }
  else showToast("Error saving.", true);
}

async function deleteRating() {
  await fetch(`/api/movies/rate/${currentMovie.imdbID}`, { method: "DELETE" });
  showToast("Removed from your list.");
  closeModal();
  loadStats();
}

/* ── Watched list ── */
async function loadWatched() {
  const sort      = $("sort-select").value;
  const minRating = $("rating-filter").value;
  const { movies } = await fetch(`/api/movies/watched?sort=${sort}&minRating=${minRating}`).then(r => r.json());
  renderWatchedList("watched-list", movies, true);
}
$("sort-select").addEventListener("change", loadWatched);
$("rating-filter").addEventListener("change", loadWatched);

/* ── Favorites ── */
async function loadFavorites() {
  const { movies } = await fetch("/api/movies/favorites").then(r => r.json());
  renderWatchedList("favorites-list", movies, false);
}

/* ── Watchlist ── */
async function loadWatchlist() {
  const { movies } = await fetch("/api/movies/watchlist").then(r => r.json());
  renderWatchedList("watchlist-list", movies, false);
}

/* ── Shared renderer ── */
function renderWatchedList(containerId, movies, showFavBadge) {
  const el = $(containerId);
  if (!movies.length) { el.innerHTML = '<div class="empty">Nothing here yet.</div>'; return; }
  el.innerHTML = movies.map(m => `
    <div class="watched-card">
      <img src="${m.poster !== "N/A" ? m.poster : "https://via.placeholder.com/60x90?text=?"}" alt="${m.title}">
      <div class="watched-info">
        <div class="watched-title">${m.title} ${showFavBadge && m.favorite ? '<span class="fav-badge">⭐ Favorite</span>' : ""}</div>
        <div class="watched-meta">${m.year} &nbsp;|&nbsp; ${m.genre} &nbsp;|&nbsp; IMDb ${m.imdbRating} &nbsp;|&nbsp; Watched ${m.watchedDate}</div>
        <div style="color:var(--primary);margin-top:4px;">${stars(m.rating)}</div>
        ${m.review ? `<div class="watched-review">"${m.review}"</div>` : ""}
        <div class="watched-actions">
          <button class="btn btn-ghost" style="font-size:12px;padding:6px 12px;" onclick="openModal('${m.movieId}')">Edit</button>
          <button class="btn btn-danger" style="font-size:12px;padding:6px 12px;" onclick="quickDelete('${m.movieId}','${containerId}')">Delete</button>
        </div>
      </div>
    </div>`).join("");
}

async function quickDelete(movieId, containerId) {
  await fetch(`/api/movies/rate/${movieId}`, { method: "DELETE" });
  showToast("Removed.");
  loadStats();
  if (containerId === "watched-list")   loadWatched();
  if (containerId === "favorites-list") loadFavorites();
  if (containerId === "watchlist-list") loadWatchlist();
}

/* ── Init ── */
loadStats();
