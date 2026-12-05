import { useEffect, useState } from "react";
import axios from "axios";
import {
  Sparkles,
  Film,
  Star,
  Users,
  LoaderCircle,
  RefreshCw,
  Clapperboard,
} from "lucide-react";

function Recommendations() {
  const [users, setUsers] = useState([]);
  const [userId, setUserId] = useState("");
  const [recommendations, setRecommendations] = useState([]);

  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loading, setLoading] = useState(false);

  const [method, setMethod] = useState("");
  const [similarUsers, setSimilarUsers] = useState(0);

  const [error, setError] = useState("");

  // Charger les utilisateurs disponibles dans le dataset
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
        setLoadingUsers(false);
      }
    }

    loadUsers();
  }, []);

  // Charger les recommandations de l'utilisateur sélectionné
  useEffect(() => {
    if (!userId) {
      setRecommendations([]);
      return;
    }

    async function loadRecommendations() {
      setLoading(true);
      setError("");

      try {
        const response = await axios.get(`/api/recommendations/${userId}`);

        setRecommendations(response.data.recommendations || []);

        setMethod(response.data.method || "");
        setSimilarUsers(response.data.similarUsers || 0);
      } catch (err) {
        setRecommendations([]);

        setError(
          err.response?.data?.message ||
            "Impossible de générer les recommandations.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadRecommendations();
  }, [userId]);

  return (
    <section className="recommendations-page">
      <div className="recommendations-heading">
        <div>
          <span className="section-eyebrow">YOUR PERSONAL MOVIE GUIDE</span>

          <h1>
            Movie <span>Recommendations</span>
          </h1>

          <p>
            Discover movies selected according to your preferences and rating
            history.
          </p>
        </div>

        <div className="recommendation-user-box">
          <label htmlFor="recommendation-user">Select dataset user</label>

          <select
            id="recommendation-user"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            disabled={loadingUsers || users.length === 0}
          >
            {users.map((user) => (
              <option key={user.userId} value={user.userId}>
                User #{user.userId}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="recommendation-banner">
        <div className="recommendation-banner-content">
          <div className="recommendation-banner-icon">
            <Sparkles size={23} />
          </div>

          <span>MADE FOR YOUR TASTE</span>

          <h2>
            Your next favorite movie
            <br />
            is waiting for you.
          </h2>

          <p>
            Our recommendation system analyzes rating patterns to help you
            discover movies you might enjoy.
          </p>
        </div>

        <div className="recommendation-banner-art">
          <Clapperboard size={100} strokeWidth={1.2} />
          <Sparkles className="banner-sparkle" size={30} />
        </div>
      </div>

      <div className="recommendation-section-heading">
        <div>
          <span className="section-eyebrow">DISCOVER SOMETHING NEW</span>

          <h2>Recommended for you</h2>

          <p>Movies you haven't rated yet.</p>
        </div>

        {method && (
          <div className="recommendation-method">
            <Sparkles size={16} />

            {method === "collaborative" ? "Similar tastes" : "Popular movies"}
          </div>
        )}
      </div>

      {method === "collaborative" && (
        <div className="recommendation-info">
          <Users size={18} />
          Recommendations based on {similarUsers} similar users.
        </div>
      )}

      {error && <div className="recommendation-error">{error}</div>}

      {loadingUsers || loading ? (
        <div className="recommendation-loading">
          <LoaderCircle size={36} className="loading-icon" />

          <p>Finding movies you'll love...</p>
        </div>
      ) : recommendations.length === 0 && !error ? (
        <div className="recommendation-empty">
          <Film size={48} />

          <h3>No recommendations available</h3>

          <p>
            We couldn't find enough rating data for this user. Try selecting
            another dataset user.
          </p>
        </div>
      ) : (
        <div className="recommendation-grid">
          {recommendations.map((movie, index) => (
            <article className="recommendation-card" key={movie.movieId}>
              <div className="recommendation-poster">
                <div className="recommendation-poster-icon">
                  <Film size={42} />
                </div>

                <span className="recommendation-rank">#{index + 1}</span>

                <div className="recommendation-prediction">
                  <Star size={16} fill="currentColor" />

                  {movie.predictedRating.toFixed(1)}
                  <small>/ 5</small>
                </div>
              </div>

              <div className="recommendation-card-content">
                <h3>{movie.title}</h3>

                <p className="recommendation-genres">
                  {movie.genres?.split("|").join(" • ") || "Genre unavailable"}
                </p>

                <div className="recommendation-card-footer">
                  <span>
                    <Users size={14} />
                    {movie.contributors} ratings
                  </span>

                  <span className="recommended-label">
                    <Sparkles size={14} />
                    For you
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="recommendation-footer">
        <RefreshCw size={16} />
        Recommendations are calculated from the MovieRecom rating dataset.
      </div>
    </section>
  );
}

export default Recommendations;
