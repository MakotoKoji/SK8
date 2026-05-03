import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import { Link } from "react-router-dom";
import Navbar from "../Components/Navbar.jsx";
import "./Sign.css";

export default function SignIn() {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  return (
    <div className="app auth-page">
      <Navbar />

      <main className="auth-shell">
        <section className="auth-panel auth-copy">
          <p className="auth-kicker">WELCOME BACK</p>

          <h1>Sign In to Continue</h1>

          <p className="auth-text">
            Jump back in and continue building your setup.
          </p>

          <div className="auth-highlights">
            <div className="auth-chip">Fast setup</div>
            <div className="auth-chip">Save your builds</div>
            <div className="auth-chip">Join the community</div>
          </div>
        </section>

        <section className="auth-panel auth-form-panel">
          <div className="auth-form-header">
            <h2>Sign In</h2>
            <p>Enter your account details below.</p>
          </div>

          <form
            className="auth-form"
            onSubmit={async (e) => {
              e.preventDefault();

              if (!login || !password) {
                alert("Please fill in all fields");
                return;
              }

              setLoading(true);

              try {
                const res = await fetch("http://localhost:8080/api/auth/login", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json"
                  },
                  body: JSON.stringify({
                    login,
                    password
                  })
                });

                let data;
                try {
                  data = await res.json();
                } catch {
                  data = {};
                }

                if (res.ok) {
                  localStorage.setItem("token", data.token);
                  navigate("/");
                } else {
                  alert(data.message || "Invalid credentials");
                }

              } catch (err) {
                console.error(err);
                alert("Server error");
              }

              setLoading(false);
            }}
          >
            <div className="auth-field">
              <label>Email</label>
              <input 
                type="text"
                placeholder="Email or Username"
                value={login}
                onChange={(e) => setLogin(e.target.value)}
              />
            </div>

            <div className="auth-field">
              <label>Password</label>
              <input 
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="auth-row">
              <label className="auth-remember">
                <input type="checkbox" />
                <span>Remember me</span>
              </label>

              <a href="#" className="auth-link">Forgot password?</a>
            </div>

            <button type="submit" disabled={loading} className="btn-primary auth-submit">
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="auth-switch">
            No account yet?{" "}
            <Link to="/signup">Sign Up</Link>
          </p>
        </section>
      </main>
    </div>
  );
}