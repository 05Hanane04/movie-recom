import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { API_URL } from "../utils/api";

import {
  Film,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Clapperboard,
} from "lucide-react";

function Login() {
  const location = useLocation();
  const successMessage = location.state?.message;
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Connexion impossible.");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      if (data.user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="auth-brand">
          <div className="brand-icon">
            <Film size={25} />
          </div>

          <span>
            Movie<span>Recom</span>
          </span>
        </div>

        <div className="auth-visual-content">
          <span className="auth-eyebrow">YOUR CINEMATIC UNIVERSE</span>

          <h1>
            Every movie
            <br />
            has a <span>story.</span>
            <br />
            Find yours.
          </h1>

          <p>
            Discover movies, explore new genres and find your next favorite film
            with MovieRecom.
          </p>

          <div className="auth-visual-icon">
            <Clapperboard size={110} strokeWidth={1} />
          </div>
        </div>

        <div className="auth-visual-footer">
          <span>DISCOVER. RATE. ENJOY.</span>
          <span>© 2026 MOVIERECOM</span>
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-form-container">
          <div className="auth-mobile-brand">
            <Film size={24} />
            <span>MovieRecom</span>
          </div>

          <div className="auth-heading">
            <span className="auth-eyebrow">WELCOME BACK</span>

            <h2>Sign in to your account</h2>

            <p>Your next favorite movie is waiting for you.</p>
          </div>

          {/* SUCCESS MESSAGE */}
          {successMessage && (
            <div className="auth-success">{successMessage}</div>
          )}

          {/* ERROR MESSAGE */}
          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="auth-field">
              <label>Email address</label>

              <div className="auth-input-wrapper">
                <Mail size={19} />

                <input
                  type="email"
                  name="email"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label>Password</label>

              <div className="auth-input-wrapper">
                <Lock size={19} />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}

              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="auth-switch">
            Don't have an account?
            <Link to="/register">Create account</Link>
          </div>

          <div className="auth-bottom-note">
            YOUR PERSONAL MOVIE DISCOVERY PLATFORM
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
