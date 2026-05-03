import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import { Link } from "react-router-dom";
import Navbar from "../Components/Navbar.jsx";
import "./Sign.css";

export default function SignUp() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  return (
    
    <div className="app auth-page">
      <Navbar />

      <main className="auth-shell">
        <section className="auth-panel auth-copy">
          <p className="auth-kicker">JOIN THE COMMUNITY</p>

          <h1>Create Your Account</h1>

          <p className="auth-text">
            Create an account to save builds, remix designs, and track your custom ride.
          </p>

          <div className="auth-highlights">
            <div className="auth-chip">Fast setup</div>
            <div className="auth-chip">Save your builds</div>
            <div className="auth-chip">Join the community</div>
          </div>
        </section>

        <section className="auth-panel auth-form-panel">
          <div className="auth-form-header">
            <h2>Sign Up</h2>
            <p>Fill in your details to get started.</p>
          </div>

          <form
            className="auth-form"
            onSubmit={async (e) => {
              e.preventDefault();

              if (!username || !email || !password || !confirmPassword) {
                alert("Please fill in all fields");
                return;
              }

              if (password !== confirmPassword) {
                alert("Passwords do not match");
                return;
              }

              setLoading(true);

              try {
                const res = await fetch("http://localhost:8080/api/auth/register", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json"
                  },
                  body: JSON.stringify({
                    username,
                    email,
                    password
                  })
                });
                
                console.log("STATUS:", res.status);
                console.log("OK:", res.ok);
                
                const raw = await res.text();
                console.log("RAW RESPONSE:", raw);
                
                let data;
                try {
                  data = JSON.parse(raw);
                } catch {
                  data = { message: raw };
                }

                if (res.ok) {
                  alert("Registered successfully!");
                  navigate("/signin");
                } else {
                  alert(data.message || "Registration failed");
                }

              } catch (err) {
                console.error(err);
                alert("Server error");
              }

              setLoading(false);
            }}
          >
            <div className="auth-field">
              <label>Username</label>
              <input 
                type="text" 
                placeholder="Your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>

            <div className="auth-field">
              <label>Email</label>
              <input 
                type="email" 
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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

            <div className="auth-field">
              <label>Confirm Password</label>
              <input 
                type="password"
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <div className="auth-row">
              <span className="auth-note">
                By signing up, you agree to the terms.
              </span>
            </div>

            <button type="submit" disabled={loading} className="btn-primary auth-submit">
              {loading ? "Creating..." : "Create Account"}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?{" "}
            <Link to="/signin">Sign In</Link>
          </p>
        </section>
      </main>
    </div>
  );
}