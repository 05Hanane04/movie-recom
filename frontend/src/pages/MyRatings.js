
import { useEffect, useState } from "react";
import axios from "axios";

import {
  Star,
  Trash2,
  Pencil,
  Save,
  X,
  Film,
  LoaderCircle,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

function MyRatings() {
  const [users, setUsers] = useState([]);
  const [userId, setUserId] = useState("");

  // Tous les films de MongoDB
  const [movies, setMovies] = useState([]);

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [newRating, setNewRating] = useState("4");
  const [searchTerm, setSearchTerm] = useState("");

  // Pagination
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalMovies, setTotalMovies] = useState(0);

  const limit = 20;

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // 1. Charger les utilisateurs
  useEffect(() => {
    async function loadUsers() {
      try {
        setLoading(true);

        const response = await axios.get("/api/ratings/users");

        const list = response.data.users || [];

        setUsers(list);

        if (list.length > 0) {
          setUserId(String(list[0].userId));
        }
      } catch (err) {
        setError("Impossible de charger les utilisateurs.");
      } finally {
        setLoading(false);
      }
    }

    loadUsers();
  }, []);

  // 2. Charger TOUS les films de MongoDB avec pagination
  useEffect(() => {
    if (!userId) {
      setMovies([]);
      return;
    }

    async function loadMovies() {
      try {
        setLoading(true);
        setError("");
        setMessage("");
        setEditing(null);

        const response = await axios.get(
          `/api/ratings/user/${userId}/movies`,
          {
            params: {
              page,
              limit,
              search: searchTerm.trim(),
            },
          }
        );

        const data = response.data;

        setMovies(data.movies || []);
        setTotalMovies(data.total || 0);
        setTotalPages(data.totalPages || 1);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Impossible de charger les films."
        );
        setMovies([]);
      } finally {
        setLoading(false);
      }
    }

    loadMovies();
  }, [userId, page, searchTerm]);

  // 3. Ajouter ou modifier une évaluation
  async function updateRating(movieId) {
    const rating = Number(newRating);

    if (rating < 0.5 || rating > 5 || !Number.isFinite(rating)) {
      setError("La note doit être comprise entre 0.5 et 5.");
      return;
    }

    const movie = movies.find(
      (item) => item.movieId === movieId
    );

    const alreadyRated = movie?.userRating != null;

    try {
      if (alreadyRated) {
        // Modifier une évaluation existante
        await axios.put(
          `/api/ratings/${userId}/${movieId}`,
          { rating }
        );

        setMessage("Évaluation modifiée avec succès !");
      } else {
        // Ajouter une nouvelle évaluation
        await axios.post("/api/ratings", {
          userId: Number(userId),
          movieId: Number(movieId),
          rating,
        });

        setMessage("Évaluation ajoutée avec succès !");
      }

      setError("");
      setEditing(null);

      // Actualiser les films et leurs évaluations
      await refreshMovies();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Erreur lors de l'enregistrement de l'évaluation."
      );
    }
  }

  // 4. Supprimer une évaluation
  async function deleteRating(movieId) {
    const confirmed = window.confirm(
      "Voulez-vous vraiment supprimer cette évaluation ?"
    );

    if (!confirmed) return;

    try {
      await axios.delete(
        `/api/ratings/${userId}/${movieId}`
      );

      setMessage("Évaluation supprimée avec succès !");
      setError("");

      await refreshMovies();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Erreur lors de la suppression."
      );
    }
  }

  // 5. Actualiser la liste
  async function refreshMovies() {
    try {
      const response = await axios.get(
        `/api/ratings/user/${userId}/movies`,
        {
          params: {
            page,
            limit,
            search: searchTerm.trim(),
          },
        }
      );

      const data = response.data;

      setMovies(data.movies || []);
      setTotalMovies(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError("Impossible d'actualiser les films.");
    }
  }

  // 6. Calculer la moyenne uniquement sur les films notés
  const ratedMovies = movies.filter(
    (movie) => movie.userRating != null
  );

  const averageRating = ratedMovies.length
    ? (
        ratedMovies.reduce(
          (sum, movie) =>
            sum +
            Number(
              movie.userRating?.rating ??
              movie.userRating
            ),
          0
        ) / ratedMovies.length
      ).toFixed(1)
    : "0.0";

  // 7. Pagination
  function changePage(newPage) {
    if (newPage < 1 || newPage > totalPages) return;

    setPage(newPage);
    setEditing(null);
  }

  // Chargement initial
  if (loading && users.length === 0) {
    return (
      <div className="ratings-loading">
        <LoaderCircle className="loading-icon" size={35} />
        <p>Loading ratings...</p>
      </div>
    );
  }

  return (
    <section className="ratings-page">

      {/* Header */}
      <div className="ratings-heading">
        <div>
          <span className="section-eyebrow">
            YOUR MOVIE JOURNEY
          </span>

          <h1>
            My <span>Ratings</span>
          </h1>
        </div>
      </div>

      {/* Statistics */}
      <div className="ratings-overview">

        <div className="rating-overview-card">
          <div className="overview-icon purple">
            <Film size={22} />
          </div>

          <div>
            <span>Total movies</span>
            <h2>{totalMovies.toLocaleString()}</h2>
          </div>
        </div>

        <div className="rating-overview-card">
          <div className="overview-icon mint">
            <Star size={22} />
          </div>

          <div>
            <span>Average rating</span>
            <h2>
              {averageRating}
              <small> / 5</small>
            </h2>
          </div>
        </div>

        <div className="rating-overview-card">
          <div className="overview-icon purple">
            <Pencil size={22} />
          </div>

          <div>
            <span>Movies rated</span>
            <h2>{ratedMovies.length}</h2>
          </div>
        </div>

      </div>

      {/* Messages */}
      {error && (
        <div className="ratings-alert error">
          {error}
        </div>
      )}

      {message && (
        <div className="ratings-alert success">
          {message}
        </div>
      )}

      {/* User selector */}
      <div className="ratings-user-selector">
        <label htmlFor="user-select">
          Select a user
        </label>

        <select
          id="user-select"
          value={userId}
          onChange={(e) => {
            setUserId(e.target.value);
            setPage(1);
            setSearchTerm("");
          }}
          disabled={users.length === 0}
        >
          {users.length === 0 ? (
            <option value="">
              No users available
            </option>
          ) : (
            users.map((user) => (
              <option
                key={user.userId}
                value={user.userId}
              >
                User {user.userId}
              </option>
            ))
          )}
        </select>
      </div>

      {/* Movies heading */}
      <div className="ratings-list-heading">
        <h2>All movies</h2>

        <span>
          {totalMovies.toLocaleString()} movies
        </span>
      </div>

      {/* Search */}
      <div className="ratings-search">
        <Search size={20} />

        <input
          type="text"
          placeholder="Search by movie title or ID..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setPage(1);
          }}
        />

        {searchTerm && (
          <button
            type="button"
            onClick={() => {
              setSearchTerm("");
              setPage(1);
            }}
            title="Clear search"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Movies list */}
      {loading ? (
        <div className="ratings-loading">
          <LoaderCircle
            className="loading-icon"
            size={30}
          />
          <p>Loading movies...</p>
        </div>
      ) : movies.length === 0 ? (
        <div className="ratings-empty">
          <Film size={45} />

          <h3>No movies found</h3>

          <p>
            Try another movie title or ID.
          </p>
        </div>
      ) : (
        <>
          <div className="ratings-list">

            {movies.map((item) => {
              const hasRating = item.userRating != null;

              const currentRating = hasRating
                ? Number(
                    item.userRating?.rating ??
                    item.userRating
                  )
                : null;

              return (
                <article
                  className="rating-item"
                  key={item._id || item.movieId}
                >

                  <div className="rating-movie-icon">
                    <Film size={27} />
                  </div>

                  <div className="rating-movie-info">

                    <h3>
                      {item.title ||
                        `Movie #${item.movieId}`}
                    </h3>

                    <p>
                      {item.genres || "Movie"}
                    </p>

                    <span className="rating-movie-id">
                      Movie ID: {item.movieId}
                    </span>

                  </div>

                  {/* Rating score */}
                  <div className="rating-score">

                    {hasRating ? (
                      <>
                        <Star
                          size={18}
                          fill="currentColor"
                        />

                        <strong>
                          {currentRating.toFixed(1)}
                        </strong>

                        <span>/ 5</span>
                      </>
                    ) : (
                      <span className="rating-not-rated">
                        Not rated
                      </span>
                    )}

                  </div>

                  {/* Edit / Add rating */}
                  {editing === item.movieId ? (
                    <div className="rating-edit">

                      <select
                        value={newRating}
                        onChange={(e) =>
                          setNewRating(e.target.value)
                        }
                      >
                        {Array.from(
                          { length: 10 },
                          (_, i) => (i + 1) / 2
                        ).map((value) => (
                          <option
                            key={value}
                            value={value}
                          >
                            {value.toFixed(1)}
                          </option>
                        ))}
                      </select>

                      <button
                        className="rating-action save"
                        onClick={() =>
                          updateRating(item.movieId)
                        }
                        title="Save rating"
                      >
                        <Save size={17} />
                      </button>

                      <button
                        className="rating-action cancel"
                        onClick={() => setEditing(null)}
                        title="Cancel"
                      >
                        <X size={17} />
                      </button>

                    </div>
                  ) : (
                    <div className="rating-actions">

                      <button
                        className="rating-action edit"
                        onClick={() => {
                          setEditing(item.movieId);

                          setNewRating(
                            hasRating
                              ? String(currentRating)
                              : "4"
                          );

                          setError("");
                          setMessage("");
                        }}
                        title={
                          hasRating
                            ? "Edit rating"
                            : "Add rating"
                        }
                      >
                        {hasRating ? (
                          <Pencil size={17} />
                        ) : (
                          <Star size={17} />
                        )}
                      </button>

                      {hasRating && (
                        <button
                          className="rating-action delete"
                          onClick={() =>
                            deleteRating(item.movieId)
                          }
                          title="Delete rating"
                        >
                          <Trash2 size={17} />
                        </button>
                      )}

                    </div>
                  )}

                </article>
              );
            })}

          </div>

          {/* Pagination */}
          <div className="ratings-pagination">

            <button
              className="rating-action"
              onClick={() => changePage(page - 1)}
              disabled={page === 1}
              title="Previous page"
            >
              <ChevronLeft size={19} />
            </button>

            <span>
              Page <strong>{page}</strong> of{" "}
              <strong>{totalPages}</strong>
            </span>

            <button
              className="rating-action"
              onClick={() => changePage(page + 1)}
              disabled={page >= totalPages}
              title="Next page"
            >
              <ChevronRight size={19} />
            </button>

          </div>

          <p className="ratings-page-info">
            Showing {movies.length} movies on this page
            {" "}·{" "}
            {totalMovies.toLocaleString()} movies in database
          </p>

        </>
      )}

    </section>
  );
}

export default MyRatings;
