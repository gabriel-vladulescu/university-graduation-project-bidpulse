import { Bell, Gavel, Moon, Plus, Sun, UserRound } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { apiRequest, clearToken, getToken, NotificationItem, setToken, User } from "./api";
import { createSocket } from "./socket";
import AuctionDetailPage from "./pages/AuctionDetailPage";
import AuctionsPage from "./pages/AuctionsPage";
import CreateAuctionPage from "./pages/CreateAuctionPage";
import IntroPage from "./pages/IntroPage";
import NotificationsPage from "./pages/NotificationsPage";
import ProfilePage from "./pages/ProfilePage";
import ProjectPage from "./pages/ProjectPage";

function Layout({ user, unreadCount, notice, onLogout, children }: { user: User | null; unreadCount: number; notice: { message: string; auctionId?: string } | null; onLogout: () => void; children: React.ReactNode }) {
  const location = useLocation();
  const [theme, setTheme] = useState<"light" | "dark">(() => (localStorage.getItem("bidpulse_theme") as "light" | "dark") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("bidpulse_theme", theme);
  }, [theme]);

  return (
    <div>
      <header className="topbar">
        <Link to="/auctions" className="brand">
          <Gavel size={24} />
          <span>BidPulse</span>
        </Link>
        <nav>
          <Link to="/">Home</Link>
          <Link to="/auctions">Auctions</Link>
          <Link to="/about">About</Link>
          {user && <Link to="/create-auction"><Plus size={16} /> Create</Link>}
          {user && (
            <Link to="/notifications" className="notification-link">
              <Bell size={16} /> Notifications
              {unreadCount > 0 && <span className="nav-badge">{unreadCount}</span>}
            </Link>
          )}
          {user ? (
            <Link to="/profile" className="profile-nav" title="Profile">
              <UserRound size={18} />
              <span>{user.fullName}</span>
            </Link>
          ) : (
            <Link to="/login"><UserRound size={16} /> Login</Link>
          )}
          <button className="theme-toggle" onClick={() => setTheme(t => t === "light" ? "dark" : "light")} title="Toggle theme">
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        </nav>
      </header>
      {notice && (
        <div className="global-toast">
          <Bell size={18} />
          <span>{notice.message}</span>
          {notice.auctionId && <Link to={`/auctions/${notice.auctionId}`}>View auction</Link>}
        </div>
      )}
      <main className="shell page-transition" key={location.pathname}>{children}</main>
      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <Gavel size={20} />
            <span>BidPulse</span>
          </div>
          <div className="footer-links">
            <Link to="/auctions">Auctions</Link>
            <Link to="/about">About</Link>
            <Link to="/register">Sign Up</Link>
          </div>
          <p className="footer-copy">&copy; {new Date().getFullYear()} BidPulse. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

function AuthPage({ mode, onLogin }: { mode: "login" | "register"; onLogin: (token: string) => Promise<void> }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: "", password: "" });
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");

    try {
      if (mode === "register") {
        await apiRequest("/auth/register", {
          method: "POST",
          body: JSON.stringify(form)
        });
        navigate("/login");
        return;
      }

      const result = await apiRequest<{ token: string }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: form.email, password: form.password })
      });
      await onLogin(result.token);
      navigate("/auctions");
    } catch (error: any) {
      setError(error.message);
    }
  }

  return (
    <section className="auth-panel">
      <div>
        <p className="eyebrow">BidPulse</p>
        <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="muted">Use one account to create auctions, place bids, and receive live notifications.</p>
      </div>
      <form className="card form-card" onSubmit={submit}>
        {mode === "register" && (
          <label>
            Full name
            <input value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} />
          </label>
        )}
        <label>
          Email
          <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
        </label>
        <label>
          Password
          <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
        </label>
        {error && <div className="error">{error}</div>}
        <button className="primary-button" type="submit">{mode === "login" ? "Login" : "Register"}</button>
        <Link to={mode === "login" ? "/register" : "/login"} className="muted-link">
          {mode === "login" ? "Need an account?" : "Already have an account?"}
        </Link>
      </form>
    </section>
  );
}

function Protected({ user, children }: { user: User | null; children: React.ReactNode }) {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notice, setNotice] = useState<{ message: string; auctionId?: string } | null>(null);
  const [loading, setLoading] = useState(true);

  async function refreshUnreadCount() {
    if (!getToken()) {
      setUnreadCount(0);
      return;
    }

    try {
      const notifications = await apiRequest<NotificationItem[]>("/notifications");
      setUnreadCount(notifications.filter((notification) => !notification.read).length);
    } catch {
      setUnreadCount(0);
    }
  }

  async function loadUser() {
    const token = getToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const profile = await apiRequest<User>("/auth/me");
      setUser(profile);
      await refreshUnreadCount();
    } catch {
      clearToken();
      setUser(null);
      setUnreadCount(0);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUser();
  }, []);

  useEffect(() => {
    const handleNotification = () => {
      refreshUnreadCount();
    };
    window.addEventListener("bidpulse-notification", handleNotification);
    return () => window.removeEventListener("bidpulse-notification", handleNotification);
  }, []);

  useEffect(() => {
    if (!user || !getToken()) {
      return;
    }

    const socket = createSocket();
    socket.on("notification", (message: { message: string; auctionId?: string }) => {
      setNotice(message);
      setUnreadCount((current) => current + 1);
      setTimeout(refreshUnreadCount, 800);
      setTimeout(() => setNotice(null), 6500);
    });

    return () => {
      socket.disconnect();
    };
  }, [user?.id]);

  const authHandlers = useMemo(() => ({
    async login(token: string) {
      setToken(token);
      await loadUser();
    },
    logout() {
      clearToken();
      setUser(null);
      setUnreadCount(0);
      setNotice(null);
      navigate("/login");
    }
  }), [navigate]);

  if (loading) {
    return <div className="loading">Loading BidPulse...</div>;
  }

  return (
    <Layout user={user} unreadCount={unreadCount} notice={notice} onLogout={authHandlers.logout}>
      <Routes>
        <Route path="/" element={<IntroPage user={user} />} />
        <Route path="/about" element={<ProjectPage />} />
        <Route path="/login" element={<AuthPage mode="login" onLogin={authHandlers.login} />} />
        <Route path="/register" element={<AuthPage mode="register" onLogin={authHandlers.login} />} />
        <Route path="/auctions" element={<AuctionsPage user={user} />} />
        <Route path="/auctions/:id" element={<AuctionDetailPage user={user} />} />
        <Route path="/create-auction" element={<Protected user={user}><CreateAuctionPage /></Protected>} />
        <Route path="/notifications" element={<Protected user={user}><NotificationsPage onChange={refreshUnreadCount} /></Protected>} />
        <Route path="/profile" element={<Protected user={user}><ProfilePage user={user!} onLogout={authHandlers.logout} /></Protected>} />
      </Routes>
    </Layout>
  );
}
