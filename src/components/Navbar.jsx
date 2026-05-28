import React from "react";
import { useNavigate, Link } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();
  const userId = sessionStorage.getItem("userId");
  const isLoggedIn = !!sessionStorage.getItem("token");

  const handleLogout = () => {
    sessionStorage.clear();
    navigate("/login");
  };

  return (
    <nav className="nav">
      <Link to={isLoggedIn ? "/dashboard" : "/login"} className="nav-logo">
        Match<span>ify</span>
      </Link>

      <div className="nav-links">
        {isLoggedIn ? (
          <>
            <Link to="/dashboard" className="nav-btn nav-btn-ghost">Home</Link>
            <Link to="/profile" className="nav-btn nav-btn-ghost">Profile</Link>
            <Link to="/matches" className="nav-btn nav-btn-ghost">Matches</Link>
            <button className="nav-btn nav-btn-outline" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-btn nav-btn-ghost">Login</Link>
            <Link to="/register" className="nav-btn nav-btn-primary">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
