const mongoose = require("mongoose");

const linkSchema = new mongoose.Schema(
  {
    movieId: Number,
    imdbId: Number,
    tmdbId: Number,
  },
  { collection: "links" },
);

module.exports = mongoose.model("Link", linkSchema);
