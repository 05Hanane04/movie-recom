const express = require("express");

const User = require("../models/User");
const { verifyToken } = require("../middleware/authMiddleware");

const router = express.Router();

// Vérifier que le movieId est valide
function validateMovieId(movieId) {
  const id = Number(movieId);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

// GET : récupérer les favoris de l'utilisateur connecté
router.get("/", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("favorites");

    if (!user) {
      return res.status(404).json({
        message: "Utilisateur introuvable.",
      });
    }

    res.status(200).json({
      favorites: user.favorites || [],
    });
  } catch (error) {
    console.error("Erreur récupération favoris :", error);

    res.status(500).json({
      message: "Erreur lors de la récupération des favoris.",
    });
  }
});

// POST : ajouter un film aux favoris
router.post("/:movieId", verifyToken, async (req, res) => {
  try {
    const movieId = validateMovieId(req.params.movieId);

    if (movieId === null) {
      return res.status(400).json({
        message: "Identifiant du film invalide.",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        $addToSet: { favorites: movieId },
      },
      {
        new: true,
        runValidators: true,
      },
    ).select("favorites");

    if (!user) {
      return res.status(404).json({
        message: "Utilisateur introuvable.",
      });
    }

    res.status(200).json({
      message: "Film ajouté aux favoris !",
      favorites: user.favorites,
    });
  } catch (error) {
    console.error("Erreur ajout favori :", error);

    res.status(500).json({
      message: "Erreur lors de l'ajout du favori.",
    });
  }
});

// DELETE : retirer un film des favoris
router.delete("/:movieId", verifyToken, async (req, res) => {
  try {
    const movieId = validateMovieId(req.params.movieId);

    if (movieId === null) {
      return res.status(400).json({
        message: "Identifiant du film invalide.",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        $pull: { favorites: movieId },
      },
      {
        new: true,
      },
    ).select("favorites");

    if (!user) {
      return res.status(404).json({
        message: "Utilisateur introuvable.",
      });
    }

    res.status(200).json({
      message: "Film retiré des favoris !",
      favorites: user.favorites,
    });
  } catch (error) {
    console.error("Erreur suppression favori :", error);

    res.status(500).json({
      message: "Erreur lors de la suppression du favori.",
    });
  }
});

module.exports = router;
