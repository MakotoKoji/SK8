import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Browse.css";
import img1 from "../assets/22.jpg"
import img2 from "../assets/33.jpg"
import img3 from "../assets/44.jpg"

// ─── Mock Data ────────────────────────────────────────────────────────────────
const ALL_BOARDS = [
  { id: 1,  name: "BirdHouse",   user: "Ralph_Rondubs12", rating: 4.9, price: 89,  brand: "BirdHouse", category: "Complete",  tags: ["skull","art"],    img: img1 },
  { id: 2,  name: "Akatsuki",    user: "Neal O. Botay",   rating: 4.9, price: 95,  brand: "Akatsuki",  category: "Deck",      tags: ["anime","red"],    img: null },
  { id: 3,  name: "Serpent jap", user: "ドラゴン",          rating: 4.8, price: 110, brand: "Dragon Co", category: "Complete",  tags: ["japanese","art"], img: img2 },
  { id: 4,  name: "Warning",     user: "Gian_gabagax",    rating: 5.0, price: 75,  brand: "WarningCo", category: "Deck",      tags: ["street","bold"],  img: null },
  { id: 5,  name: "Warning",     user: "Gian_gabagax",    rating: 5.0, price: 75,  brand: "WarningCo", category: "Complete",  tags: ["street","bold"],  img: img3 },
  { id: 6,  name: "Warning",     user: "Gian_gabagax",    rating: 5.0, price: 75,  brand: "WarningCo", category: "Deck",      tags: ["street","bold"],  img: null },
  { id: 7,  name: "Akatsuki V2", user: "Neal O. Botay",   rating: 4.7, price: 99,  brand: "Akatsuki",  category: "Complete",  tags: ["anime","dark"],   img: null },
  { id: 8,  name: "Serpent jap", user: "ドラゴン",          rating: 4.8, price: 110, brand: "Dragon Co", category: "Deck",      tags: ["japanese","art"], img: null },
  { id: 9,  name: "Serpent jap", user: "ドラゴン",          rating: 4.8, price: 110, brand: "Dragon Co", category: "Complete",  tags: ["japanese","art"], img: null },
  { id: 10, name: "Phantom",     user: "Clan_ghostat",    rating: 4.6, price: 85,  brand: "Phantom",   category: "Complete",  tags: ["dark","minimal"], img: null },
  { id: 11, name: "FireLine",    user: "sk8r_x",          rating: 4.5, price: 92,  brand: "BirdHouse", category: "Deck",      tags: ["flame","bold"],   img: null },
  { id: 12, name: "Neon Ghost",  user: "Mad.O_Bratty",    rating: 4.3, price: 68,  brand: "Phantom",   category: "Deck",      tags: ["neon","minimal"], img: null },
  { id: 13, name: "Street Glide 52mm", user: "wheel_wizard", rating: 4.7, price: 35, brand: "Spitfire", category: "Wheels", tags: ["street","smooth"], img: null },
  { id: 14, name: "Cruiser Soft 54mm", user: "rollin_fast", rating: 4.5, price: 30, brand: "OJ Wheels", category: "Wheels", tags: ["cruising","soft"], img: null },
  { id: 15, name: "Park Performance 53mm", user: "airtime_kid", rating: 4.8, price: 40, brand: "Bones", category: "Wheels", tags: ["park","durable"], img: null },
  { id: 16, name: "Thunder Pro 147", user: "grind_god", rating: 4.9, price: 45, brand: "Thunder", category: "Trucks", tags: ["light","responsive"], img: null },
  { id: 17, name: "Independent 149 Classic", user: "rail_slayer", rating: 4.8, price: 50, brand: "Independent", category: "Trucks", tags: ["strong","stable"], img: null },
  { id: 18, name: "Venture Low 5.2", user: "flip_tricks", rating: 4.6, price: 42, brand: "Venture", category: "Trucks", tags: ["low","technical"], img: null },
];

const CATEGORIES  = ["All", "Complete", "Deck", "Wheels", "Trucks"];
const BRANDS      = ["BirdHouse", "Akatsuki", "Dragon Co", "WarningCo", "Phantom"];
const PRICE_RANGES = [
  { label: "Under $75",   min: 0,   max: 75       },
  { label: "$75 – $95",  min: 75,  max: 95       },
  { label: "$95 – $110", min: 95,  max: 110      },
  { label: "Over $110",  min: 110, max: Infinity  },
];
const SORT_OPTIONS = ["Featured", "Top Rated", "Price: Low to High", "Price: High to Low", "Newest"];

