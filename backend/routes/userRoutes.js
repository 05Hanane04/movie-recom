const express = require("express");
const User = require("../models/User");
const { verifyToken, verifyAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

// GET : Récupérer tous les utilisateurs
router.get("/", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });

    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération des utilisateurs.",
      error: error.message,
    });
  }
});

// GET : Récupérer un utilisateur par ID
router.get("/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "Utilisateur introuvable.",
      });
    }

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la récupération de l'utilisateur.",
    });
  }
});

// PUT : Modifier un utilisateur
router.put("/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    const { username, email, role } = req.body;

    if (!username || !email || !role) {
      return res.status(400).json({
        message: "Tous les champs sont obligatoires.",
      });
    }

    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({
        message: "Rôle invalide.",
      });
    }

    const existingEmail = await User.findOne({
      email: email.toLowerCase(),
      _id: { $ne: req.params.id },
    });

    if (existingEmail) {
      return res.status(409).json({
        message: "Cet email est déjà utilisé.",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        username,
        email: email.toLowerCase(),
        role,
      },
      {
        new: true,
        runValidators: true,
      },
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "Utilisateur introuvable.",
      });
    }

    res.status(200).json({
      message: "Utilisateur modifié avec succès.",
      user,
    });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la modification.",
      error: error.message,
    });
  }
});

// DELETE : Supprimer un utilisateur
router.delete("/:id", verifyToken, verifyAdmin, async (req, res) => {
  try {
    if (req.user.id === req.params.id) {
      return res.status(403).json({
        message: "Vous ne pouvez pas supprimer votre propre compte.",
      });
    }

    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        message: "Utilisateur introuvable.",
      });
    }

    res.status(200).json({
      message: "Utilisateur supprimé avec succès.",
    });
  } catch (error) {
    res.status(500).json({
      message: "Erreur lors de la suppression.",
      error: error.message,
    });
  }
});

module.exports = router;
