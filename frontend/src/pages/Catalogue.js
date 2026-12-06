import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { Search, SlidersHorizontal, X } from "lucide-react";
import MovieCard from "../components/MovieCard";

function Catalogue() {
  const [movies, setMovies] = useState([]);
  const [genres, setGenres] = useState([]);
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedMovie, setSelectedMovie] = useState(null);

  // Gestion des favoris MongoDB
  const [favorites, setFavorites] = useState(new Set());
  const [favoriteLoading, setFavoriteLoading] = useState(new Set());

  // Récupérer le token de l'utilisateur connecté
  const token = localStorage.getItem("token");

  const authConfig = useMemo(
    () => ({
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    [token],
  );

  // Charger les genres
  useEffect(() => {
    axios
      .get("/api/movies/genres")
      .then((response) => {
        setGenres(response.data.genres || []);
      })
      .catch((error) => {
        console.error("Erreur genres :", error);
      });
  }, []);

  // Charger les films
  useEffect(() => {
    setLoading(true);
    setError("");

    axios
      .get("/api/movies", {
        params: {
          page,
          limit: 20,
          search: search || undefined,
          genre: genre || undefined,
        },
      })
      .then((response) => {
        setMovies(response.data.movies || []);
        setTotalPages(response.data.totalPages || 1);
      })
      .catch((error) => {
        console.error(error);
        setError(
          "Impossible de charger les films. Vérifie que le backend fonctionne.",
        );
      })
      .finally(() => {
        setLoading(false);
      });
  }, [page, search, genre]);

  // Charger les favoris depuis MongoDB
  useEffect(() => {
    if (!token) {
      setFavorites(new Set());
      return;
    }

    axios
      .get("/api/favorites", authConfig)
      .then((response) => {
        setFavorites(new Set((response.data.favorites || []).map(Number)));
      })
      .catch((error) => {
        console.error("Erreur chargement favoris :", error);
      });
  }, [token, authConfig]);

  // Ajouter ou retirer un favori dans MongoDB
  async function handleToggleFavorite(movieId) {
    if (!token) {
      alert("Connecte-toi pour ajouter des films à tes favoris.");
      return;
    }

    if (favoriteLoading.has(movieId)) {
      return;
    }

    const alreadyFavorite = favorites.has(movieId);

    setFavoriteLoading((previous) => {
      const updated = new Set(previous);
      updated.add(movieId);
      return updated;
    });

    try {
      let response;

      if (alreadyFavorite) {
        response = await axios.delete(`/api/favorites/${movieId}`, authConfig);
      } else {
        response = await axios.post(
          `/api/favorites/${movieId}`,
          {},
          authConfig,
        );
      }

      // Mettre à jour l'affichage après confirmation du backend
      setFavorites(new Set((response.data.favorites || []).map(Number)));
    } catch (error) {
      console.error("Erreur modification favori :", error);

      alert(
        error.response?.data?.message ||
          "Impossible de modifier ce favori. Réessaie.",
      );
    } finally {
      setFavoriteLoading((previous) => {
        const updated = new Set(previous);
        updated.delete(movieId);
        return updated;
      });
    }
  }

  function handleSearch(event) {
    setSearch(event.target.value);
    setPage(1);
  }

  function handleGenre(event) {
    setGenre(event.target.value);
    setPage(1);
  }

  return (
    <section className="page-content">
      <div className="page-heading">
        <div>
          <p className="eyebrow">EXPLORE THE COLLECTION</p>
          <h1>
            Movie <span>Catalogue</span>
          </h1>
          <p className="page-description">
            Find your next favorite movie among our collection.
          </p>
        </div>

        <div className="catalogue-count">
          <span>{movies.length}</span>
          <small>FILMS AFFICHÉS</small>
        </div>
      </div>

      <div className="catalogue-toolbar">
        <div className="search-box">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search for a movie..."
            value={search}
            onChange={handleSearch}
          />

          {search && (
            <button onClick={() => setSearch("")} aria-label="Effacer">
              <X size={17} />
            </button>
          )}
        </div>

        <div className="filter-box">
          <SlidersHorizontal size={18} />

          <select value={genre} onChange={handleGenre}>
            <option value="">All genres</option>

            {genres.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="state-message">Loading movies...</div>
      ) : error ? (
        <div className="state-message error-message">{error}</div>
      ) : movies.length === 0 ? (
        <div className="state-message">
          No movies found. Try another search.
        </div>
      ) : (
        <div className="movies-grid">
          {movies.map((movie) => (
            <MovieCard
              key={movie.movieId}
              movie={movie}
              onClick={setSelectedMovie}
              isFavorite={favorites.has(Number(movie.movieId))}
              onToggleFavorite={handleToggleFavorite}
            />
          ))}
        </div>
      )}

      {!loading && !error && totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={page === 1}
            onClick={() => setPage((current) => current - 1)}
          >
            Previous
          </button>

          <span>
            Page {page} of {totalPages}
          </span>

          <button
            disabled={page === totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </button>
        </div>
      )}

      {selectedMovie && (
        <div className="modal-backdrop" onClick={() => setSelectedMovie(null)}>
          <div
            className="movie-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelectedMovie(null)}
              aria-label="Fermer"
            >
              <X size={20} />
            </button>

            <p className="eyebrow">MOVIE DETAILS</p>

            <h2>{selectedMovie.title}</h2>

            <p>{selectedMovie.genres.split("|").join(" · ")}</p>

            <span className="movie-id">MOVIE ID · {selectedMovie.movieId}</span>
          </div>
        </div>
      )}
    </section>
  );
}

export default Catalogue;
