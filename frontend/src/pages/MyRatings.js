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
} from "lucide-react";

function MyRatings() {
  const [users, setUsers] = useState([]);
  const [userId, setUserId] = useState("");
  const [ratings, setRatings] = useState([]);

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [newRating, setNewRating] = useState("4");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadUsers() {
      try {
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

  useEffect(() => {
    if (!userId) {
      setRatings([]);
      return;
    }

    async function loadRatings() {
      setLoading(true);
      setError("");
      setMessage("");

      try {
        const response = await axios.get(`/api/ratings/user/${userId}`);

        setRatings(response.data.ratings || []);
      } catch (err) {
        setError("Impossible de charger les évaluations.");
      } finally {
        setLoading(false);
      }
    }

    loadRatings();
  }, [userId]);

  async function updateRating(movieId) {
    try {
      await axios.put(`/api/ratings/${userId}/${movieId}`, {
        rating: Number(newRating),
      });

      setEditing(null);
      setMessage("Évaluation modifiée avec succès !");

      const response = await axios.get(`/api/ratings/user/${userId}`);

      setRatings(response.data.ratings || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Erreur lors de la modification.",
      );
    }
  }

  async function deleteRating(movieId) {
    const confirmed = window.confirm(
      "Voulez-vous vraiment supprimer cette évaluation ?",
    );

    if (!confirmed) return;

    try {
      await axios.delete(`/api/ratings/${userId}/${movieId}`);

      setRatings((current) =>
        current.filter((item) => item.movieId !== movieId),
      );

      setMessage("Évaluation supprimée avec succès !");
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de la suppression.");
    }
  }

  const averageRating = ratings.length
    ? (
        ratings.reduce((sum, item) => sum + item.rating, 0) / ratings.length
      ).toFixed(1)
    : "0.0";

  if (loading && users.length === 0) {
    return (
      <div className="ratings-loading">
        <LoaderCircle className="loading-icon" size={35} />
        <p>Loading your ratings...</p>
      </div>
    );
  }

  return (
    <section className="ratings-page">
      <div className="ratings-heading">
        <div>
          <span className="section-eyebrow">YOUR MOVIE JOURNEY</span>
          <h1>
            My <span>Ratings</span>
          </h1>
        </div>

        
      </div>

      <div className="ratings-overview">
        <div className="rating-overview-card">
          <div className="overview-icon purple">
            <Film size={22} />
          </div>
          <div>
            <span>Total ratings</span>
            <h2>{ratings.length}</h2>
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
      </div>

      {error && <div className="ratings-alert error">{error}</div>}
      {message && <div className="ratings-alert success">{message}</div>}

      <div className="ratings-list-heading">
        <h2>Your rated movies</h2>
        <span>{ratings.length} movies</span>
      </div>

      {loading ? (
        <div className="ratings-loading">
          <LoaderCircle className="loading-icon" size={30} />
          <p>Loading ratings...</p>
        </div>
      ) : ratings.length === 0 ? (
        <div className="ratings-empty">
          <Film size={45} />
          <h3>No ratings yet</h3>
          <p>This user has not rated any movies.</p>
        </div>
      ) : (
        <div className="ratings-list">
          {ratings.map((item) => (
            <article className="rating-item" key={item._id || item.movieId}>
              <div className="rating-movie-icon">
                <Film size={27} />
              </div>

              <div className="rating-movie-info">
                <h3>{item.movie?.title || `Movie #${item.movieId}`}</h3>

                <p>{item.movie?.genres || "Movie"}</p>

                <span className="rating-movie-id">
                  Movie ID: {item.movieId}
                </span>
              </div>

              <div className="rating-score">
                <Star size={18} fill="currentColor" />
                <strong>{item.rating.toFixed(1)}</strong>
                <span>/ 5</span>
              </div>

              {editing === item.movieId ? (
                <div className="rating-edit">
                  <select
                    value={newRating}
                    onChange={(e) => setNewRating(e.target.value)}
                  >
                    {Array.from({ length: 10 }, (_, i) => (i + 1) / 2).map(
                      (value) => (
                        <option key={value} value={value}>
                          {value.toFixed(1)}
                        </option>
                      ),
                    )}
                  </select>

                  <button
                    className="rating-action save"
                    onClick={() => updateRating(item.movieId)}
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
                      setNewRating(String(item.rating));
                      setError("");
                      setMessage("");
                    }}
                    title="Edit rating"
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    className="rating-action delete"
                    onClick={() => deleteRating(item.movieId)}
                    title="Delete rating"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default MyRatings;
