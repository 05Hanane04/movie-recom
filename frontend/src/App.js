import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useState } from "react";
import { Bell, UserCircle, LogOut, Film, X } from "lucide-react";

import Sidebar from "./components/Sidebar";

import Dashboard from "./pages/Dashboard";
import Catalogue from "./pages/Catalogue";
import Favorites from "./pages/Favorites";
import MyRatings from "./pages/MyRatings";
import Recommendations from "./pages/Recommendations";
import Statistics from "./pages/Statistics";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";

import "./App.css";

function ProtectedRoute({ children, role }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== role) {
    return <Navigate to={user.role === "admin" ? "/admin" : "/"} replace />;
  }

  return children;
}

function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [showNotifications, setShowNotifications] = useState(false);

  const pageNames = {
    "/": "Dashboard",
    "/catalogue": "Movie Catalogue",
    "/favorites": "My Favorites",
    "/recommendations": "Recommendations",
    "/ratings": "My Ratings",
    "/statistics": "Statistics",
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <span>MovieRecom</span>
            <span className="breadcrumb-separator">/</span>

            <strong>{pageNames[location.pathname] || "MovieRecom"}</strong>
          </div>

          <div className="topbar-actions">
            {/* NOTIFICATIONS */}
            <div className="notification-wrapper">
              <button
                className="icon-button notification-button"
                aria-label="Notifications"
                title="Notifications"
                onClick={() => setShowNotifications(!showNotifications)}
              >
                <Bell size={19} />
                <span className="notification-dot"></span>
              </button>

              {showNotifications && (
                <div className="notification-panel">
                  <div className="notification-header">
                    <div>
                      <h3>Notifications</h3>
                      <span>Stay updated with MovieRecom</span>
                    </div>

                    <button
                      className="notification-close"
                      onClick={() => setShowNotifications(false)}
                      aria-label="Close notifications"
                    >
                      <X size={17} />
                    </button>
                  </div>

                  <div className="notification-item">
                    <div className="notification-icon">
                      <Film size={19} />
                    </div>

                    <div className="notification-content">
                      <strong>Discover new movies</strong>
                      <p>
                        Visit the recommendations section and discover movies
                        you may love.
                      </p>
                      <small>Just now</small>
                    </div>
                  </div>

                  <div className="notification-item">
                    <div className="notification-icon">
                      <Bell size={19} />
                    </div>

                    <div className="notification-content">
                      <strong>Welcome to MovieRecom</strong>
                      <p>
                        Explore our movie catalogue, rate your favorites and
                        discover personalized recommendations.
                      </p>
                      <small>Just now</small>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* USER PROFILE */}
            <div className="profile">
              <UserCircle size={25} />
              <span>{user.username || "Movie Lover"}</span>
            </div>

            {/* LOGOUT */}
            <button
              className="icon-button"
              aria-label="Logout"
              title="Logout"
              onClick={handleLogout}
            >
              <LogOut size={19} />
            </button>
          </div>
        </header>

        {/* APPLICATION PAGES */}
        <Routes>
          <Route path="/" element={<Dashboard />} />

          <Route path="/catalogue" element={<Catalogue />} />

          <Route path="/favorites" element={<Favorites />} />

          <Route path="/recommendations" element={<Recommendations />} />

          <Route path="/ratings" element={<MyRatings />} />
          <Route path="/statistics" element={<Statistics />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

// APP
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={
            <ProtectedRoute role="user">
              <MainLayout />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
