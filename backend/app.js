const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const movieRoutes = require("./routes/movieRoutes");
const userRoutes = require("./routes/userRoutes");
const ratingRoutes = require("./routes/ratingRoutes");
const authRoutes = require("./routes/authRoutes");
const recommendationRoutes = require("./routes/recommendationRoutes");
const favoriteRoutes = require("./routes/favoriteRoutes");
const statisticsRoutes = require("./routes/statisticsRoutes");

const app = express();
let mongoConnection;

app.use(cors());
app.use(express.json());

app.get("/api/test", (req, res) => {
  res.json({ message: "MovieRecom API fonctionne correctement !" });
});

// Vercel may reuse a function instance; share its MongoDB connection promise.
app.use("/api", async (req, res, next) => {
  if (mongoose.connection.readyState === 1) return next();

  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is not configured");
    }
    if (!mongoConnection) {
      mongoConnection = mongoose.connect(process.env.MONGO_URI);
    }
    await mongoConnection;
    next();
  } catch (error) {
    mongoConnection = null;
    console.error("MongoDB connection failed:", error.message);
    res.status(503).json({ message: "Database connection unavailable" });
  }
});

app.use("/api/movies", movieRoutes);
app.use("/api/users", userRoutes);
app.use("/api/ratings", ratingRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/statistics", statisticsRoutes);

// Render serves the frontend from Express; Vercel serves it as static output.
const frontendBuildPath = path.join(__dirname, "../frontend/build");
app.use(express.static(frontendBuildPath));
app.get(/^(?!\/api\/).*/, (req, res, next) => {
  res.sendFile(path.join(frontendBuildPath, "index.html"), (error) => {
    if (error) next();
  });
});

module.exports = app;
