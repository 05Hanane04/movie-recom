import { Film, ArrowUpRight, Heart } from "lucide-react";

function MovieCard({ movie, onClick, isFavorite = false, onToggleFavorite }) {
  const genres = movie.genres
    ? movie.genres.split("|").filter((g) => g !== "(no genres listed)")
    : [];

  return (
    <article className="movie-card">
      <div className="movie-poster">
        <div className="poster-glow"></div>

        <Film size={48} strokeWidth={1.2} />

        <span className="poster-year">
          {movie.title.match(/\((\d{4})\)/)?.[1] || "MOVIE"}
        </span>

        {/* FAVORITE BUTTON */}

        <button
          className="movie-favorite-button"
          onClick={(event) => {
            event.stopPropagation();
            onToggleFavorite?.(movie.movieId);
          }}
          aria-label="Favoris"
        >
          <Heart
            size={23}
            strokeWidth={2}
            color="#88F9C0"
            fill={isFavorite ? "#88F9C0" : "transparent"}
          />
        </button>

        <button
          className="movie-details-button"
          onClick={() => onClick(movie)}
          aria-label={`Voir ${movie.title}`}
        >
          <ArrowUpRight size={19} />
        </button>
      </div>

      <div className="movie-info">
        <h3>{movie.title}</h3>

        <div className="genre-list">
          {genres.slice(0, 3).map((genre) => (
            <span key={genre}>{genre}</span>
          ))}
        </div>

        <p className="movie-id">MOVIE ID · {movie.movieId}</p>
      </div>
    </article>
  );
}

export default MovieCard;
