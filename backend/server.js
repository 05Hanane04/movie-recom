const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const movieRoutes = require("./routes/movieRoutes");
const userRoutes = require("./routes/userRoutes");
const ratingRoutes = require("./routes/ratingRoutes");
const authRoutes = require("./routes/authRoutes");
const recommendationRoutes = require("./routes/recommendationRoutes");
const favoriteRoutes = require("./routes/favoriteRoutes");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Route de test
app.get("/api/test", (req, res) => {
  res.json({
    message: "MovieRecom API fonctionne correctement !",
  });
});

// Routes API
app.use("/api/movies", movieRoutes);
app.use("/api/users", userRoutes);
app.use("/api/ratings", ratingRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/favorites", favoriteRoutes);

// Connexion MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connecté avec succès !");

    app.listen(process.env.PORT, () => {
      console.log(`Serveur démarré sur http://localhost:${process.env.PORT}`);
    });
  })
  .catch((error) => {
    console.error("Erreur de connexion MongoDB :", error.message);
  });
