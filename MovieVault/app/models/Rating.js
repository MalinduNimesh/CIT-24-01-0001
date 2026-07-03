const mongoose = require("mongoose");

const ratingSchema = new mongoose.Schema({
  movieId:     { type: String, required: true, unique: true },
  title:       { type: String, required: true },
  year:        { type: String },
  poster:      { type: String },
  genre:       { type: String },
  director:    { type: String },
  imdbRating:  { type: String },
  rating:      { type: Number, required: true, min: 1, max: 5 },
  review:      { type: String, default: "" },
  watchedDate: { type: String, required: true },
  favorite:    { type: Boolean, default: false },
  wantToWatch: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model("Rating", ratingSchema);
