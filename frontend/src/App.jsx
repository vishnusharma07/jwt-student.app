import { useState, useEffect } from "react";
import "./App.css";

const API = "https://jwt-student-app-hewc.onrender.com/api";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLogin, setIsLogin] = useState(true);

  const [students, setStudents] = useState([]);
  const [name, setName] = useState("");
  const [course, setCourse] = useState("");
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("theme") !== "light"
  );
  const [toasts, setToasts] = useState([]);
  const [loading, setLoading] = useState(false);

  // Sync theme to body & localStorage
  useEffect(() => {
    document.body.className = darkMode ? "dark-theme" : "light-theme";
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  // Fetch students when logged in
  useEffect(() => {
    if (token) fetchStudents();
  }, [token]);

  // Custom animated pop-up toast trigger
  const showToast = (title, message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  };

  const fetchStudents = async () => {
    try {
      const res = await fetch(`${API}/students`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        setStudents(Array.isArray(data) ? data : []);
      } else {
        showToast("Session Notice", data.message || "Could not load students", "error");
      }
    } catch {
      showToast("Connection Error", "Unable to reach the server.", "error");
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    const endpoint = isLogin ? "/login" : "/register";
    try {
      const res = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("Auth Failed", data.message || "Invalid credentials", "error");
      } else if (isLogin) {
        localStorage.setItem("token", data.token);
        setToken(data.token);
        showToast("Welcome Back!", "Logged in successfully.", "success");
      } else {
        setIsLogin(true);
        showToast("Account Created", "You can now log in.", "success");
      }
    } catch {
      showToast("Server Error", "Failed to connect to authentication API.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    if (!name.trim() || !course.trim()) {
      showToast("Missing Fields", "Please enter both name and course.", "warning");
      return;
    }

    // Frontend duplicate check before calling backend
    const isDuplicate = students.some(
      (s) =>
        s.name.trim().toLowerCase() === name.trim().toLowerCase() &&
        s.course.trim().toLowerCase() === course.trim().toLowerCase()
    );
    if (isDuplicate) {
      showToast(
        "Duplicate Blocked!",
        `"${name}" is already enrolled in "${course}".`,
        "error"
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API}/addStudent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: name.trim(), course: course.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(
          "Duplicate / Error",
          data.message || "Could not add student.",
          "error"
        );
      } else {
        showToast(
          "Student Added! 🎉",
          `${name.trim()} (${course.trim()}) saved successfully.`,
          "success"
        );
        setName("");
        setCourse("");
        fetchStudents();
      }
    } catch {
      showToast("Network Error", "Could not reach backend.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setToken("");
    setStudents([]);
    showToast("Logged Out", "See you next time!", "info");
  };

  return (
    <div className="app-shell">
      {/* Live Animated Background Blobs */}
      <div className="bg-blob blob-1" />
      <div className="bg-blob blob-2" />
      <div className="bg-blob blob-3" />

      {/* Custom Floating Pop-up Toasts */}
      <div className="toast-container">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <div className="toast-icon">
              {t.type === "success" && "✓"}
              {t.type === "error" && "✕"}
              {t.type === "warning" && "!"}
              {t.type === "info" && "i"}
            </div>
            <div className="toast-body">
              <strong>{t.title}</strong>
              <p>{t.message}</p>
            </div>
            <div className="toast-progress" />
          </div>
        ))}
      </div>

      {/* Top Navigation Header with Your Profile & Dark Mode Toggle */}
      <header className="glass-header">
        <div className="profile-badge">
          <div className="avatar-ring">
            <img
              src="/profile.jpg"
              alt="Vishnu Sharma"
              onError={(e) => {
                e.currentTarget.style.display = "none";
                e.currentTarget.nextSibling.style.display = "flex";
              }}
            />
            <div className="avatar-fallback" style={{ display: "none" }}>
              VS
            </div>
          </div>
          <div className="profile-text">
            <h2>Garrepally Vishnu Dathathreya Sharma</h2>
            <span>B.Tech CSE-F • 25951A05W2</span>
          </div>
        </div>

        <div className="header-actions">
          <button
            className="theme-toggle"
            onClick={() => setDarkMode(!darkMode)}
            title="Toggle Dark / Light Mode"
          >
            {darkMode ? "☀️ Light" : "🌙 Dark"}
          </button>
          {token && (
            <button className="btn-logout" onClick={handleLogout}>
              Logout
            </button>
          )}
        </div>
      </header>

      <main className="main-content">
        {!token ? (
          <div className="glass-card auth-card">
            <h1>{isLogin ? "Student Portal Login" : "Create Account"}</h1>
            <p className="subtitle">Secured with JWT Authentication</p>
            <form onSubmit={handleAuth}>
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading ? "Please wait..." : isLogin ? "Sign In" : "Register"}
              </button>
            </form>
            <p className="switch-text">
              {isLogin ? "New here?" : "Already have an account?"}{" "}
              <span onClick={() => setIsLogin(!isLogin)}>
                {isLogin ? "Register now" : "Sign in"}
              </span>
            </p>
          </div>
        ) : (
          <div className="dashboard-grid">
            {/* Live Total Students Counter Card */}
            <div className="glass-card stat-card">
              <div className="stat-label">
                <span className="live-dot" /> Total Students Enrolled
              </div>
              <div className="stat-number">{students.length}</div>
              <div className="stat-sub">Live synced with MongoDB</div>
            </div>

            {/* Add Student Form */}
            <div className="glass-card form-card">
              <h3>Add New Student</h3>
              <form onSubmit={handleAddStudent} className="add-form">
                <input
                  type="text"
                  placeholder="Student Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <input
                  type="text"
                  placeholder="Course (e.g., B.Tech CSE)"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  required
                />
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? "Adding..." : "+ Add Student"}
                </button>
              </form>
            </div>

            {/* Students List */}
            <div className="glass-card list-card">
              <h3>Registered Students</h3>
              {students.length === 0 ? (
                <p className="empty-state">No students added yet. Add one above!</p>
              ) : (
                <div className="student-list">
                  {students.map((student, idx) => (
                    <div key={student._id || idx} className="student-row">
                      <div className="student-avatar">
                        {student.name?.charAt(0).toUpperCase()}
                      </div>
                      <div className="student-info">
                        <strong>{student.name}</strong>
                        <span>{student.course}</span>
                      </div>
                      <span className="index-pill">#{idx + 1}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}