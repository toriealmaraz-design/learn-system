import { Outlet, Link } from "react-router-dom";
import "../styles/tokens.css";

export default function AppShell() {
  return (
    <div className="app-shell">
      <header>
        <Link to="/">
          <span className="logo">Study Portal</span>
        </Link>

        <nav>
          <Link to="/lesson/malvin/math/home">Malvin (JHS 1)</Link>
          <Link to="/lesson/mordecai/math/home">Mordecai (Class 4)</Link>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>

      <footer>
        <p>© 2026 Study Portal • Ghana Basic Education</p>
      </footer>
    </div>
  );
}