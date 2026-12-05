const express = require("express");
const router = express.Router();

const Movie = require("../models/Movie");
const Link = require("../models/Link");
const Rating = require("../models/Rating");
const Tag = require("../models/Tag");

const { verifyToken, verifyAdmin } = require("../middleware/authMiddleware");

// VALIDATION
function validateMovie(movieId, title, genres) {
  return (
    Number.isInteger(Number(movieId)) &&
    Number(movieId) > 0 &&
    typeof title === "string" &&
    title.trim().length > 0 &&
    typeof genres === "string" &&
    genres.trim().length > 0
  );
}

// GET /api/movies
// Liste des films avec pagination et recherche
router.get("/", async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const filter = {};

    if (req.query.search) {
      const search = String(req.query.search).trim();

      filter.title = {
        $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        $options: "i",
      };
    }

    if (req.query.genre) {
      filter.genres = {
        $regex: req.query.genre,
        $options: "i",
      };
    }

    const [movies, total] = await Promise.all([
      Movie.find(filter).sort({ title: 1 }).skip(skip).limit(limit),

      Movie.countDocuments(filter),
    ]);

    // Vérification du nombre réel de films dans MongoDB
    console.log("=================================");
    console.log("MOVIES COUNT FROM MONGODB:", total);
    console.log("DATABASE:", Movie.db.name);
    console.log("COLLECTION:", Movie.collection.name);
    console.log("=================================");

    res.json({
      success: true,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      movies,
    });
  } catch (error) {
    console.error("Erreur récupération films:", error.message);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// GET /api/movies/genres
// Liste des genres disponibles
router.get("/genres", async (req, res) => {
  try {
    const movies = await Movie.find(
      {},
      {
        genres: 1,
        _id: 0,
      },
    );

    const genres = [
      ...new Set(
        movies.flatMap((movie) =>
          (movie.genres || "")
            .split("|")
            .filter((genre) => genre && genre !== "(no genres listed)"),
        ),
      ),
    ].sort();

    res.json({
      success: true,
      genres,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// POST /api/movies
// Ajouter un film (ADMIN uniquement)
router.post("/", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { movieId, title, genres } = req.body;

    if (!validateMovie(movieId, title, genres)) {
      return res.status(400).json({
        success: false,
        message: "Veuillez fournir des informations valides.",
      });
    }

    const existingMovie = await Movie.findOne({
      movieId: Number(movieId),
    });

    if (existingMovie) {
      return res.status(409).json({
        success: false,
        message: "Cet identifiant existe déjà.",
      });
    }

    const movie = await Movie.create({
      movieId: Number(movieId),
      title: title.trim(),
      genres: genres.trim(),
    });

    res.status(201).json({
      success: true,
      message: "Film ajouté avec succès.",
      movie,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// PUT /api/movies/:movieId
// Modifier un film (ADMIN uniquement)
router.put("/:movieId", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const movieId = Number(req.params.movieId);
    const { title, genres } = req.body;

    if (!Number.isInteger(movieId) || movieId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Identifiant invalide.",
      });
    }

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof genres !== "string" ||
      !genres.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Le titre et les genres sont obligatoires.",
      });
    }

    const movie = await Movie.findOneAndUpdate(
      { movieId },
      {
        $set: {
          title: title.trim(),
          genres: genres.trim(),
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: "Film introuvable.",
      });
    }

    res.json({
      success: true,
      message: "Film modifié avec succès.",
      movie,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// DELETE /api/movies/:movieId
// Supprimer un film (ADMIN uniquement)
router.delete("/:movieId", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const movieId = Number(req.params.movieId);

    if (!Number.isInteger(movieId) || movieId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Identifiant invalide.",
      });
    }

    const movie = await Movie.findOneAndDelete({ movieId });

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: "Film introuvable.",
      });
    }

    await Promise.all([
      Link.deleteMany({ movieId }),
      Rating.deleteMany({ movieId }),
      Tag.deleteMany({ movieId }),
    ]);

    res.json({
      success: true,
      message: "Film et données associées supprimés.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// GET /api/movies/:movieId
// Détails complets d'un film
router.get("/:movieId", async (req, res) => {
  try {
    const movieId = Number(req.params.movieId);

    if (!Number.isInteger(movieId) || movieId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Identifiant invalide.",
      });
    }

    const movie = await Movie.findOne({ movieId });

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: "Film introuvable.",
      });
    }

    const [link, ratings, tags] = await Promise.all([
      Link.findOne({ movieId }),
      Rating.find({ movieId }).select("userId rating timestamp"),
      Tag.find({ movieId }).select("userId tag timestamp"),
    ]);

    const averageRating = ratings.length
      ? ratings.reduce((sum, item) => sum + item.rating, 0) / ratings.length
      : 0;

    res.json({
      success: true,
      movie,
      link,
      statistics: {
        averageRating: Number(averageRating.toFixed(2)),
        totalRatings: ratings.length,
      },
      ratings,
      tags,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
