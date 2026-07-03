const express = require("express");
const axios   = require("axios");
const Rating  = require("../models/Rating");
const router  = express.Router();

const OMDB = "https://www.omdbapi.com";

// Search movies
router.get("/search", async (req, res) => {
  const { q } = req.query;
  if (!q) return res.json({ results: [] });
  try {
    const { data } = await axios.get(OMDB, {
      params: { apikey: process.env.OMDB_API_KEY, s: q, type: "movie" }
    });
    res.json({ results: data.Search || [], error: data.Error || null });
  } catch (e) {
    res.status(500).json({ error: "Search failed" });
  }
});

// Movie details
router.get("/details/:id", async (req, res) => {
  try {
    const { data } = await axios.get(OMDB, {
      params: { apikey: process.env.OMDB_API_KEY, i: req.params.id, plot: "full" }
    });
    const saved = await Rating.findOne({ movieId: req.params.id });
    res.json({ movie: data, saved: saved || null });
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch details" });
  }
});

// Save / update rating
router.post("/rate", async (req, res) => {
  const { movieId, title, year, poster, genre, director, imdbRating,
          rating, review, watchedDate, favorite, wantToWatch } = req.body;
  try {
    const doc = await Rating.findOneAndUpdate(
      { movieId },
      { title, year, poster, genre, director, imdbRating,
        rating, review, watchedDate, favorite, wantToWatch },
      { upsert: true, new: true }
    );
    res.json({ success: true, doc });
  } catch (e) {
    res.status(500).json({ error: "Failed to save rating" });
  }
});

// Get all watched movies
router.get("/watched", async (req, res) => {
  try {
    const { sort, minRating, genre } = req.query;
    let query = Rating.find({ wantToWatch: { $ne: true } });
    if (minRating)  query = query.where("rating").gte(Number(minRating));
    if (sort === "date")   query = query.sort({ watchedDate: -1 });
    else if (sort === "rating") query = query.sort({ rating: -1 });
    else query = query.sort({ createdAt: -1 });
    const movies = await query.exec();
    res.json({ movies });
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch watched list" });
  }
});

// Get favorites
router.get("/favorites", async (req, res) => {
  try {
    const movies = await Rating.find({ favorite: true }).sort({ rating: -1 });
    res.json({ movies });
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch favorites" });
  }
});

// Get want-to-watch list
router.get("/watchlist", async (req, res) => {
  try {
    const movies = await Rating.find({ wantToWatch: true }).sort({ createdAt: -1 });
    res.json({ movies });
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch watchlist" });
  }
});

// Stats
router.get("/stats", async (req, res) => {
  try {
    const all      = await Rating.find({ wantToWatch: { $ne: true } });
    const total    = all.length;
    const avgRating = total ? (all.reduce((s, m) => s + m.rating, 0) / total).toFixed(1) : 0;
    const favorites = await Rating.countDocuments({ favorite: true });
    const watchlist = await Rating.countDocuments({ wantToWatch: true });
    res.json({ total, avgRating, favorites, watchlist });
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

// Delete rating
router.delete("/rate/:id", async (req, res) => {
  try {
    await Rating.findOneAndDelete({ movieId: req.params.id });
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: "Failed to delete" });
  }
});

module.exports = router;
