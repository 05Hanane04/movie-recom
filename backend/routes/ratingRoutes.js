const express = require("express");
const router = express.Router();

const Rating = require("../models/Rating");
const Movie = require("../models/Movie");

// GET /api/ratings/users
// Récupérer les utilisateurs présents dans les évaluations
router.get("/users", async (req, res) => {
  try {
    const userIds = await Rating.distinct("userId");

    const users = userIds.sort((a, b) => a - b).map((userId) => ({ userId }));

    res.json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// GET /api/ratings/user/:userId/movies
// Récupérer tous les films avec la note de l'utilisateur sélectionné
router.get("/user/:userId/movies", async (req, res) => {
  try {
    const userId = Number(req.params.userId);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Identifiant utilisateur invalide",
      });
    }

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

    const [movies, total] = await Promise.all([
      Movie.aggregate([
        { $match: filter },
        { $sort: { title: 1 } },
        { $skip: skip },
        { $limit: limit },
        {
          $lookup: {
            from: "ratings",
            let: { movieId: "$movieId" },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [
                      { $eq: ["$movieId", "$$movieId"] },
                      { $eq: ["$userId", userId] },
                    ],
                  },
                },
              },
            ],
            as: "userRatings",
          },
        },
        {
          $addFields: {
            userRating: {
              $ifNull: [
                { $arrayElemAt: ["$userRatings.rating", 0] },
                null,
              ],
            },
          },
        },
        { $project: { userRatings: 0 } },
      ]),

      Movie.countDocuments(filter),
    ]);

    res.json({
      success: true,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      movies,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});


// GET /api/ratings/user/:userId
// Récupérer les évaluations avec les informations des films
router.get("/user/:userId", async (req, res) => {
  try {
    const userId = Number(req.params.userId);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Identifiant utilisateur invalide",
      });
    }

    const ratings = await Rating.find({ userId })
      .sort({ timestamp: -1 })
      .lean();

    const movieIds = ratings.map((item) => item.movieId);

    const movies = await Movie.find({
      movieId: { $in: movieIds },
    }).lean();

    const movieMap = new Map(movies.map((movie) => [movie.movieId, movie]));

    const ratingsWithMovies = ratings.map((item) => ({
      ...item,
      movie: movieMap.get(item.movieId) || null,
    }));

    res.json({
      success: true,
      count: ratingsWithMovies.length,
      ratings: ratingsWithMovies,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// POST /api/ratings
// Ajouter une évaluation
router.post("/", async (req, res) => {
  try {
    const { userId, movieId, rating } = req.body;

    if (
      !Number.isInteger(userId) ||
      userId <= 0 ||
      !Number.isInteger(movieId) ||
      movieId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "userId et movieId doivent être des entiers positifs",
      });
    }

    if (
      typeof rating !== "number" ||
      rating < 0.5 ||
      rating > 5 ||
      rating * 2 !== Math.round(rating * 2)
    ) {
      return res.status(400).json({
        success: false,
        message: "La note doit être comprise entre 0.5 et 5, par pas de 0.5",
      });
    }

    const movieExists = await Movie.exists({ movieId });

    if (!movieExists) {
      return res.status(404).json({
        success: false,
        message: "Film introuvable",
      });
    }

    const existingRating = await Rating.findOne({ userId, movieId });

    if (existingRating) {
      return res.status(409).json({
        success: false,
        message:
          "Cet utilisateur a déjà évalué ce film. Utilisez la modification.",
      });
    }

    const newRating = await Rating.create({
      userId,
      movieId,
      rating,
      timestamp: Math.floor(Date.now() / 1000),
    });

    res.status(201).json({
      success: true,
      message: "Évaluation ajoutée avec succès",
      rating: newRating,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// PUT /api/ratings/:userId/:movieId
// Modifier une évaluation
router.put("/:userId/:movieId", async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    const movieId = Number(req.params.movieId);
    const { rating } = req.body;

    if (
      !Number.isInteger(userId) ||
      userId <= 0 ||
      !Number.isInteger(movieId) ||
      movieId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Identifiants invalides",
      });
    }

    if (
      typeof rating !== "number" ||
      rating < 0.5 ||
      rating > 5 ||
      rating * 2 !== Math.round(rating * 2)
    ) {
      return res.status(400).json({
        success: false,
        message: "La note doit être comprise entre 0.5 et 5, par pas de 0.5",
      });
    }

    const updatedRating = await Rating.findOneAndUpdate(
      { userId, movieId },
      {
        $set: {
          rating,
          timestamp: Math.floor(Date.now() / 1000),
        },
      },
      { new: true, runValidators: true },
    );

    if (!updatedRating) {
      return res.status(404).json({
        success: false,
        message: "Évaluation introuvable",
      });
    }

    res.json({
      success: true,
      message: "Évaluation modifiée avec succès",
      rating: updatedRating,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// DELETE /api/ratings/:userId/:movieId
// Supprimer une évaluation
router.delete("/:userId/:movieId", async (req, res) => {
  try {
    const userId = Number(req.params.userId);
    const movieId = Number(req.params.movieId);

    if (
      !Number.isInteger(userId) ||
      userId <= 0 ||
      !Number.isInteger(movieId) ||
      movieId <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Identifiants invalides",
      });
    }

    const deletedRating = await Rating.findOneAndDelete({
      userId,
      movieId,
    });

    if (!deletedRating) {
      return res.status(404).json({
        success: false,
        message: "Évaluation introuvable",
      });
    }

    res.json({
      success: true,
      message: "Évaluation supprimée avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
