const mongoose = require("mongoose");
require("dotenv").config();
const app = require("./app");

// Configuration du port
const PORT = process.env.PORT || 5000;

// Connexion MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connecté avec succès !");

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Serveur démarré sur le port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Erreur de connexion MongoDB :", error.message);
    process.exit(1);
  });
