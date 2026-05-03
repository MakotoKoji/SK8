import { Link } from "react-router-dom";

export default function Navbar() {
    return (
    <nav className="navbar">
        <div className="nav-brand">
        {/* Replace with your SVG logo */}
        <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10 }}>
            <span className="nav-logo">🛹</span>
            <span className="nav-title">
              SK<span style={{ color: '#84cc16' }}>8</span>
            </span>
          </Link>
        </div>
        <ul className="nav-links">
          <li><Link to="/customize">Customize</Link></li>
          <li><Link to="/browse">Designs</Link></li>
          <li><a href="#">Community</a></li>
          <li><a href="#">Learn</a></li>
        </ul>
        <div className="nav-actions">
          <Link to="/signin" className="btn-signin">Sign In</Link>
          <Link to="/signup" className="btn-signup">Sign Up</Link>
        </div>
      </nav>
    );
}