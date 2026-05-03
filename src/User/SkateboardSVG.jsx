import React, { useEffect, useState } from "react";

const BOARD_SHAPES = {
  Classic:      { label: "Classic",    sizes: [7.75, 8.0, 8.125, 8.25, 8.375, 8.5, 8.7], path: "M60,8 C80,8 98,20 102,45 L108,240 C108,265 88,292 60,292 C32,292 12,265 12,240 L18,45 C22,20 40,8 60,8 Z" },
  Popsicle:     { label: "Popsicle",   sizes: [8.0, 8.25, 8.5], path: "M60,10 C74,10 94,16 98,40 L104,248 C104,270 84,292 60,292 C36,292 16,270 16,248 L22,40 C26,16 46,10 60,10 Z" },
  Cruiser:      { label: "Cruiser",    sizes: [8.5, 8.75], path: "M60,4 C88,4 106,24 108,54 L112,228 C112,262 90,296 60,296 C30,296 8,262 8,228 L12,54 C14,24 32,4 60,4 Z" },
  "Old School": { label: "Old School", sizes: [7.75, 8.0, 8.125, 8.25, 8.5], path: "M60,10 C76,10 95,22 98,46 L104,240 C104,265 85,291 60,291 C35,291 16,265 16,240 L22,46 C25,22 44,10 60,10 Z" },
};

const TRUCK_OPTIONS = [
  { id: "silver", label: "Silver", color: "#C0C0C0" },
  { id: "black",  label: "Black",  color: "#333333" },
  { id: "gold",   label: "Gold",   color: "#D4AF37" },
  { id: "raw",    label: "Raw",    color: "#A8A8A8" },
];

const TRUCK_SCALE = { "5.0\"": 0.88, "5.25\"": 1.0, "5.5\"": 1.1 };
const WHEEL_SIZE_SCALE = { 50: 0.80, 52: 0.87, 54: 0.93, 56: 1.0, 58: 1.07, 60: 1.14 };
const WHEEL_COLOR = "#F0F0F0";

export function SkateboardSVG({ shape, boardSize, woodColor, truckFinish, truckSize, wheelSize, uploadedImage, designImage }) {
  const shapeData = BOARD_SHAPES[shape] || BOARD_SHAPES.Classic;
  const truckColor = TRUCK_OPTIONS.find((t) => t.id === truckFinish)?.color || "#C0C0C0";
  const allSizes = Object.values(BOARD_SHAPES).flatMap((s) => s.sizes);
  const widthScale = 0.9 + ((boardSize - Math.min(...allSizes)) / (Math.max(...allSizes) - Math.min(...allSizes))) * 0.2;
  const axleW = 30 * (TRUCK_SCALE[truckSize] ?? 1.0);
  const wr = 6.5 * (WHEEL_SIZE_SCALE[wheelSize] ?? 1.0);
  
  const [imgMeta, setImgMeta] = useState(null);
  const [uploadMeta, setUploadMeta] = useState(null);
  const [designMeta, setDesignMeta] = useState(null);

  const rotation = imgMeta?.isLandscape ? 90 : 0;

  const hasDesign = !!designImage;
  const hasUpload = !!uploadedImage;



  useEffect(() => {
    const sourceImage = designImage || uploadedImage;
  
    if (!sourceImage) {
      setImgMeta(null);
      return;
    }
  
    const img = new Image();
  
    img.onload = () => {
      setImgMeta({
        width: img.naturalWidth,
        height: img.naturalHeight,
        isLandscape: img.naturalWidth > img.naturalHeight,
      });
    };
  
    img.src = sourceImage;
  }, [uploadedImage, designImage]);

  return (
    <svg
      viewBox="0 0 120 310"
      xmlns="http://www.w3.org/2000/svg"
      className="board-svg"
      style={{ transform: `scaleX(${widthScale})`, transformOrigin: "center" }}
    >
      <defs>
        <clipPath id="board-clip">
          <path d={shapeData.path} />
        </clipPath>
        <filter id="wood-grain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04 0.8" numOctaves="3" result="noise" />
          <feColorMatrix type="saturate" values="0" in="noise" result="gray" />
          <feBlend in="SourceGraphic" in2="gray" mode="overlay" />
        </filter>
      </defs>
      <path d={shapeData.path} fill={woodColor} stroke="rgba(0,0,0,0.25)" strokeWidth="1" filter="url(#wood-grain)" />
      {hasDesign ? designImage && (
        <image
          href={designImage}
          x="0"
          y="0"
          width="120"
          height="310"
          clipPath="url(#board-clip)"
          preserveAspectRatio="xMidYMid meet"
          opacity="1"
        />
      ) : uploadedImage && (
        <image
          href={uploadedImage}
          x="0"
          y="0"
          width="120"
          height="310"
          clipPath="url(#board-clip)"
          preserveAspectRatio="xMidYMid slice"
          opacity="0.88"
        />
      )}
      <text
        x="60"
        y="158"
        textAnchor="middle"
        fontSize="7.5"
        fill="rgba(255,255,255,0.22)"
        fontFamily="monospace"
        clipPath="url(#board-clip)"
        style={{ userSelect: "none" }}
      >
        {boardSize}"
      </text>
      <g transform="translate(60,74)">
        <rect x={-axleW} y="-2.5" width={axleW * 2} height="5" rx="2.5" fill={truckColor} />
        <rect x="-14" y="-1.5" width="28" height="3" rx="1.5" fill={truckColor} opacity="0.6" />
        <ellipse cx={-axleW} cy="0" rx={wr} ry={wr} fill={WHEEL_COLOR} stroke="rgba(0,0,0,0.2)" strokeWidth="1" />
        <ellipse cx={-axleW} cy="0" rx={wr * 0.38} ry={wr * 0.38} fill={truckColor} />
        <ellipse cx={axleW} cy="0" rx={wr} ry={wr} fill={WHEEL_COLOR} stroke="rgba(0,0,0,0.2)" strokeWidth="1" />
        <ellipse cx={axleW} cy="0" rx={wr * 0.38} ry={wr * 0.38} fill={truckColor} />
      </g>
      <g transform="translate(60,236)">
        <rect x={-axleW} y="-2.5" width={axleW * 2} height="5" rx="2.5" fill={truckColor} />
        <rect x="-14" y="-1.5" width="28" height="3" rx="1.5" fill={truckColor} opacity="0.6" />
        <ellipse cx={-axleW} cy="0" rx={wr} ry={wr} fill={WHEEL_COLOR} stroke="rgba(0,0,0,0.2)" strokeWidth="1" />
        <ellipse cx={-axleW} cy="0" rx={wr * 0.38} ry={wr * 0.38} fill={truckColor} />
        <ellipse cx={axleW} cy="0" rx={wr} ry={wr} fill={WHEEL_COLOR} stroke="rgba(0,0,0,0.2)" strokeWidth="1" />
        <ellipse cx={axleW} cy="0" rx={wr * 0.38} ry={wr * 0.38} fill={truckColor} />
      </g>
    </svg>
  );
}

export default SkateboardSVG;
