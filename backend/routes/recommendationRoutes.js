const express = require("express");
const router = express.Router();

const Rating = require("../models/Rating");
const Movie = require("../models/Movie");

// GET /api/recommendations/:userId
// Générer des recommandations pour un utilisateur du dataset
router.get("/:userId", async (req, res) => {
  try {
    const userId = Number(req.params.userId);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Identifiant utilisateur invalide.",
      });
    }

    // 1. Récupérer les notes de l'utilisateur sélectionné
    const userRatings = await Rating.find({ userId }).lean();

    if (userRatings.length === 0) {
      return res.json({
        success: true,
        userId,
        method: "popular",
        message: "Aucune évaluation trouvée. Voici les films les mieux notés.",
        recommendations: await getPopularMovies([]),
      });
    }

    const ratedMovieIds = userRatings.map((item) => item.movieId);

    const userRatingMap = new Map(
      userRatings.map((item) => [item.movieId, item.rating]),
    );

    // 2. Trouver les autres utilisateurs ayant noté les mêmes films
    const relatedRatings = await Rating.find({
      movieId: { $in: ratedMovieIds },
      userId: { $ne: userId },
    }).lean();

    const otherUsers = new Map();

    relatedRatings.forEach((item) => {
      if (!otherUsers.has(item.userId)) {
        otherUsers.set(item.userId, new Map());
      }

      otherUsers.get(item.userId).set(item.movieId, item.rating);
    });

    // 3. Calculer la similarité entre les utilisateurs
    function pearsonSimilarity(ratingsA, ratingsB) {
      const commonMovies = [...ratingsA.keys()].filter((movieId) =>
        ratingsB.has(movieId),
      );

      if (commonMovies.length < 2) {
        return 0;
      }

      const valuesA = commonMovies.map((id) => ratingsA.get(id));
      const valuesB = commonMovies.map((id) => ratingsB.get(id));

      const averageA =
        valuesA.reduce((sum, value) => sum + value, 0) / valuesA.length;

      const averageB =
        valuesB.reduce((sum, value) => sum + value, 0) / valuesB.length;

      let numerator = 0;
      let denominatorA = 0;
      let denominatorB = 0;

      commonMovies.forEach((id) => {
        const differenceA = ratingsA.get(id) - averageA;
        const differenceB = ratingsB.get(id) - averageB;

        numerator += differenceA * differenceB;
        denominatorA += differenceA ** 2;
        denominatorB += differenceB ** 2;
      });

      const denominator = Math.sqrt(denominatorA * denominatorB);

      return denominator === 0 ? 0 : numerator / denominator;
    }

    const similarUsers = [];

    otherUsers.forEach((ratings, otherUserId) => {
      const similarity = pearsonSimilarity(userRatingMap, ratings);

      if (similarity > 0) {
        similarUsers.push({
          userId: otherUserId,
          similarity,
        });
      }
    });

    // Garder les 50 utilisateurs les plus similaires
    similarUsers.sort((a, b) => b.similarity - a.similarity);

    const selectedUsers = similarUsers.slice(0, 50);

    // 4. Si aucun utilisateur similaire n'est trouvé
    if (selectedUsers.length === 0) {
      return res.json({
        success: true,
        userId,
        method: "popular",
        message: "Voici des films populaires correspondant au catalogue.",
        recommendations: await getPopularMovies(ratedMovieIds),
      });
    }

    // 5. Récupérer les notes des utilisateurs similaires
    const similarUserIds = selectedUsers.map((item) => item.userId);

    const neighborsRatings = await Rating.find({
      userId: { $in: similarUserIds },
      movieId: { $nin: ratedMovieIds },
    }).lean();

    const similarityMap = new Map(
      selectedUsers.map((item) => [item.userId, item.similarity]),
    );

    // 6. Calculer un score prédit pour chaque film non encore noté
    const predictions = new Map();

    neighborsRatings.forEach((item) => {
      const similarity = similarityMap.get(item.userId);

      if (!predictions.has(item.movieId)) {
        predictions.set(item.movieId, {
          weightedScore: 0,
          totalWeight: 0,
          contributors: 0,
        });
      }

      const prediction = predictions.get(item.movieId);

      prediction.weightedScore += similarity * item.rating;
      prediction.totalWeight += Math.abs(similarity);
      prediction.contributors += 1;
    });

    const rankedMovies = [...predictions.entries()]
      .map(([movieId, data]) => ({
        movieId,
        score: data.totalWeight ? data.weightedScore / data.totalWeight : 0,
        contributors: data.contributors,
      }))
      .filter((item) => item.contributors >= 2)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);

    // 7. Si les données ne suffisent pas, compléter avec les films populaires
    if (rankedMovies.length === 0) {
      return res.json({
        success: true,
        userId,
        method: "popular",
        message: "Voici des films populaires à découvrir.",
        recommendations: await getPopularMovies(ratedMovieIds),
      });
    }

    const movies = await Movie.find({
      movieId: {
        $in: rankedMovies.map((item) => item.movieId),
      },
    }).lean();

    const movieMap = new Map(movies.map((movie) => [movie.movieId, movie]));

    const recommendations = rankedMovies
      .map((item) => {
        const movie = movieMap.get(item.movieId);

        if (!movie) return null;

        return {
          ...movie,
          predictedRating: Number(item.score.toFixed(2)),
          contributors: item.contributors,
        };
      })
      .filter(Boolean);

    res.json({
      success: true,
      userId,
      method: "collaborative",
      similarUsers: selectedUsers.length,
      recommendations,
    });
  } catch (error) {
    console.error("Recommendation error:", error);

    res.status(500).json({
      success: false,
      message: "Erreur lors de la génération des recommandations.",
      error: error.message,
    });
  }
});

// Recommandations de secours : films les mieux notés
async function getPopularMovies(excludedMovieIds) {
  const popularMovies = await Rating.aggregate([
    {
      $match: {
        movieId: { $nin: excludedMovieIds },
      },
    },
    {
      $group: {
        _id: "$movieId",
        averageRating: { $avg: "$rating" },
        totalRatings: { $sum: 1 },
      },
    },
    {
      $match: {
        totalRatings: { $gte: 5 },
      },
    },
    {
      $sort: {
        averageRating: -1,
        totalRatings: -1,
      },
    },
    {
      $limit: 12,
    },
  ]);

  const movies = await Movie.find({
    movieId: {
      $in: popularMovies.map((item) => item._id),
    },
  }).lean();

  const movieMap = new Map(movies.map((movie) => [movie.movieId, movie]));

  return popularMovies
    .map((item) => {
      const movie = movieMap.get(item._id);

      if (!movie) return null;

      return {
        ...movie,
        predictedRating: Number(item.averageRating.toFixed(2)),
        contributors: item.totalRatings,
      };
    })
    .filter(Boolean);
}

module.exports = router;
