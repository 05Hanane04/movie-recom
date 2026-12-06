import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { Heart, Film, LoaderCircle, X, AlertTriangle } from "lucide-react";

function Favorites() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState(null);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  const authConfig = useMemo(
    () => ({
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    [token]
  );

  // Charger les films favoris
  useEffect(() => {
    let cancelled = false;

    async function loadFavorites() {
      try {
        setLoading(true);
        setError("");

        const favoritesResponse = await axios.get(
          "/api/favorites",
          authConfig
        );

        const favoriteIds = favoritesResponse.data.favorites || [];

        if (favoriteIds.length === 0) {
          if (!cancelled) setMovies([]);
          return;
        }

        const results = await Promise.allSettled(
          favoriteIds.map((movieId) =>
            axios.get(`/api/movies/${movieId}`)
          )
        );

        const favoriteMovies = results
          .filter((result) => result.status === "fulfilled")
          .map((result) => result.value.data.movie)
          .filter(Boolean);

        if (!cancelled) {
          setMovies(favoriteMovies);
        }
      } catch (err) {
        console.error("Erreur chargement favoris :", err);

        if (!cancelled) {
          setError(
            "Impossible de charger tes favoris. Vérifie ta connexion."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadFavorites();

    return () => {
      cancelled = true;
    };
  }, [authConfig]);

  // Ouvrir la confirmation
  function askRemoveFavorite(movie) {
    setSelectedMovie(movie);
  }

  // Annuler la suppression
  function cancelRemove() {
    if (removing !== null) return;
    setSelectedMovie(null);
  }

  // Confirmer la suppression
  async function confirmRemoveFavorite() {
    if (!selectedMovie) return;

    const movieId = selectedMovie.movieId;

    try {
      setRemoving(movieId);

      await axios.delete(`/api/favorites/${movieId}`, authConfig);

      setMovies((previous) =>
        previous.filter((movie) => movie.movieId !== movieId)
      );

      setSelectedMovie(null);
    } catch (err) {
      console.error("Erreur suppression favori :", err);

      alert(
        err.response?.data?.message ||
          "Impossible de retirer ce film des favoris."
      );
    } finally {
      setRemoving(null);
    }
  }

  return (
    <section className="page-content favorites-page">
      {/* PAGE HEADER */}
      <div className="favorites-heading">
        <div>
          <span className="favorites-eyebrow">YOUR PERSONAL COLLECTION</span>

          <h1>
            My <span>Favorites</span>
          </h1>

          <p>All the movies you've saved in one place.</p>
        </div>

        <div className="favorites-count">
          <Heart size={20} fill="#88F9C0" color="#88F9C0" />
          <span>{movies.length} movies</span>
        </div>
      </div>

      {/* LOADING */}
      {loading && (
        <div className="favorites-message">
          <LoaderCircle className="favorites-loader" size={32} />
          <p>Loading your favorites...</p>
        </div>
      )}

      {/* ERROR */}
      {!loading && error && (
        <div className="favorites-message favorites-error">
          <p>{error}</p>
        </div>
      )}

      {/* EMPTY STATE */}
      {!loading && !error && movies.length === 0 && (
        <div className="favorites-empty">
          <div className="favorites-empty-icon">
            <Heart size={38} />
          </div>

          <h2>No favorites yet</h2>

          <p>
            You haven't saved any movies yet. Explore the catalogue and click on
            the heart icon to add your favorite movies here.
          </p>
        </div>
      )}

      {/* FAVORITES GRID */}
      {!loading && !error && movies.length > 0 && (
        <div className="favorites-grid">
          {movies.map((movie) => {
            const genres = movie.genres
              ? movie.genres
                  .split("|")
                  .filter((genre) => genre !== "(no genres listed)")
              : [];

            const year = movie.title.match(/\((\d{4})\)/)?.[1] || "MOVIE";

            return (
              <article className="favorites-card" key={movie.movieId}>
                <div className="favorites-poster">
                  <div className="favorites-poster-glow"></div>

                  <Film size={48} strokeWidth={1.2} />

                  <span className="favorites-year">{year}</span>

                  <button
                    className="favorites-remove-button"
                    onClick={() => askRemoveFavorite(movie)}
                    title="Remove from favorites"
                    aria-label={`Remove ${movie.title} from favorites`}
                  >
                    <Heart size={23} fill="#88F9C0" color="#88F9C0" />
                  </button>
                </div>

                <div className="favorites-info">
                  <h3>{movie.title}</h3>

                  <div className="favorites-genres">
                    {genres.slice(0, 3).map((genre) => (
                      <span key={genre}>{genre}</span>
                    ))}
                  </div>

                  <p className="favorites-movie-id">
                    MOVIE ID · {movie.movieId}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* CONFIRMATION POPUP */}
      {selectedMovie && (
        <div className="favorite-confirm-overlay" onClick={cancelRemove}>
          <div
            className="favorite-confirm-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="favorite-confirm-close"
              onClick={cancelRemove}
              disabled={removing !== null}
              aria-label="Close"
            >
              <X size={19} />
            </button>

            <div className="favorite-confirm-icon">
              <AlertTriangle size={27} />
            </div>

            <h2>Remove from favorites?</h2>

            <p>
              Are you sure you want to remove
              <strong> {selectedMovie.title} </strong>
              from your favorites?
            </p>

            <span className="favorite-confirm-note">
              You can always add it again from the catalogue.
            </span>

            <div className="favorite-confirm-actions">
              <button
                className="favorite-cancel-btn"
                onClick={cancelRemove}
                disabled={removing !== null}
              >
                Cancel
              </button>

              <button
                className="favorite-delete-btn"
                onClick={confirmRemoveFavorite}
                disabled={removing !== null}
              >
                {removing !== null ? (
                  <>
                    <LoaderCircle size={16} className="favorites-loader" />
                    Removing...
                  </>
                ) : (
                  <>
                    <Heart size={16} />
                    Remove
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Favorites;