const PLACEHOLDER_COLORS = [
  ["#8B0000","#2a0000"], ["#1a1a2e","#16213e"], ["#1a1a1a","#2d2d2d"],
  ["#f59e0b","#92400e"], ["#dc2626","#7f1d1d"], ["#16a34a","#14532d"],
  ["#7c3aed","#4c1d95"], ["#0369a1","#0c4a6e"], ["#be185d","#831843"],
  ["#ea580c","#7c2d12"], ["#0f766e","#134e4a"], ["#4338ca","#1e1b4b"],
];

// ─── Board Card ───────────────────────────────────────────────────────────────
function BoardCard({ board, index }) {
  const [hovered, setHovered] = useState(false);
  const [c1, c2] = PLACEHOLDER_COLORS[index % PLACEHOLDER_COLORS.length];

  return (
    <div
      className={`board-card ${hovered ? "hovered" : ""}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="card-img-wrap" style={{ background: `linear-gradient(145deg, ${c1}, ${c2})` }}>
        {board.img ? (
          <img src={board.img} alt={board.name} className="card-img" />
        ) : (
          <div className="card-img-placeholder">
            <svg viewBox="0 0 60 150" width="55" height="138" opacity="0.15">
              <path d="M30,4 C40,4 49,10 51,23 L54,120 C54,133 44,146 30,146 C16,146 6,133 6,120 L9,23 C11,10 20,4 30,4 Z" fill="#fff"/>
              <ellipse cx="15" cy="35" rx="5" ry="5" fill="#fff"/>
              <ellipse cx="45" cy="35" rx="5" ry="5" fill="#fff"/>
              <ellipse cx="15" cy="115" rx="5" ry="5" fill="#fff"/>
              <ellipse cx="45" cy="115" rx="5" ry="5" fill="#fff"/>
            </svg>
            <span className="placeholder-label">{board.name}</span>
          </div>
        )}

        <div className="card-overlay">
          <button className="card-remix-btn">Remix This Build</button>
          <button className="card-view-btn">Quick View</button>
        </div>

        <div className="card-rating-badge">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="#facc15" stroke="#facc15" strokeWidth="1">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
          {board.rating.toFixed(1)}
        </div>
      </div>

      <div className="card-info">
        <div className="card-name-row">
          <h3 className="card-name">{board.name}</h3>
          <span className="card-price">${board.price}</span>
        </div>
        <div className="card-meta">
          <span className="card-user">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
            </svg>
            {board.user}
          </span>
          <span className="card-category">{board.category}</span>
        </div>
        <div className="card-tags">
          {board.tags.map(t => <span key={t} className="card-tag">#{t}</span>)}
        </div>
      </div>
    </div>
  );
}

// ─── Filter Checkbox ──────────────────────────────────────────────────────────
function FilterCheck({ label, checked, onChange, radio }) {
  return (
    <label className="filter-check">
      <input type={radio ? "radio" : "checkbox"} checked={checked} onChange={onChange} />
      <span className="check-box">{checked && "✓"}</span>
      <span className="check-label">{label}</span>
    </label>
  );
}

// ─── Browse Page ──────────────────────────────────────────────────────────────
export default function Browse() {
  const navigate = useNavigate();

  const [search,         setSearch]         = useState("");
  const [sortBy,         setSortBy]         = useState("Featured");
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [selectedPrice,  setSelectedPrice]  = useState(null);

  const toggleBrand = (brand) =>
    setSelectedBrands(prev =>
      prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]
    );

  const filtered = useMemo(() => {
    let list = [...ALL_BOARDS];

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(b =>
        b.name.toLowerCase().includes(q) ||
        b.user.toLowerCase().includes(q) ||
        b.tags.some(t => t.includes(q))
      );
    }
    if (activeCategory !== "All")    list = list.filter(b => b.category === activeCategory);
    if (selectedBrands.length > 0)   list = list.filter(b => selectedBrands.includes(b.brand));
    if (selectedPrice !== null) {
      const r = PRICE_RANGES[selectedPrice];
      list = list.filter(b => b.price >= r.min && b.price < r.max);
    }

    switch (sortBy) {
      case "Top Rated":           list.sort((a,b) => b.rating - a.rating); break;
      case "Price: Low to High":  list.sort((a,b) => a.price  - b.price);  break;
      case "Price: High to Low":  list.sort((a,b) => b.price  - a.price);  break;
      default: break;
    }

    return list;
  }, [search, activeCategory, selectedBrands, selectedPrice, sortBy]);

  const hasActiveFilters = selectedBrands.length > 0 || selectedPrice !== null || activeCategory !== "All";

  return (
    <div className="browse-page">

      {/* ─── Slim header: logo + back only ─── */}
      <header className="browse-header">
        <div className="browse-logo">
        <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10 }}>
          <span className="nav-logo">🛹</span>
          <span className="nav-title">
            SK<span style={{ color: '#84cc16' }}>8</span>
          </span>
        </Link>
        </div>
        <button className="browse-back" onClick={() => navigate(-1)}>← Back</button>
      </header>

      <div className="browse-body">

        {/* ══ SIDEBAR — always visible, no scroll, no toggle ══ */}
        <aside className="browse-sidebar">
          <h2 className="sidebar-title">Search Filters</h2>

          {/* Categories */}
          <div className="filter-section">
            <h3 className="filter-heading">Categories</h3>
            {CATEGORIES.map(cat => (
              <FilterCheck
                key={cat}
                label={cat}
                radio
                checked={activeCategory === cat}
                onChange={() => setActiveCategory(cat)}
              />
            ))}
          </div>

          {/* Brands */}
          <div className="filter-section">
            <h3 className="filter-heading">Brand</h3>
            {BRANDS.map(brand => (
              <FilterCheck
                key={brand}
                label={brand}
                checked={selectedBrands.includes(brand)}
                onChange={() => toggleBrand(brand)}
              />
            ))}
            {selectedBrands.length > 0 && (
              <button className="filter-clear" onClick={() => setSelectedBrands([])}>
                Clear brands
              </button>
            )}
          </div>

          {/* Price Range */}
          <div className="filter-section">
            <h3 className="filter-heading">Price Range</h3>
            {PRICE_RANGES.map((range, i) => (
              <FilterCheck
                key={range.label}
                label={range.label}
                radio
                checked={selectedPrice === i}
                onChange={() => setSelectedPrice(selectedPrice === i ? null : i)}
              />
            ))}
            {selectedPrice !== null && (
              <button className="filter-clear" onClick={() => setSelectedPrice(null)}>
                Clear price
              </button>
            )}
          </div>

          {/* Reset all */}
          {hasActiveFilters && (
            <div className="filter-section">
              <button
                className="filter-reset-all"
                onClick={() => { setSelectedBrands([]); setSelectedPrice(null); setActiveCategory("All"); }}
              >
                Reset All Filters
              </button>
            </div>
          )}
        </aside>

        {/* ══ MAIN ══ */}
        <main className="browse-main">

          {/* Toolbar: results count + search + sort — all in one row */}
          <div className="browse-toolbar">
            <span className="results-count">
              {filtered.length} {filtered.length === 1 ? "board" : "boards"} found
            </span>

            <div className="toolbar-right">
              {/* Search — compact, beside sort */}
              <div className="toolbar-search-wrap">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="toolbar-search-icon">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                </svg>
                <input
                  className="toolbar-search"
                  type="text"
                  placeholder="Search..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
                {search && (
                  <button className="toolbar-search-clear" onClick={() => setSearch("")}>✕</button>
                )}
              </div>

              {/* Sort */}
              <div className="sort-wrap">
                <label className="sort-label">Sort by</label>
                <select
                  className="sort-select"
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value)}
                >
                  {SORT_OPTIONS.map(o => <option key={o}>{o}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Grid */}
          {filtered.length > 0 ? (
            <div className="boards-grid">
              {filtered.map((board, i) => (
                <BoardCard key={board.id} board={board} index={i} />
              ))}
            </div>
          ) : (
            <div className="no-results">
              <span>🛹</span>
              <p>No boards match your filters.</p>
              <button onClick={() => { setSearch(""); setSelectedBrands([]); setSelectedPrice(null); setActiveCategory("All"); }}>
                Clear all filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
