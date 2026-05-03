import { useState, useRef, useCallback, useEffect, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import "./Customize.css";

// ─── Data ─────────────────────────────────────────────────────────────────────
const BOARD_SHAPES = {
  Classic:      { label: "Classic",    sizes: [7.75,8.0,8.125,8.25,8.375,8.5,8.7], path: "M60,8 C80,8 98,20 102,45 L108,240 C108,265 88,292 60,292 C32,292 12,265 12,240 L18,45 C22,20 40,8 60,8 Z" },
  Popsicle:     { label: "Popsicle",   sizes: [8.0,8.25,8.5],                       path: "M60,10 C74,10 94,16 98,40 L104,248 C104,270 84,292 60,292 C36,292 16,270 16,248 L22,40 C26,16 46,10 60,10 Z" },
  Cruiser:      { label: "Cruiser",    sizes: [8.5,8.75],                           path: "M60,4 C88,4 106,24 108,54 L112,228 C112,262 90,296 60,296 C30,296 8,262 8,228 L12,54 C14,24 32,4 60,4 Z" },
  "Old School": { label: "Old School", sizes: [7.75,8.0,8.125,8.25,8.5],            path: "M60,10 C76,10 95,22 98,46 L104,240 C104,265 85,291 60,291 C35,291 16,265 16,240 L22,46 C25,22 44,10 60,10 Z" },
};

const TRUCK_SIZES = ["5.0\"","5.25\"","5.5\""];
const TRUCK_SCALE = { "5.0\"":0.88, "5.25\"":1.0, "5.5\"":1.1 };

// Wheel sizes 50mm–60mm, scale → visual wheel radius in 3D/SVG
const WHEEL_SIZES = [50,52,54,56,58,60];
const WHEEL_SIZE_SCALE = { 50:0.80, 52:0.87, 54:0.93, 56:1.0, 58:1.07, 60:1.14 };

const WOOD_COLORS = [
  { id:"natural", label:"Natural", color:"#D4A96A" },
  { id:"maple",   label:"Maple",   color:"#C8833A" },
  { id:"dark",    label:"Dark",    color:"#7B4F2E" },
  { id:"black",   label:"Black",   color:"#1a1a1a" },
  { id:"white",   label:"White",   color:"#F0EDE8" },
  { id:"blue",    label:"Blue",    color:"#2563EB" },
  { id:"red",     label:"Red",     color:"#DC2626" },
  { id:"green",   label:"Green",   color:"#16A34A" },
  { id:"pink",    label:"Pink",    color:"#FFC0CB" },
];

const TRUCK_OPTIONS = [
  { id:"silver", label:"Silver", color:"#C0C0C0", price:12 },
  { id:"black",  label:"Black",  color:"#333333", price:12 },
  { id:"gold",   label:"Gold",   color:"#D4AF37", price:18 },
  { id:"raw",    label:"Raw",    color:"#A8A8A8", price:10 },
];

// Wheel color stays white for now — sizing is the variable
const WHEEL_COLOR = "#F0F0F0";

// Browse modal data by category
const BROWSE_DATA = {
  Decks: [
    { id:1,  name:"BirdHouse",    user:"Ralph_R",    rating:4.9, bg:"#8B0000", tag:"skull"    },
    { id:2,  name:"Akatsuki",     user:"Neal O.",     rating:4.9, bg:"#1a1a2e", tag:"anime"    },
    { id:3,  name:"Serpent Jap",  user:"ドラゴン",    rating:4.8, bg:"#2d2d2d", tag:"japanese" },
    { id:4,  name:"Warning",      user:"Gian_g",      rating:5.0, bg:"#92400e", tag:"street"   },
    { id:5,  name:"Phantom",      user:"Clan_ghost",  rating:4.6, bg:"#1e1b4b", tag:"dark"     },
    { id:6,  name:"FireLine",     user:"sk8r_x",      rating:4.5, bg:"#7c2d12", tag:"flame"    },
    { id:7,  name:"Neon Ghost",   user:"Mad.O",       rating:4.3, bg:"#134e4a", tag:"neon"     },
    { id:8,  name:"Clan Classic", user:"Clan_ghost",  rating:4.4, bg:"#1f2937", tag:"classic"  },
    { id:9,  name:"Dragon Ink",   user:"ドラゴン",    rating:4.7, bg:"#2d1515", tag:"japanese" },
    { id:10, name:"Zero Skull",   user:"sk8r_x",      rating:4.8, bg:"#111111", tag:"skull"    },
  ],
  Wheels: [
    { id:11, name:"Spitfire 52mm",   user:"spitfire_co",  rating:4.8, bg:"#dc2626", tag:"street"   },
    { id:12, name:"OJ Wheels 54mm",  user:"oj_official",  rating:4.7, bg:"#f59e0b", tag:"park"     },
    { id:13, name:"Bones STF 56mm",  user:"bones_co",     rating:4.9, bg:"#1a1a1a", tag:"street"   },
    { id:14, name:"Ricta 52mm",      user:"ricta_wheels", rating:4.6, bg:"#3b82f6", tag:"smooth"   },
    { id:15, name:"Spitfire 54mm",   user:"spitfire_co",  rating:4.8, bg:"#ef4444", tag:"cruising" },
    { id:16, name:"Clouds 60mm",     user:"cloud_ride",   rating:4.5, bg:"#8b5cf6", tag:"cruiser"  },
  ],
  Trucks: [
    { id:17, name:"Independent 149", user:"indy_trucks",  rating:4.9, bg:"#374151", tag:"street"   },
    { id:18, name:"Thunder 148",     user:"thunder_co",   rating:4.8, bg:"#1e40af", tag:"light"    },
    { id:19, name:"Venture 5.25",    user:"venture_sk8",  rating:4.7, bg:"#111827", tag:"park"     },
    { id:20, name:"Ace AF1 55",      user:"ace_trucks",   rating:4.6, bg:"#92400e", tag:"carving"  },
    { id:21, name:"Tensor Mag",      user:"tensor_co",    rating:4.5, bg:"#064e3b", tag:"light"    },
    { id:22, name:"Royal Standard",  user:"royal_trucks", rating:4.4, bg:"#7c3aed", tag:"street"   },
  ],
};

const TABS = ["Shape","Wood Color","Trucks","Wheels"];

// ─────────────────────────────────────────────────────────────────────────────
// 3D BOARD SCENE
// ─────────────────────────────────────────────────────────────────────────────
function BoardMesh({ woodColor, truckColor, wheelColor, wheelSize, boardSize, shape }) {
  const groupRef  = useRef();
  const textureRef = useRef();

  // Gentle auto-rotate, pausable when user is dragging (OrbitControls handles that)
  useFrame((_, delta) => {
    if (groupRef.current) groupRef.current.rotation.y += delta * 0.3;
  });

  const allSizes   = Object.values(BOARD_SHAPES).flatMap(s => s.sizes);
  const minSize    = Math.min(...allSizes);
  const maxSize    = Math.max(...allSizes);
  const widthScale = 0.85 + ((boardSize - minSize) / (maxSize - minSize)) * 0.3;

  const wScale     = WHEEL_SIZE_SCALE[wheelSize] ?? 1.0;
  const wheelR     = 0.28 * wScale;
  const axleHalf   = 0.72 * (TRUCK_SCALE[truckColor] ?? 1.0); // re-use truck size scale for axle
  const deckW      = 2.0  * widthScale;
  const deckL      = 6.8;
  const deckH      = 0.12;

  // Shape tweaks: cruiser is wider/fatter, old school has kick tail offset
  const noseKick  = shape === "Cruiser" ? 0.22 : 0.18;
  const tailKick  = shape === "Old School" ? 0.28 : 0.18;

  const woodMat   = new THREE.MeshStandardMaterial({ color: woodColor,    roughness: 0.7, metalness: 0.0 });
  const truckMat  = new THREE.MeshStandardMaterial({ color: truckColor,   roughness: 0.3, metalness: 0.8 });
  const wheelMat  = new THREE.MeshStandardMaterial({ color: wheelColor,   roughness: 0.6, metalness: 0.0 });
  const baseMat   = new THREE.MeshStandardMaterial({ color: "#8B6914",    roughness: 0.9, metalness: 0.0 });

  const truckY = -(deckH / 2 + 0.06);
  const truckPositions = [-deckL * 0.3, deckL * 0.3];

  return (
    <group ref={groupRef} rotation={[0.25, 0.4, 0]}>
      {/* ── Deck ── */}
      <group>
        {/* Main deck body */}
        <RoundedBox args={[deckW, deckH, deckL]} radius={0.08} smoothness={4}
          position={[0, 0, 0]} material={woodMat} castShadow />

        {/* Nose kick */}
        <mesh position={[0, noseKick * 0.5, -(deckL / 2) - 0.1]}
          rotation={[-Math.PI * 0.08, 0, 0]} material={woodMat} castShadow>
          <boxGeometry args={[deckW, deckH, 0.5]} />
        </mesh>

        {/* Tail kick */}
        <mesh position={[0, tailKick * 0.5, (deckL / 2) + 0.1]}
          rotation={[Math.PI * 0.09, 0, 0]} material={woodMat} castShadow>
          <boxGeometry args={[deckW, deckH, 0.5]} />
        </mesh>

        {/* Grip tape top face — dark layer */}
        <RoundedBox args={[deckW - 0.04, deckH * 0.3, deckL - 0.04]}
          radius={0.06} smoothness={3}
          position={[0, deckH * 0.65, 0]}
          material={new THREE.MeshStandardMaterial({ color:"#111111", roughness:1.0 })}
        />

        {/* Wood grain layers (sides) */}
        {[-1,1].map(side => (
          <mesh key={side} position={[side * (deckW/2 - 0.01), 0, 0]} material={baseMat}>
            <boxGeometry args={[0.02, deckH, deckL]} />
          </mesh>
        ))}
      </group>

      {/* ── Trucks + Wheels ── */}
      {truckPositions.map((zPos, i) => (
        <group key={i} position={[0, truckY, zPos]}>
          {/* Baseplate */}
          <mesh material={truckMat} castShadow>
            <boxGeometry args={[deckW * 0.55, 0.06, 0.32]} />
          </mesh>
          {/* Hanger (axle bar) */}
          <mesh position={[0, -0.08, 0]} material={truckMat} castShadow>
            <cylinderGeometry args={[0.05, 0.05, axleHalf * 2, 8]} rotation={[0,0,Math.PI/2]} />
          </mesh>
          {/* Axle rod */}
          <mesh position={[0, -0.08, 0]} rotation={[0,0,Math.PI/2]} material={truckMat}>
            <cylinderGeometry args={[0.025, 0.025, axleHalf * 2.4, 6]} />
          </mesh>
          {/* Wheels */}
          {[-axleHalf, axleHalf].map((xOff, wi) => (
            <group key={wi} position={[xOff, -0.08, 0]}>
              <mesh rotation={[0, 0, Math.PI/2]} material={wheelMat} castShadow>
                <cylinderGeometry args={[wheelR, wheelR, 0.22, 16]} />
              </mesh>
              {/* Hub */}
              <mesh rotation={[0, 0, Math.PI/2]}
                material={new THREE.MeshStandardMaterial({ color: truckColor, roughness:0.4, metalness:0.7 })}>
                <cylinderGeometry args={[wheelR * 0.38, wheelR * 0.38, 0.24, 10]} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

// ─── 3D Preview Modal ─────────────────────────────────────────────────────────
function PreviewModal({ onClose, woodColor, truckFinish, truckSize, wheelSize, boardSize, shape }) {
  const truckColor = TRUCK_OPTIONS.find(t => t.id === truckFinish)?.color || "#C0C0C0";

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="preview-modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">3D Preview</h2>
          <div className="preview-hint-row">
            <span className="preview-hint">Drag to rotate · Scroll to zoom</span>
            <button className="modal-close" onClick={onClose}>✕</button>
          </div>
        </div>
        <div className="preview-canvas-wrap">
          <Canvas
            shadows
            camera={{ position: [0, 3, 10], fov: 42 }}
            gl={{ antialias: true }}
          >
            <color attach="background" args={["#0e0e0e"]} />
            <ambientLight intensity={0.5} />
            <directionalLight position={[5, 8, 5]} intensity={1.2} castShadow />
            <directionalLight position={[-4, 2, -4]} intensity={0.4} />
            <pointLight position={[0, 6, 0]} intensity={0.6} color="#84cc16" />

            <Suspense fallback={null}>
              <BoardMesh
                woodColor={woodColor}
                truckColor={truckColor}
                wheelColor={WHEEL_COLOR}
                wheelSize={wheelSize}
                boardSize={boardSize}
                shape={shape}
                truckSizeKey={truckSize}
              />
            </Suspense>

            <OrbitControls
              enablePan={false}
              minDistance={5}
              maxDistance={18}
              autoRotate={false}
            />

            {/* Floor shadow catcher */}
            <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, -1.8, 0]} receiveShadow>
              <planeGeometry args={[20, 20]} />
              <shadowMaterial opacity={0.25} />
            </mesh>
          </Canvas>
        </div>
        <div className="preview-footer">
          <div className="preview-specs">
            <span>{shape} · {boardSize}"</span>
            <span>{TRUCK_OPTIONS.find(t=>t.id===truckFinish)?.label} trucks {truckSize}</span>
            <span>Wheels {wheelSize}mm</span>
          </div>
          <button className="modal-apply" onClick={onClose}>Close Preview</button>
        </div>
      </div>
    </div>
  );
}

// ─── Shape Thumbnail ──────────────────────────────────────────────────────────
function ShapeMini({ shapeKey, selected, onClick }) {
  const s = BOARD_SHAPES[shapeKey];
  return (
    <button className={`shape-option ${selected ? "selected" : ""}`} onClick={() => onClick(shapeKey)}>
      <svg viewBox="0 0 120 300" width="36" height="90">
        <path d={s.path} fill={selected ? "#84cc16" : "#4a4a4a"} />
      </svg>
      <span>{s.label}</span>
    </button>
  );
}

// ─── Browse Design Modal ──────────────────────────────────────────────────────
function BrowseDesignModal({ onClose, onApply }) {
  const [category, setCategory] = useState("Decks");
  const [selected, setSelected] = useState(null);
  const [search,   setSearch]   = useState("");

  const items = BROWSE_DATA[category].filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.tag.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box browse-modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Browse Designs</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Category tabs */}
        <div className="browse-modal-cats">
          {Object.keys(BROWSE_DATA).map(cat => (
            <button
              key={cat}
              className={`browse-modal-cat ${category === cat ? "active" : ""}`}
              onClick={() => { setCategory(cat); setSelected(null); }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="modal-search-wrap">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2.5" className="modal-search-icon">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input className="modal-search" placeholder={`Search ${category.toLowerCase()}...`}
            value={search} onChange={e => setSearch(e.target.value)} autoFocus />
          {search && <button className="modal-search-clear" onClick={() => setSearch("")}>✕</button>}
        </div>

        {/* Grid */}
        <div className="modal-grid">
          {items.map(d => (
            <button
              key={d.id}
              className={`modal-card ${selected?.id === d.id ? "selected" : ""}`}
              onClick={() => setSelected(d)}
            >
              <div className="modal-card-preview" style={{ background: d.bg }}>
                <svg viewBox="0 0 60 150" width="30" height="75" opacity="0.18">
                  <path d="M30,4 C40,4 48,10 50,22 L53,118 C53,132 43,146 30,146 C17,146 7,132 7,118 L10,22 C12,10 20,4 30,4 Z" fill="#fff"/>
                </svg>
                <div className="modal-preview-overlay">
                  <span className="modal-card-name">{d.name}</span>
                </div>
                {selected?.id === d.id && <div className="modal-card-check">✓</div>}
              </div>
              <div className="modal-card-meta">
                <span className="modal-card-user">{d.user}</span>
                <span className="modal-card-rating">
                  <svg width="9" height="9" viewBox="0 0 24 24" fill="#facc15" stroke="#facc15" strokeWidth="1">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                  </svg>
                  {d.rating}
                </span>
              </div>
              <span className="modal-card-tag">#{d.tag}</span>
            </button>
          ))}
          {items.length === 0 && (
            <div className="modal-empty">No {category.toLowerCase()} found for "{search}"</div>
          )}
        </div>

        <div className="modal-footer">
          <button className="modal-cancel" onClick={onClose}>Cancel</button>
          <button
            className={`modal-apply ${!selected ? "disabled" : ""}`}
            disabled={!selected}
            onClick={() => { if (selected) { onApply(selected); onClose(); } }}
          >
            Apply{selected ? ` — ${selected.name}` : ""}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Crop Modal ───────────────────────────────────────────────────────────────
function CropModal({ imageSrc, onClose, onCrop }) {
  const canvasRef = useRef();
  const imgRef    = useRef(null);
  const [zoom,    setZoom]    = useState(1);
  const [offset,  setOffset]  = useState({ x:0, y:0 });
  const dragging  = useRef(false);
  const dragStart = useRef({ x:0, y:0 });
  const offsetRef = useRef({ x:0, y:0 });
  const CW = 200, CH = 300;

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const img    = imgRef.current;
    if (!canvas || !img?.complete || !img.naturalWidth) return;
    const ctx   = canvas.getContext("2d");
    ctx.clearRect(0, 0, CW, CH);
    const scale = Math.max(CW / img.naturalWidth, CH / img.naturalHeight) * zoom;
    const dw    = img.naturalWidth  * scale;
    const dh    = img.naturalHeight * scale;
    const dx    = (CW - dw) / 2 + offsetRef.current.x;
    const dy    = (CH - dh) / 2 + offsetRef.current.y;
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.save();
    ctx.globalCompositeOperation = "destination-in";
    ctx.beginPath();
    ctx.roundRect(10, 6, CW - 20, CH - 12, [40, 40, 38, 38]);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "rgba(132,204,22,0.6)";
    ctx.lineWidth   = 2;
    ctx.beginPath();
    ctx.roundRect(10, 6, CW - 20, CH - 12, [40, 40, 38, 38]);
    ctx.stroke();
  }, [zoom]);

  useEffect(() => {
    const img = new Image();
    img.onload = () => { imgRef.current = img; draw(); };
    img.src    = imageSrc;
  }, [imageSrc]);

  useEffect(() => { draw(); }, [zoom, offset]);

  const onMouseDown = e => { dragging.current = true; dragStart.current = { x: e.clientX - offsetRef.current.x, y: e.clientY - offsetRef.current.y }; };
  const onMouseMove = e => { if (!dragging.current) return; offsetRef.current = { x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y }; setOffset({...offsetRef.current}); draw(); };
  const onMouseUp   = () => { dragging.current = false; };

  const handleCrop = () => { onCrop(canvasRef.current.toDataURL("image/png")); onClose(); };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box crop-modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Crop Image</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <p className="crop-hint">Drag to reposition · Scroll or slider to zoom</p>
        <div className="crop-stage">
          <canvas ref={canvasRef} width={CW} height={CH} className="crop-canvas"
            onMouseDown={onMouseDown} onMouseMove={onMouseMove}
            onMouseUp={onMouseUp} onMouseLeave={onMouseUp}
            onWheel={e => { e.preventDefault(); setZoom(z => Math.min(4, Math.max(0.5, z - e.deltaY * 0.001))); }}
          />
        </div>
        <div className="crop-controls">
          <span className="crop-zoom-label">Zoom</span>
          <input type="range" min="0.5" max="4" step="0.01" value={zoom}
            className="crop-slider" onChange={e => setZoom(parseFloat(e.target.value))} />
          <span className="crop-zoom-val">{zoom.toFixed(2)}×</span>
        </div>
        <div className="modal-footer">
          <button className="modal-cancel" onClick={onClose}>Cancel</button>
          <button className="modal-apply" onClick={handleCrop}>Apply Crop</button>
        </div>
      </div>
    </div>
  );
}

// ─── SVG Board (2D left panel) ────────────────────────────────────────────────
function SkateboardSVG({ shape, boardSize, woodColor, truckFinish, truckSize, wheelSize, uploadedImage }) {
  const shapeData  = BOARD_SHAPES[shape];
  const truckColor = TRUCK_OPTIONS.find(t => t.id === truckFinish)?.color || "#C0C0C0";
  const allSizes   = Object.values(BOARD_SHAPES).flatMap(s => s.sizes);
  const widthScale = 0.9 + ((boardSize - Math.min(...allSizes)) / (Math.max(...allSizes) - Math.min(...allSizes))) * 0.2;
  const axleW      = 30 * (TRUCK_SCALE[truckSize] ?? 1.0);
  const wScale     = WHEEL_SIZE_SCALE[wheelSize] ?? 1.0;
  const wr         = 6.5 * wScale;

  return (
    <svg viewBox="0 0 120 310" xmlns="http://www.w3.org/2000/svg" className="board-svg"
      style={{ transform:`scaleX(${widthScale})`, transformOrigin:"center" }}>
      <defs>
        <clipPath id="board-clip"><path d={shapeData.path}/></clipPath>
        <filter id="wood-grain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04 0.8" numOctaves="3" result="noise"/>
          <feColorMatrix type="saturate" values="0" in="noise" result="gray"/>
          <feBlend in="SourceGraphic" in2="gray" mode="overlay"/>
        </filter>
      </defs>
      <path d={shapeData.path} fill={woodColor} stroke="rgba(0,0,0,0.25)" strokeWidth="1" filter="url(#wood-grain)"/>
      {uploadedImage && (
        <image href={uploadedImage} x="0" y="0" width="120" height="310"
          clipPath="url(#board-clip)" preserveAspectRatio="xMidYMid slice" opacity="0.88"/>
      )}
      <text x="60" y="158" textAnchor="middle" fontSize="7.5" fill="rgba(255,255,255,0.22)"
        fontFamily="monospace" clipPath="url(#board-clip)" style={{userSelect:"none"}}>
        {boardSize}"
      </text>
      {/* Top truck */}
      <g transform="translate(60,74)">
        <rect x={-axleW} y="-2.5" width={axleW*2} height="5" rx="2.5" fill={truckColor}/>
        <rect x="-14" y="-1.5" width="28" height="3" rx="1.5" fill={truckColor} opacity="0.6"/>
        <ellipse cx={-axleW} cy="0" rx={wr} ry={wr} fill={WHEEL_COLOR} stroke="rgba(0,0,0,0.2)" strokeWidth="1"/>
        <ellipse cx={-axleW} cy="0" rx={wr*0.38} ry={wr*0.38} fill={truckColor}/>
        <ellipse cx={axleW}  cy="0" rx={wr} ry={wr} fill={WHEEL_COLOR} stroke="rgba(0,0,0,0.2)" strokeWidth="1"/>
        <ellipse cx={axleW}  cy="0" rx={wr*0.38} ry={wr*0.38} fill={truckColor}/>
      </g>
      {/* Bottom truck */}
      <g transform="translate(60,236)">
        <rect x={-axleW} y="-2.5" width={axleW*2} height="5" rx="2.5" fill={truckColor}/>
        <rect x="-14" y="-1.5" width="28" height="3" rx="1.5" fill={truckColor} opacity="0.6"/>
        <ellipse cx={-axleW} cy="0" rx={wr} ry={wr} fill={WHEEL_COLOR} stroke="rgba(0,0,0,0.2)" strokeWidth="1"/>
        <ellipse cx={-axleW} cy="0" rx={wr*0.38} ry={wr*0.38} fill={truckColor}/>
        <ellipse cx={axleW}  cy="0" rx={wr} ry={wr} fill={WHEEL_COLOR} stroke="rgba(0,0,0,0.2)" strokeWidth="1"/>
        <ellipse cx={axleW}  cy="0" rx={wr*0.38} ry={wr*0.38} fill={truckColor}/>
      </g>
    </svg>
  );
}

// ─── Main Customize Page ──────────────────────────────────────────────────────
export default function Customize({ onBack }) {
  const [activeTab,     setActiveTab]     = useState("Shape");
  const [shape,         setShape]         = useState("Classic");
  const [boardSize,     setBoardSize]     = useState(BOARD_SHAPES["Classic"].sizes[0]);
  const [woodColor,     setWoodColor]     = useState("#D4A96A");
  const [truck,         setTruck]         = useState("silver");
  const [truckSize,     setTruckSize]     = useState("5.25\"");
  const [wheelSize,     setWheelSize]     = useState(54);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [showBrowse,    setShowBrowse]    = useState(false);
  const [showCrop,      setShowCrop]      = useState(false);
  const [showPreview,   setShowPreview]   = useState(false);
  const [pendingImage,  setPendingImage]  = useState(null);
  const fileRef = useRef();

  const handleShapeChange = (s) => { setShape(s); setBoardSize(BOARD_SHAPES[s].sizes[0]); };

  const truckObj = TRUCK_OPTIONS.find(t => t.id === truck);
  const woodObj  = WOOD_COLORS.find(c => c.color === woodColor);
  const totalPrice = (truckObj?.price || 0) + (wheelSize >= 56 ? 12 : 10);

  const handleFileChange = useCallback(e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => { setPendingImage(ev.target.result); setShowCrop(true); };
    reader.readAsDataURL(file);
    e.target.value = "";
  }, []);

  // "Edit Crop" reopens the crop modal using the already-committed image
  const handleEditCrop = () => { setPendingImage(uploadedImage); setShowCrop(true); };

  const handleApplyDesign = design => setWoodColor(design.bg);

  const summaryRows = [
    { label:"Shape",  value:`${shape} · ${boardSize}"` },
    { label:"Deck",   value: woodObj?.label || "Natural" },
    { label:"Trucks", value:`${truckObj?.label} · ${truckSize}` },
    { label:"Wheels", value:`White · ${wheelSize}mm` },
    { label:"Image",  value:"Custom Upload", skip: !uploadedImage },
  ];

  return (
    <div className="cust-page">
      {/* Modals */}
      {showBrowse && <BrowseDesignModal onClose={() => setShowBrowse(false)} onApply={handleApplyDesign} />}
      {showCrop && pendingImage && (
        <CropModal
          imageSrc={pendingImage}
          onClose={() => { setShowCrop(false); setPendingImage(null); }}
          onCrop={cropped => { setUploadedImage(cropped); setPendingImage(null); }}
        />
      )}
      {showPreview && (
        <PreviewModal
          onClose={() => setShowPreview(false)}
          woodColor={woodColor}
          truckFinish={truck}
          truckSize={truckSize}
          wheelSize={wheelSize}
          boardSize={boardSize}
          shape={shape}
        />
      )}

      {/* Header */}
      <header className="cust-header">
        <button className="cust-back" onClick={onBack}>← Back</button>
        <span className="cust-heading">Customize</span>
        <div className="cust-header-right">
          <button className="cust-btn-ghost" onClick={() => setShowPreview(true)}>
            ◈ Preview
          </button>
          <button className="cust-btn-save">Add to Cart</button>
        </div>
      </header>

      <div className="cust-layout">
        {/* ══ LEFT ══ */}
        <div className="cust-left">
          <div className="board-stage">
            <div className="board-glow"/>
            <div className="board-frame">
              <SkateboardSVG
                shape={shape} boardSize={boardSize} woodColor={woodColor}
                truckFinish={truck} truckSize={truckSize} wheelSize={wheelSize}
                uploadedImage={uploadedImage}
              />
            </div>
          </div>

          {/* Upload / browse buttons */}
          <div className="upload-actions">
            <button className="upload-btn" onClick={() => fileRef.current.click()}>
              ↑ Upload Photo
            </button>
            {uploadedImage && (
              <button className="upload-btn secondary" onClick={handleEditCrop}>
                ✎ Edit Crop
              </button>
            )}
            <button className="upload-btn secondary" onClick={() => setShowBrowse(true)}>
              🛹 Browse Design
            </button>
            {uploadedImage && (
              <button className="upload-btn danger" onClick={() => setUploadedImage(null)}>
                ✕ Clear
              </button>
            )}
            <input ref={fileRef} type="file" accept="image/*"
              style={{ display:"none" }} onChange={handleFileChange}/>
          </div>
        </div>

        {/* ══ RIGHT ══ */}
        <div className="cust-right">
          <div className="cust-tabs">
            {TABS.map(tab => (
              <button key={tab} className={`cust-tab ${activeTab===tab?"active":""}`}
                onClick={() => setActiveTab(tab)}>{tab}</button>
            ))}
          </div>

          <div className="cust-panel">

            {/* SHAPE */}
            {activeTab === "Shape" && (
              <div className="panel-body">
                <p className="panel-hint">Choose a shape, then pick your size.</p>
                <div className="shape-grid">
                  {Object.keys(BOARD_SHAPES).map(key => (
                    <ShapeMini key={key} shapeKey={key} selected={shape===key} onClick={handleShapeChange}/>
                  ))}
                </div>
                <div className="size-section">
                  <div className="size-header">
                    <span className="size-title">Board Size</span>
                    <span className="size-selected-badge">{boardSize}"</span>
                  </div>
                  <div className="size-pills">
                    {BOARD_SHAPES[shape].sizes.map(sz => (
                      <button key={sz} className={`size-pill ${boardSize===sz?"selected":""}`}
                        onClick={() => setBoardSize(sz)}>{sz}"</button>
                    ))}
                  </div>
                  <p className="size-note">
                    {boardSize <= 8.0  ? "Great for technical street skating and smaller riders."
                   : boardSize <= 8.25 ? "Versatile — good for street and park skating."
                   : boardSize <= 8.5  ? "Balanced feel for transition and all-around skating."
                                       : "Wider board — better stability for vert and cruising."}
                  </p>
                </div>
              </div>
            )}

            {/* WOOD COLOR */}
            {activeTab === "Wood Color" && (
              <div className="panel-body">
                <p className="panel-hint">Preferred wood color.</p>
                <div className="swatch-grid">
                  {WOOD_COLORS.map(c => (
                    <div key={c.id} className="swatch-col">
                      <button className={`swatch ${woodColor===c.color?"selected":""}`}
                        style={{ background:c.color, outline:c.id==="white"?"1px solid #555":"none" }}
                        onClick={() => setWoodColor(c.color)}>
                        {woodColor===c.color && <span className="swatch-tick">✓</span>}
                      </button>
                      <span className="swatch-name">{c.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TRUCKS */}
            {activeTab === "Trucks" && (
              <div className="panel-body">
                <p className="panel-hint">Pick a finish and axle size.</p>
                <div className="option-list">
                  {TRUCK_OPTIONS.map(t => (
                    <button key={t.id} className={`option-row ${truck===t.id?"selected":""}`}
                      onClick={() => setTruck(t.id)}>
                      <div className="option-dot" style={{ background:t.color }}/>
                      <span className="option-name">{t.label}</span>
                      <span className="option-price">${t.price}</span>
                      {truck===t.id && <span className="option-check">✓</span>}
                    </button>
                  ))}
                </div>
                <div className="size-section">
                  <div className="size-header">
                    <span className="size-title">Axle Size</span>
                    <span className="size-selected-badge">{truckSize}</span>
                  </div>
                  <div className="size-pills">
                    {TRUCK_SIZES.map(sz => (
                      <button key={sz} className={`size-pill ${truckSize===sz?"selected":""}`}
                        onClick={() => setTruckSize(sz)}>{sz}</button>
                    ))}
                  </div>
                  <p className="size-note">
                    {truckSize==="5.0\""  ? "Best for boards 7.5\"–8.0\". Tight, responsive turns."
                   : truckSize==="5.25\"" ? "Fits 8.0\"–8.25\" decks. Most common all-around size."
                                         : "For boards 8.25\"+. More stability, wider stance."}
                  </p>
                </div>
              </div>
            )}

            {/* WHEELS */}
            {activeTab === "Wheels" && (
              <div className="panel-body">
                <p className="panel-hint">Choose your wheel diameter — updates the preview live.</p>
                <div className="size-section" style={{ marginTop:0, paddingTop:0, borderTop:"none" }}>
                  <div className="size-header">
                    <span className="size-title">Wheel Size</span>
                    <span className="size-selected-badge">{wheelSize}mm</span>
                  </div>
                  <div className="size-pills">
                    {WHEEL_SIZES.map(sz => (
                      <button key={sz} className={`size-pill wheel-pill ${wheelSize===sz?"selected":""}`}
                        onClick={() => setWheelSize(sz)}>
                        {sz}mm
                      </button>
                    ))}
                  </div>
                  <p className="size-note">
                    {wheelSize <= 52 ? "Small & fast — perfect for technical street skating."
                   : wheelSize <= 54 ? "Versatile everyday size, great for street and park."
                   : wheelSize <= 56 ? "Medium-large, smooth ride for transitions and ramps."
                                     : "Large diameter — ideal for cruising and rough terrain."}
                  </p>

                  {/* Visual size comparison */}
                  <div className="wheel-compare">
                    {WHEEL_SIZES.map(sz => {
                      const r = 14 + ((sz - 50) / 10) * 12;
                      return (
                        <div key={sz} className={`wheel-compare-item ${wheelSize===sz?"active":""}`}
                          onClick={() => setWheelSize(sz)}>
                          <div className="wheel-circle" style={{ width:r*2, height:r*2, borderRadius:"50%",
                            background: wheelSize===sz ? "rgba(132,204,22,0.2)" : "rgba(255,255,255,0.06)",
                            border: `2px solid ${wheelSize===sz ? "#84cc16" : "rgba(255,255,255,0.12)"}`,
                            display:"flex", alignItems:"center", justifyContent:"center",
                            cursor:"pointer", transition:"all 0.2s ease" }}>
                            <span style={{ fontSize:9, color: wheelSize===sz?"#84cc16":"#555",
                              fontWeight:700, fontFamily:"monospace" }}>{sz}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Build Summary */}
          <div className="build-summary">
            <div className="summary-header">BUILD SUMMARY</div>
            {summaryRows.filter(r => !r.skip).map(row => (
              <div key={row.label} className="summary-row">
                <span className="summary-label">{row.label}</span>
                <span className="summary-dots"/>
                <span className="summary-val accent">{row.value}</span>
              </div>
            ))}
            <div className="summary-total">
              <span>TOTAL</span>
              <span className="summary-total-price">${totalPrice.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
