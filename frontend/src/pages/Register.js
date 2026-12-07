import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "../utils/api";
import {
  Film,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Clapperboard,
} from "lucide-react";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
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

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      navigate("/login", {
        state: {
          message: "Account created successfully! You can now sign in.",
        },
      });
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
          <span className="auth-eyebrow">JOIN THE EXPERIENCE</span>

          <h1>
            Your movie
            <br />
            journey
            <br />
            <span>starts here.</span>
          </h1>

          <p>
            Create your account and discover a world of movies tailored to your
            taste.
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
            <span className="auth-eyebrow">GET STARTED</span>

            <h2>Create your account</h2>

            <p>Join MovieRecom and discover your next favorite.</p>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="auth-field">
              <label>Username</label>

              <div className="auth-input-wrapper">
                <User size={19} />

                <input
                  type="text"
                  name="username"
                  placeholder="Your username"
                  value={formData.username}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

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
                  placeholder="Minimum 6 characters"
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

            <div className="auth-field">
              <label>Confirm password</label>

              <div className="auth-input-wrapper">
                <Lock size={19} />

                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? "Creating account..." : "Create Account"}

              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="auth-switch">
            Already have an account?
            <Link to="/login">Sign in</Link>
          </div>

          <div className="auth-bottom-note">
            YOUR PERSONAL MOVIE DISCOVERY PLATFORM
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;
