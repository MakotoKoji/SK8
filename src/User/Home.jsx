import { useState } from "react";
import { useNavigate } from "react-router-dom";
import mainVideo from "../assets/paolotricks-video.mp4";
import Navbar from "../Components/Navbar.jsx";
import "./Home.css";

// ─── Placeholder images ───────────────────────────────────────────────────────
const DECK_IMG   = null;
const WHEEL_IMG  = null;
const GRIP_IMG   = null;
const TRUCK_IMG  = null;

const FEATURED_BUILDS = [
  { id: 1, name: "Warning",     user: "Clan_ghostat",   stars: 256, img: null },
  { id: 2, name: "BirdHouse",   user: "Ralph_Handle247", stars: 240, img: null },
  { id: 3, name: "Akatsuki",    user: "Mad.O_Bratty",   stars: 203, img: null },
  { id: 4, name: "Serpent jap", user: "rizayacho_",     stars: 218, img: null },
];

function Main() {
    const navigate = useNavigate();
    return (
      <section className="Main">
        <div className="main-text">
          <h1>
            Build Your<br />
            <span className="accent">Perfect Ride</span>
          </h1>
          <p className="main-sub">Deck. Griptape. Trucks. Wheels. Your style.</p>
          <div className="main-cta">
            <button className="btn-primary" onClick={() => navigate("/customize")}>Start Customizing</button>
            <button className="btn-outline" onClick={() => navigate("/browse")}>Browse Designs</button>
          </div>
        </div>
  
        <div className="main-board">
          <video
            className="main-video"
            autoPlay
            loop
            muted
            playsInline
          >
            <source src={mainVideo} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
      </section>
    );
  }

  const CATEGORIES = [
    { key: "deck",   label: "Custom Decks",    img: DECK_IMG,  icon: "🛹" },
    { key: "wheels", label: "Wheels Selection", img: WHEEL_IMG, icon: "⚙️" },
    { key: "grip",   label: "Custom Griptape",  img: GRIP_IMG,  icon: "🔲" },
    { key: "trucks", label: "Trucks Option",    img: TRUCK_IMG, icon: "🔩" },
  ];

  function CategoryGrid() {
    const [active, setActive] = useState("deck");
  
    return (
      <div className="category-grid">
        {CATEGORIES.map((cat) => (
          <div
            key={cat.key}
            className={`category-card ${active === cat.key ? "active" : ""}`}
            onClick={() => setActive(cat.key)}
          >
            <div className="category-img-wrap">
              {cat.img ? (
                <img src={cat.img} alt={cat.label} />
              ) : (
                <div className="img-placeholder category-placeholder">
                  <span>{cat.icon}</span>
                  <small>{cat.label} image</small>
                </div>
              )}
            </div>
            <p className="category-label">{cat.label}</p>
          </div>
        ))}
      </div>
    );
  }

  function BuildCard({ build }) {
    return (
      <div className="build-card">
        <div className="build-img-wrap">
          {build.img ? (
            <img src={build.img} alt={build.name} />
          ) : (
            <div className="img-placeholder build-placeholder">
              <span>🛹</span>
              <small>{build.name} board</small>
            </div>
          )}
        </div>
        <div className="build-info">
          <h3 className="build-name">{build.name}</h3>
          <div className="build-meta">
            <span className="build-user">
              <HeartIcon /> {build.user}
            </span>
            <span className="build-stars">
              <StarIcon /> {build.stars}
            </span>
          </div>
          <button className="btn-remix">
            <HeartIcon /> Remix This Build
          </button>
        </div>
      </div>
    );
  }

  function FeaturedBuilds() {
    return (
      <section className="featured">
        <h2 className="section-title">Featured Builds</h2>
        <div className="builds-grid">
          {FEATURED_BUILDS.map((build) => (
            <BuildCard key={build.id} build={build} />
          ))}
        </div>
      </section>
    );
  }

  // ─── Inline SVG icons ─────────────────────────────────────────────────────────
function HeartIcon() {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    );
  }
  
  function StarIcon() {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="#84cc16" stroke="#84cc16" strokeWidth="1">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    );
  }

  export default function Home() {
    return (
      <div className="app">
        <Navbar />
        <main>
          <Main />
          <CategoryGrid />
          <FeaturedBuilds />
        </main>
      </div>
    );
  }