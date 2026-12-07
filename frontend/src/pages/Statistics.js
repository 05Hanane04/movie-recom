
import { useEffect, useState } from "react";

const API_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000";

function Statistics() {
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStatistics = async () => {
      try {
        const response = await fetch(`${API_URL}/api/statistics`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Impossible de charger les statistiques."
          );
        }

        setStatistics(data.statistics);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStatistics();
  }, []);

  if (loading) {
    return (
      <div className="statistics-page">
        <div className="statistics-message">
          Chargement des statistiques...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="statistics-page">
        <div className="statistics-error">
          {error}
        </div>
      </div>
    );
  }

  const maxGenreCount = Math.max(
    ...statistics.popularGenres.map((item) => item.total),
    1
  );

  return (
    <div className="statistics-page">

      {/* PAGE HEADER */}
      <div className="statistics-header">
        <div>
          <span className="statistics-eyebrow">
            ANALYTICS OVERVIEW
          </span>

          <h1>Platform Statistics</h1>

          <p>
            Découvrez les performances et les données de MovieRecom.
          </p>
        </div>
      </div>

      {/* MAIN STATISTICS */}
      <div className="statistics-cards">

        <div className="stat-card">
          <div>
            <span>Total Movies</span>
            <h2>{statistics.totalMovies.toLocaleString()}</h2>
            <small>Films disponibles</small>
          </div>
        </div>

        <div className="stat-card">
          <div>
            <span>Total Users</span>
            <h2>{statistics.totalUsers.toLocaleString()}</h2>
            <small>Utilisateurs inscrits</small>
          </div>
        </div>

        <div className="stat-card">
          <div>
            <span>Total Ratings</span>
            <h2>{statistics.totalRatings.toLocaleString()}</h2>
            <small>Évaluations enregistrées</small>
          </div>
        </div>

      </div>

      {/* STATISTICS CONTENT */}
      <div className="statistics-content">

        {/* POPULAR GENRES */}
        <section className="statistics-panel">

          <div className="panel-heading">
            <div>
              <h2>Popular Genres</h2>
              <p>Les 5 genres les plus représentés</p>
            </div>
          </div>

          {statistics.popularGenres.length === 0 ? (
            <p className="statistics-empty">
              Aucune donnée disponible.
            </p>
          ) : (
            <div className="genres-list">

              {statistics.popularGenres.map((genre) => (
                <div className="genre-item" key={genre.genre}>

                  <div className="genre-info">
                    <span>{genre.genre}</span>
                    <span>{genre.total} films</span>
                  </div>

                  <div className="genre-progress">
                    <div
                      className="genre-progress-fill"
                      style={{
                        width: `${
                          (genre.total / maxGenreCount) * 100
                        }%`
                      }}
                    />
                  </div>

                </div>
              ))}

            </div>
          )}

        </section>

        {/* TOP RATED MOVIES */}
        <section className="statistics-panel top-movies-panel">

          <div className="panel-heading">
            <div>
              <h2>Top Rated Movies</h2>
              <p>Les 10 films les mieux notés</p>
            </div>
          </div>

          {statistics.topRatedMovies.length === 0 ? (
            <p className="statistics-empty">
              Aucune évaluation disponible.
            </p>
          ) : (
            <div className="top-movies-list">

              {statistics.topRatedMovies.map((movie, index) => (
                <div className="top-movie-item" key={movie.movieId}>

                  <div className="movie-rank">
                    #{index + 1}
                  </div>

                  <div className="movie-info">
                    <h3>{movie.title}</h3>

                    <p>
                      {movie.genres?.replaceAll("|", " • ")}
                    </p>

                    <small>
                      {movie.totalRatings} évaluations
                    </small>
                  </div>

                  <div className="movie-rating">
                    <strong>
                      {movie.averageRating.toFixed(2)}
                    </strong>

                    <small>/ 5</small>
                  </div>

                </div>
              ))}

            </div>
          )}

        </section>

      </div>

    </div>
  );
}

export default Statistics;
