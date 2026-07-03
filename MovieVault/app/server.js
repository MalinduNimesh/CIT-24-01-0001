require("dotenv").config();
const express   = require("express");
const mongoose  = require("mongoose");
const path      = require("path");
const moviesRouter = require("./routes/movies");

const app  = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://mongodb:27017/movievault";

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/api/movies", moviesRouter);

// Serve index.html for all non-API routes
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Connect to MongoDB then start server
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => console.log(`MovieVault running at http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });
