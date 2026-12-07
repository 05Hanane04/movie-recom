
const express = require("express");
const router = express.Router();

const Movie = require("../models/Movie");
const User = require("../models/User");
const Rating = require("../models/Rating");

// GET /api/statistics
router.get("/", async (req, res) => {
  try {
    // 1. Nombre total de films
    const totalMovies = await Movie.countDocuments();

    // 2. Nombre total d'utilisateurs
    const totalUsers = await User.countDocuments();

    // 3. Nombre total d'évaluations
    const totalRatings = await Rating.countDocuments();

    // 4. Genres les plus populaires
    const popularGenres = await Movie.aggregate([
      {
        $project: {
          genresArray: { $split: ["$genres", "|"] }
        }
      },
      {
        $unwind: "$genresArray"
      },
      {
        $match: {
          genresArray: {
            $nin: ["", "(no genres listed)"]
          }
        }
      },
      {
        $group: {
          _id: "$genresArray",
          total: { $sum: 1 }
        }
      },
      {
        $sort: { total: -1 }
      },
      {
        $limit: 5
      },
      {
        $project: {
          _id: 0,
          genre: "$_id",
          total: 1
        }
      }
    ]);

    // 5. Films les mieux notés
    const topRatedMovies = await Rating.aggregate([
      {
        $group: {
          _id: "$movieId",
          averageRating: { $avg: "$rating" },
          totalRatings: { $sum: 1 }
        }
      },
      {
        $sort: {
          averageRating: -1,
          totalRatings: -1
        }
      },
      {
        $limit: 10
      },
      {
        $lookup: {
          from: "movies",
          localField: "_id",
          foreignField: "movieId",
          as: "movie"
        }
      },
      {
        $unwind: "$movie"
      },
      {
        $project: {
          _id: 0,
          movieId: "$_id",
          title: "$movie.title",
          genres: "$movie.genres",
          averageRating: { $round: ["$averageRating", 2] },
          totalRatings: 1
        }
      }
    ]);

    // Réponse JSON
    res.status(200).json({
      success: true,
      statistics: {
        totalMovies,
        totalUsers,
        totalRatings,
        popularGenres,
        topRatedMovies
      }
    });

  } catch (error) {
    console.error("Erreur statistiques :", error);

    res.status(500).json({
      success: false,
      message: "Erreur lors du chargement des statistiques."
    });
  }
});

module.exports = router;
