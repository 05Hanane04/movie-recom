import { Link } from "react-router-dom";
import { Sparkles, Film, ArrowRight } from "lucide-react";

function Dashboard() {
  return (
    <section className="page-content dashboard-page">
      <p className="eyebrow">WELCOME TO MOVIERECOM</p>
      <h1>
        Your next movie night <span>starts here.</span>
      </h1>
      <p className="page-description">
        Explore new stories and enjoy your favorite films !
      </p>

      <div className="hero-panel">
        <div>
          <span className="hero-tag">
            <Sparkles size={15} /> YOUR MOVIE EXPERIENCE
          </span>
          <h2>
            Every movie has a story.
            <br />
            Find yours.
          </h2>
          <p>Browse our movie collection and discover something amazing.</p>
          <Link to="/catalogue" className="primary-button">
            Explore movies <ArrowRight size={18} />
          </Link>
        </div>
        <div className="hero-art">
          <Film size={100} strokeWidth={0.8} />
        </div>
      </div>

      <div className="dashboard-section-heading">
        <div>
          <p className="eyebrow">START EXPLORING</p>
          <h2>Discover MovieRecom</h2>
        </div>
      </div>

      <div className="quick-links">
        <Link to="/catalogue" className="quick-link">
          <Film size={24} />
          <strong>Movie Catalogue</strong>
          <span>Explore the collection</span>
        </Link>
        <Link to="/recommendations" className="quick-link">
          <Sparkles size={24} />
          <strong>Recommendations</strong>
          <span>Discover your next favorite</span>
        </Link>
      </div>
    </section>
  );
}

export default Dashboard;
