import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ShieldCheck,
  Film,
  Users,
  LogOut,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
} from "lucide-react";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

function AdminDashboard() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const token = localStorage.getItem("token");

  // MOVIES STATES

  const [movies, setMovies] = useState([]);
  const [totalMovies, setTotalMovies] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);

  const [formData, setFormData] = useState({
    movieId: "",
    title: "",
    genres: "",
  });

  // USERS STATES

  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState("");
  const [usersSuccess, setUsersSuccess] = useState("");
  const [userSearch, setUserSearch] = useState("");

  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [savingUser, setSavingUser] = useState(false);

  const [userFormData, setUserFormData] = useState({
    username: "",
    email: "",
    role: "user",
  });

  // FETCH MOVIES

  const fetchMovies = async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "20",
        search: search,
      });

      const response = await fetch(
        `${API_URL}/api/movies?${params.toString()}`,
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Impossible de charger les films.");
      }

      setMovies(data.movies || []);
      setTotalMovies(data.total || 0);
      setTotalPages(Math.max(1, data.totalPages || 1));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      fetchMovies();
    }, 300);

    return () => clearTimeout(timeout);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search]);

  // FETCH USERS

  const fetchUsers = async () => {
    setUsersLoading(true);
    setUsersError("");

    try {
      const response = await fetch(`${API_URL}/api/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Impossible de charger les utilisateurs.",
        );
      }

      if (!Array.isArray(data)) {
        throw new Error("Format de réponse inattendu du serveur.");
      }

      setUsers(data);
    } catch (err) {
      setUsersError(err.message);
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // MOVIES SEARCH

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  // MOVIE FORM

  const openAddForm = () => {
    setEditingMovie(null);

    setFormData({
      movieId: "",
      title: "",
      genres: "",
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const openEditForm = (movie) => {
    setEditingMovie(movie);

    setFormData({
      movieId: movie.movieId,
      title: movie.title,
      genres: movie.genres,
    });

    setError("");
    setSuccess("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingMovie(null);
  };

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ADD / EDIT MOVIE

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.title.trim() || !formData.genres.trim()) {
      setError("Veuillez remplir tous les champs.");
      return;
    }

    if (
      !editingMovie &&
      (!Number.isInteger(Number(formData.movieId)) ||
        Number(formData.movieId) <= 0)
    ) {
      setError("Veuillez saisir un identifiant numérique valide.");
      return;
    }

    setSaving(true);

    try {
      const isEditing = Boolean(editingMovie);

      const url = isEditing
        ? `${API_URL}/api/movies/${editingMovie.movieId}`
        : `${API_URL}/api/movies`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          movieId: Number(formData.movieId),
          title: formData.title.trim(),
          genres: formData.genres.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Une erreur est survenue.");
      }

      closeForm();

      setSuccess(
        isEditing ? "Film modifié avec succès." : "Film ajouté avec succès.",
      );

      if (!isEditing) {
        setSearch("");
        setPage(1);

        if (page === 1 && search === "") {
          await fetchMovies();
        }
      } else {
        await fetchMovies();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // DELETE MOVIE

  const handleDelete = async (movie) => {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer "${movie.title}" ?\n\nSes liens, notes et tags associés seront également supprimés.`,
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/api/movies/${movie.movieId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Suppression impossible.");
      }

      setSuccess("Film supprimé avec succès.");

      if (movies.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        await fetchMovies();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // USERS SEARCH AND STATISTICS

  const filteredUsers = users.filter((selectedUser) => {
    const searchValue = userSearch.toLowerCase();

    return (
      (selectedUser.username || "").toLowerCase().includes(searchValue) ||
      (selectedUser.email || "").toLowerCase().includes(searchValue)
    );
  });

  const totalUsers = users.length;

  const totalAdmins = users.filter(
    (selectedUser) => selectedUser.role === "admin",
  ).length;

  const totalRegularUsers = users.filter(
    (selectedUser) => selectedUser.role === "user",
  ).length;

  // USER FORM

  const openEditUserForm = (selectedUser) => {
    setEditingUser(selectedUser);

    setUserFormData({
      username: selectedUser.username,
      email: selectedUser.email,
      role: selectedUser.role,
    });

    setUsersError("");
    setUsersSuccess("");
    setShowUserForm(true);
  };

  const closeUserForm = () => {
    setShowUserForm(false);
    setEditingUser(null);
  };

  const handleUserFormChange = (event) => {
    const { name, value } = event.target;

    setUserFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // EDIT USER

  const handleUserSubmit = async (event) => {
    event.preventDefault();

    setUsersError("");
    setUsersSuccess("");

    if (!userFormData.username.trim() || !userFormData.email.trim()) {
      setUsersError("Veuillez remplir tous les champs.");
      return;
    }

    if (!editingUser) return;

    if (!["user", "admin"].includes(userFormData.role)) {
      setUsersError("Rôle invalide.");
      return;
    }

    setSavingUser(true);

    try {
      const response = await fetch(`${API_URL}/api/users/${editingUser._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          username: userFormData.username.trim(),
          email: userFormData.email.trim(),
          role: userFormData.role,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Modification impossible.");
      }

      closeUserForm();

      setUsersSuccess("Utilisateur modifié avec succès.");

      await fetchUsers();
    } catch (err) {
      setUsersError(err.message);
    } finally {
      setSavingUser(false);
    }
  };

  // DELETE USER

  const handleDeleteUser = async (selectedUser) => {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer le compte de ${selectedUser.username} ?`,
    );

    if (!confirmed) return;

    setUsersError("");
    setUsersSuccess("");

    try {
      const response = await fetch(`${API_URL}/api/users/${selectedUser._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Suppression impossible.");
      }

      setUsersSuccess("Utilisateur supprimé avec succès.");

      await fetchUsers();
    } catch (err) {
      setUsersError(err.message);
    }
  };

  // LOGOUT

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // RENDER

  return (
    <div className="admin-page">
      {/* HEADER */}

      <header className="admin-header">
        <div className="admin-logo">
          <Film size={25} />
          <span>MovieRecom</span>
        </div>

        <div className="admin-account">
          <ShieldCheck size={21} />
          <span>{user.username || "Administrator"}</span>

          <button onClick={handleLogout}>
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </header>

      <main className="admin-content">
        {/* WELCOME */}

        <div className="admin-welcome">
          <span className="auth-eyebrow">ADMINISTRATION</span>

          <h1>Welcome, {user.username || "Admin"}!</h1>

          <p>Manage your MovieRecom platform from one place.</p>
        </div>

        {/* DASHBOARD STATISTICS */}

        <div className="admin-stats">
          <div className="admin-stat-card admin-stat-active">
            <Users size={27} />
            <h3>Users Management</h3>
            <p>Manage registered users.</p>
            <span>
              {usersLoading ? "Loading..." : `${totalUsers} registered users`}
            </span>
          </div>

          <div className="admin-stat-card admin-stat-active">
            <Film size={27} />
            <h3>Movies Management</h3>
            <p>Manage the movie catalogue.</p>
            <span>{totalMovies.toLocaleString()} movies</span>
          </div>
        </div>

        {/* USERS MANAGEMENT */}

        <section className="admin-movies-section">
          <div className="admin-movies-heading">
            <div>
              <span className="auth-eyebrow">USER MANAGEMENT</span>

              <h2>Users Management</h2>

              <p>Manage all registered users of MovieRecom.</p>
            </div>
          </div>

          {/* USER STATISTICS */}

          <div className="admin-stats">
            <div className="admin-stat-card">
              <Users size={24} />
              <h3>Total Users</h3>
              <span>{usersLoading ? "..." : totalUsers}</span>
            </div>

            <div className="admin-stat-card">
              <Users size={24} />
              <h3>Regular Users</h3>
              <span>{usersLoading ? "..." : totalRegularUsers}</span>
            </div>

            <div className="admin-stat-card">
              <ShieldCheck size={24} />
              <h3>Administrators</h3>
              <span>{usersLoading ? "..." : totalAdmins}</span>
            </div>
          </div>

          {/* USER SEARCH */}

          <div className="admin-movies-toolbar">
            <div className="admin-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search users by username or email..."
                value={userSearch}
                onChange={(event) => setUserSearch(event.target.value)}
              />
            </div>

            <span className="admin-results-count">
              {filteredUsers.length} users found
            </span>
          </div>

          {usersError && (
            <div className="admin-message admin-error">{usersError}</div>
          )}

          {usersSuccess && (
            <div className="admin-message admin-success">{usersSuccess}</div>
          )}

          {/* USERS TABLE */}

          <div className="admin-movies-table-wrapper">
            {usersLoading ? (
              <div className="admin-loading">
                <LoaderCircle size={25} />
                <span>Loading users...</span>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="admin-empty">
                <Users size={35} />
                <h3>No users found</h3>
                <p>Try another search.</p>
              </div>
            ) : (
              <table className="admin-movies-table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Registered</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((selectedUser) => (
                    <tr key={selectedUser._id}>
                      <td className="admin-movie-title">
                        {selectedUser.username}
                      </td>

                      <td>{selectedUser.email}</td>

                      <td>
                        <span className="admin-user-role">
                          {selectedUser.role}
                        </span>
                      </td>

                      <td>
                        {selectedUser.createdAt
                          ? new Date(
                              selectedUser.createdAt,
                            ).toLocaleDateString()
                          : "N/A"}
                      </td>

                      <td>
                        <div className="admin-row-actions">
                          <button
                            className="admin-edit-button"
                            title="Edit user"
                            onClick={() => openEditUserForm(selectedUser)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="admin-delete-button"
                            title="Delete user"
                            disabled={
                              String(user.id) === String(selectedUser._id)
                            }
                            onClick={() => handleDeleteUser(selectedUser)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* MOVIES MANAGEMENT */}

        <section className="admin-movies-section">
          <div className="admin-movies-heading">
            <div>
              <span className="auth-eyebrow">CATALOGUE MANAGEMENT</span>

              <h2>Movies Management</h2>

              <p>Manage all movies stored in your database.</p>
            </div>

            <button className="admin-add-button" onClick={openAddForm}>
              <Plus size={18} />
              Add Movie
            </button>
          </div>

          <div className="admin-movies-toolbar">
            <div className="admin-search">
              <Search size={18} />

              <input
                type="text"
                placeholder="Search movies by title..."
                value={search}
                onChange={(event) => handleSearch(event.target.value)}
              />
            </div>

            <span className="admin-results-count">
              {totalMovies.toLocaleString()} movies found
            </span>
          </div>

          {error && !showForm && (
            <div className="admin-message admin-error">{error}</div>
          )}

          {success && (
            <div className="admin-message admin-success">{success}</div>
          )}

          <div className="admin-movies-table-wrapper">
            {loading ? (
              <div className="admin-loading">
                <LoaderCircle size={25} />
                <span>Loading movies...</span>
              </div>
            ) : movies.length === 0 ? (
              <div className="admin-empty">
                <Film size={35} />
                <h3>No movies found</h3>
                <p>Try another search or add a new movie.</p>
              </div>
            ) : (
              <table className="admin-movies-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Movie Title</th>
                    <th>Genres</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {movies.map((movie) => (
                    <tr key={movie.movieId}>
                      <td className="admin-movie-id">#{movie.movieId}</td>

                      <td className="admin-movie-title">{movie.title}</td>

                      <td>
                        <div className="admin-genre-list">
                          {(movie.genres || "")
                            .split("|")
                            .filter(Boolean)
                            .map((genre) => (
                              <span key={genre}>{genre}</span>
                            ))}
                        </div>
                      </td>

                      <td>
                        <div className="admin-row-actions">
                          <button
                            className="admin-edit-button"
                            title="Edit movie"
                            onClick={() => openEditForm(movie)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            className="admin-delete-button"
                            title="Delete movie"
                            onClick={() => handleDelete(movie)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* MOVIES PAGINATION */}

          {!loading && totalMovies > 0 && (
            <div className="admin-pagination">
              <span>
                Page {page} of {totalPages}
              </span>

              <div>
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((previous) => previous - 1)}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((previous) => previous + 1)}
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* ADD / EDIT MOVIE MODAL */}

      {showForm && (
        <div
          className="admin-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeForm();
            }
          }}
        >
          <div className="admin-movie-modal">
            <div className="admin-modal-header">
              <div>
                <span className="auth-eyebrow">MOVIE CATALOGUE</span>

                <h2>{editingMovie ? "Edit Movie" : "Add New Movie"}</h2>
              </div>

              <button
                type="button"
                className="admin-modal-close"
                onClick={closeForm}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>
                Movie ID
                <input
                  type="number"
                  name="movieId"
                  min="1"
                  value={formData.movieId}
                  onChange={handleFormChange}
                  placeholder="Example: 200001"
                  disabled={Boolean(editingMovie)}
                  required
                />
              </label>

              <label>
                Movie Title
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleFormChange}
                  placeholder="Enter movie title"
                  required
                />
              </label>

              <label>
                Genres
                <input
                  type="text"
                  name="genres"
                  value={formData.genres}
                  onChange={handleFormChange}
                  placeholder="Adventure|Comedy|Drama"
                  required
                />
                <small>Separate multiple genres using the | symbol.</small>
              </label>

              {error && (
                <div className="admin-message admin-error">{error}</div>
              )}

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="admin-cancel-button"
                  onClick={closeForm}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-add-button"
                  disabled={saving}
                >
                  {saving ? <LoaderCircle size={17} /> : <Plus size={17} />}

                  {saving
                    ? "Saving..."
                    : editingMovie
                      ? "Save Changes"
                      : "Add Movie"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT USER MODAL */}

      {showUserForm && editingUser && (
        <div
          className="admin-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeUserForm();
            }
          }}
        >
          <div className="admin-movie-modal">
            <div className="admin-modal-header">
              <div>
                <span className="auth-eyebrow">USER MANAGEMENT</span>

                <h2>Edit User</h2>
              </div>

              <button
                type="button"
                className="admin-modal-close"
                onClick={closeUserForm}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUserSubmit}>
              <label>
                Username
                <input
                  type="text"
                  name="username"
                  value={userFormData.username}
                  onChange={handleUserFormChange}
                  required
                />
              </label>

              <label>
                Email
                <input
                  type="email"
                  name="email"
                  value={userFormData.email}
                  onChange={handleUserFormChange}
                  required
                />
              </label>

              <label>
                User Role
                <select
                  name="role"
                  value={userFormData.role}
                  onChange={handleUserFormChange}
                  disabled={String(user.id) === String(editingUser._id)}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
                {String(user.id) === String(editingUser._id) && (
                  <small>You cannot change your own administrator role.</small>
                )}
              </label>

              {usersError && (
                <div className="admin-message admin-error">{usersError}</div>
              )}

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="admin-cancel-button"
                  onClick={closeUserForm}
                  disabled={savingUser}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-add-button"
                  disabled={savingUser}
                >
                  {savingUser ? (
                    <LoaderCircle size={17} />
                  ) : (
                    <Pencil size={17} />
                  )}

                  {savingUser ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
