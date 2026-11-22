import React from 'react';

/**
 * BioLearn BD - Professional Scientific Doodle Vector Suite
 * Handcrafted scientific line-art illustrations matching the Deep Teal design system.
 */

// 1. DNA Double Helix
export const DnaHelix = ({ size = 64, color = '#8BBDB0', strokeWidth = 1.3, className = '', style = {} }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={style}
    aria-hidden="true"
  >
    {/* Strand A */}
    <path
      d="M30 10 C 60 25, 60 45, 30 60 C 0 75, 0 95, 30 110"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    {/* Strand B */}
    <path
      d="M70 10 C 40 25, 40 45, 70 60 C 100 75, 100 95, 70 110"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    {/* Base Pair Rungs */}
    <line x1="38" y1="18" x2="62" y2="18" stroke={color} strokeWidth={strokeWidth * 0.9} strokeLinecap="round" />
    <circle cx="50" cy="18" r="1.5" fill={color} />
    <line x1="45" y1="30" x2="55" y2="30" stroke={color} strokeWidth={strokeWidth * 0.9} strokeLinecap="round" />
    <line x1="45" y1="42" x2="55" y2="42" stroke={color} strokeWidth={strokeWidth * 0.9} strokeLinecap="round" />
    <line x1="38" y1="54" x2="62" y2="54" stroke={color} strokeWidth={strokeWidth * 0.9} strokeLinecap="round" />
    <circle cx="50" cy="54" r="1.5" fill={color} />
    <line x1="28" y1="67" x2="72" y2="67" stroke={color} strokeWidth={strokeWidth * 0.9} strokeLinecap="round" />
    <circle cx="50" cy="67" r="1.5" fill={color} />
    <line x1="15" y1="80" x2="85" y2="80" stroke={color} strokeWidth={strokeWidth * 0.9} strokeLinecap="round" />
    <circle cx="50" cy="80" r="1.5" fill={color} />
    <line x1="28" y1="93" x2="72" y2="93" stroke={color} strokeWidth={strokeWidth * 0.9} strokeLinecap="round" />
    <circle cx="50" cy="93" r="1.5" fill={color} />
    <line x1="38" y1="104" x2="62" y2="104" stroke={color} strokeWidth={strokeWidth * 0.9} strokeLinecap="round" />
  </svg>
);

// 2. Compound Microscope
export const Microscope = ({ size = 64, color = '#8BBDB0', strokeWidth = 1.3, className = '', style = {} }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={style}
    aria-hidden="true"
  >
    {/* Eyepiece / Ocular lens */}
    <rect x="44" y="6" width="12" height="14" rx="2" stroke={color} strokeWidth={strokeWidth} />
    <line x1="41" y1="6" x2="59" y2="6" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    {/* Body tube */}
    <path d="M47 20 L47 42 L53 42 L53 20 Z" stroke={color} strokeWidth={strokeWidth} />
    {/* Revolving nosepiece */}
    <ellipse cx="50" cy="44" rx="10" ry="3.5" stroke={color} strokeWidth={strokeWidth} />
    {/* Objective lenses */}
    <rect x="42" y="47" width="5" height="11" rx="1" stroke={color} strokeWidth={strokeWidth * 0.8} />
    <rect x="53" y="47" width="6" height="15" rx="1" stroke={color} strokeWidth={strokeWidth * 0.8} />
    {/* Stage */}
    <rect x="28" y="63" width="44" height="4" rx="1" stroke={color} strokeWidth={strokeWidth} />
    <line x1="43" y1="62" x2="57" y2="62" stroke={color} strokeWidth={strokeWidth * 1.5} strokeLinecap="round" />
    {/* Substage Condenser */}
    <path d="M44 67 L56 67 L53 72 L47 72 Z" stroke={color} strokeWidth={strokeWidth * 0.8} />
    {/* Curved Arm */}
    <path
      d="M50 28 C 72 32, 78 52, 68 76 L 62 82"
      stroke={color}
      strokeWidth={strokeWidth * 1.2}
      strokeLinecap="round"
    />
    {/* Coarse Adjustment Knob */}
    <circle cx="68" cy="50" r="5" stroke={color} strokeWidth={strokeWidth} />
    <circle cx="68" cy="50" r="2" fill={color} />
    {/* Base Pillar & Horseshoe Foot */}
    <line x1="60" y1="82" x2="60" y2="90" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <path
      d="M24 92 C 24 86, 76 86, 76 92 C 76 95, 24 95, 24 92 Z"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    />
  </svg>
);

// 3. Animal Cell with Organelles
export const AnimalCell = ({ size = 64, color = '#8BBDB0', strokeWidth = 1.3, className = '', style = {} }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={style}
    aria-hidden="true"
  >
    {/* Plasma Membrane */}
    <path
      d="M50 8 C 78 6, 94 24, 92 52 C 90 80, 72 94, 48 92 C 20 90, 6 74, 8 46 C 10 20, 24 10, 50 8 Z"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    {/* Nucleus & Nucleolus */}
    <circle cx="48" cy="48" r="18" stroke={color} strokeWidth={strokeWidth} strokeDasharray="5 2" />
    <circle cx="44" cy="46" r="6" stroke={color} strokeWidth={strokeWidth * 0.9} fill={color} fillOpacity="0.15" />
    {/* Mitochondria A with cristae folds */}
    <g transform="translate(68, 30) rotate(35)">
      <ellipse cx="0" cy="0" rx="10" ry="5.5" stroke={color} strokeWidth={strokeWidth * 0.9} />
      <path d="M -7 0 Q -4 -3 0 0 Q 4 3 7 0" stroke={color} strokeWidth={strokeWidth * 0.7} />
    </g>
    {/* Mitochondria B */}
    <g transform="translate(26, 68) rotate(-40)">
      <ellipse cx="0" cy="0" rx="9" ry="5" stroke={color} strokeWidth={strokeWidth * 0.9} />
      <path d="M -6 0 Q -3 -2 0 0 Q 3 2 6 0" stroke={color} strokeWidth={strokeWidth * 0.7} />
    </g>
    {/* Golgi Apparatus Cisternae */}
    <path d="M 28 26 C 32 24, 38 25, 42 27" stroke={color} strokeWidth={strokeWidth * 0.8} strokeLinecap="round" />
    <path d="M 26 30 C 32 28, 40 29, 44 32" stroke={color} strokeWidth={strokeWidth * 0.8} strokeLinecap="round" />
    <path d="M 27 34 C 33 32, 39 33, 43 36" stroke={color} strokeWidth={strokeWidth * 0.8} strokeLinecap="round" />
    {/* Vacuoles & Lysosomes */}
    <circle cx="72" cy="65" r="4" stroke={color} strokeWidth={strokeWidth * 0.8} />
    <circle cx="28" cy="46" r="3" stroke={color} strokeWidth={strokeWidth * 0.8} />
    <circle cx="68" cy="48" r="2.5" stroke={color} strokeWidth={strokeWidth * 0.8} />
  </svg>
);

// 4. Plant Cell with Cell Wall & Chloroplasts
export const PlantCell = ({ size = 64, color = '#8BBDB0', strokeWidth = 1.3, className = '', style = {} }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={style}
    aria-hidden="true"
  >
    {/* Rigid Polygonal Cell Wall */}
    <polygon
      points="20,12 80,12 92,45 84,88 22,88 10,50"
      stroke={color}
      strokeWidth={strokeWidth * 1.2}
      strokeLinejoin="round"
    />
    {/* Inner Cell Membrane */}
    <polygon
      points="23,16 77,16 88,46 81,84 25,84 14,50"
      stroke={color}
      strokeWidth={strokeWidth * 0.8}
      strokeLinejoin="round"
      strokeDasharray="4 2"
    />
    {/* Large Central Vacuole */}
    <path
      d="M32 30 C 50 26, 68 28, 72 45 C 75 62, 60 72, 42 74 C 28 75, 24 55, 26 44 C 27 36, 28 32, 32 30 Z"
      stroke={color}
      strokeWidth={strokeWidth * 0.9}
      strokeLinecap="round"
    />
    {/* Nucleus offset to corner */}
    <circle cx="72" cy="70" r="7" stroke={color} strokeWidth={strokeWidth} />
    <circle cx="72" cy="70" r="2.5" fill={color} />
    {/* Chloroplasts with stacked thylakoid discs */}
    <g transform="translate(30, 22) rotate(20)">
      <ellipse cx="0" cy="0" rx="6" ry="3.5" stroke={color} strokeWidth={strokeWidth * 0.8} />
      <line x1="-3" y1="0" x2="3" y2="0" stroke={color} strokeWidth={strokeWidth * 0.6} />
    </g>
    <g transform="translate(76, 26) rotate(-35)">
      <ellipse cx="0" cy="0" rx="6" ry="3.5" stroke={color} strokeWidth={strokeWidth * 0.8} />
      <line x1="-3" y1="0" x2="3" y2="0" stroke={color} strokeWidth={strokeWidth * 0.6} />
    </g>
    <g transform="translate(18, 62) rotate(60)">
      <ellipse cx="0" cy="0" rx="6" ry="3.5" stroke={color} strokeWidth={strokeWidth * 0.8} />
      <line x1="-3" y1="0" x2="3" y2="0" stroke={color} strokeWidth={strokeWidth * 0.6} />
    </g>
  </svg>
);

// 5. Motor Neuron (Nerve Cell)
export const Neuron = ({ size = 64, color = '#8BBDB0', strokeWidth = 1.3, className = '', style = {} }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={style}
    aria-hidden="true"
  >
    {/* Soma (Cell Body) & Dendrites */}
    <path
      d="M26 32 C 22 24, 14 20, 8 16 M26 32 C 18 30, 10 32, 6 36 M26 32 C 20 38, 12 44, 8 50 M26 32 C 28 20, 32 14, 34 8 M26 32 C 34 26, 42 22, 48 18"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <circle cx="28" cy="32" r="7" stroke={color} strokeWidth={strokeWidth} fill={color} fillOpacity="0.1" />
    <circle cx="28" cy="32" r="2.5" fill={color} />
    {/* Axon Hillock & Axon Line */}
    <path d="M35 34 C 45 40, 52 48, 60 56" stroke={color} strokeWidth={strokeWidth * 1.1} strokeLinecap="round" />
    {/* Myelin Sheaths & Nodes of Ranvier */}
    <rect x="42" y="38" width="8" height="5" rx="2" transform="rotate(35 42 38)" stroke={color} strokeWidth={strokeWidth * 0.9} />
    <rect x="54" y="47" width="8" height="5" rx="2" transform="rotate(35 54 47)" stroke={color} strokeWidth={strokeWidth * 0.9} />
    <rect x="66" y="56" width="8" height="5" rx="2" transform="rotate(35 66 56)" stroke={color} strokeWidth={strokeWidth * 0.9} />
    {/* Terminal Arborization / Axon Terminals */}
    <path
      d="M74 68 C 80 72, 86 70, 92 68 M74 68 C 82 76, 88 80, 94 82 M74 68 C 76 78, 80 86, 84 92"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
    <circle cx="92" cy="68" r="1.5" fill={color} />
    <circle cx="94" cy="82" r="1.5" fill={color} />
    <circle cx="84" cy="92" r="1.5" fill={color} />
  </svg>
);

// 6. Bacterium with Flagellum
export const Bacteria = ({ size = 64, color = '#8BBDB0', strokeWidth = 1.3, className = '', style = {} }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={style}
    aria-hidden="true"
  >
    {/* Capsule Capsule Body */}
    <g transform="translate(38, 48) rotate(-30)">
      <rect x="-18" y="-9" width="36" height="18" rx="9" stroke={color} strokeWidth={strokeWidth} />
      {/* Inner Nucleoid Coil */}
      <path d="M-10 0 C -6 -4, -2 4, 2 -3 C 6 3, 10 -2, 12 0" stroke={color} strokeWidth={strokeWidth * 0.8} />
      {/* Plasmids */}
      <circle cx="-6" cy="4" r="1.5" stroke={color} strokeWidth={strokeWidth * 0.6} />
      <circle cx="6" cy="-4" r="1.5" stroke={color} strokeWidth={strokeWidth * 0.6} />
      {/* Pili (Surface Fimbriae) */}
      <line x1="-12" y1="-9" x2="-14" y2="-13" stroke={color} strokeWidth={strokeWidth * 0.6} />
      <line x1="0" y1="-9" x2="0" y2="-14" stroke={color} strokeWidth={strokeWidth * 0.6} />
      <line x1="12" y1="-9" x2="14" y2="-13" stroke={color} strokeWidth={strokeWidth * 0.6} />
      <line x1="-12" y1="9" x2="-14" y2="13" stroke={color} strokeWidth={strokeWidth * 0.6} />
      <line x1="0" y1="9" x2="0" y2="14" stroke={color} strokeWidth={strokeWidth * 0.6} />
      <line x1="12" y1="9" x2="14" y2="13" stroke={color} strokeWidth={strokeWidth * 0.6} />
    </g>
    {/* Polar Flagellum */}
    <path
      d="M52 38 C 64 30, 68 46, 78 36 C 86 28, 90 40, 96 32"
      stroke={color}
      strokeWidth={strokeWidth * 1.1}
      strokeLinecap="round"
    />
  </svg>
);

// 7. Chromosome (Metaphase X Structure)
export const Chromosome = ({ size = 64, color = '#8BBDB0', strokeWidth = 1.3, className = '', style = {} }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={style}
    aria-hidden="true"
  >
    {/* P-arms (top) and Q-arms (bottom) with Centromere */}
    <path
      d="M 32 15 C 38 32, 44 42, 47 48 C 44 54, 36 68, 30 85 C 38 88, 44 86, 48 80 C 51 68, 51 55, 50 50 C 49 45, 49 32, 44 20 C 40 14, 34 12, 32 15 Z"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    />
    <path
      d="M 68 15 C 62 32, 56 42, 53 48 C 56 54, 64 68, 70 85 C 62 88, 56 86, 52 80 C 49 68, 49 55, 50 50 C 51 45, 51 32, 56 20 C 60 14, 66 12, 68 15 Z"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    />
    {/* Centromere constriction node */}
    <circle cx="50" cy="49" r="3.5" stroke={color} strokeWidth={strokeWidth} fill="#EAF3ED" />
    {/* Banding Stripes */}
    <line x1="37" y1="26" x2="44" y2="28" stroke={color} strokeWidth={strokeWidth * 0.8} />
    <line x1="56" y1="28" x2="63" y2="26" stroke={color} strokeWidth={strokeWidth * 0.8} />
    <line x1="34" y1="68" x2="44" y2="65" stroke={color} strokeWidth={strokeWidth * 0.8} />
    <line x1="56" y1="65" x2="66" y2="68" stroke={color} strokeWidth={strokeWidth * 0.8} />
  </svg>
);

// 8. Laboratory Erlenmeyer Flask
export const ErlenmeyerFlask = ({ size = 64, color = '#8BBDB0', strokeWidth = 1.3, className = '', style = {} }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={style}
    aria-hidden="true"
  >
    {/* Flask Lip & Neck */}
    <rect x="42" y="10" width="16" height="4" rx="1.5" stroke={color} strokeWidth={strokeWidth} />
    <line x1="45" y1="14" x2="45" y2="34" stroke={color} strokeWidth={strokeWidth} />
    <line x1="55" y1="14" x2="55" y2="34" stroke={color} strokeWidth={strokeWidth} />
    {/* Conical Body */}
    <path
      d="M45 34 L18 84 C 16 88, 20 92, 25 92 L75 92 C 80 92, 84 88, 82 84 L55 34"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
    {/* Liquid Meniscus Level */}
    <path d="M 28 68 Q 50 72 72 68" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    {/* Graduation marks */}
    <line x1="48" y1="78" x2="56" y2="78" stroke={color} strokeWidth={strokeWidth * 0.7} />
    <line x1="45" y1="68" x2="55" y2="68" stroke={color} strokeWidth={strokeWidth * 0.7} />
    <line x1="49" y1="58" x2="55" y2="58" stroke={color} strokeWidth={strokeWidth * 0.7} />
    {/* Rising Reaction Bubbles */}
    <circle cx="44" cy="74" r="2" stroke={color} strokeWidth={strokeWidth * 0.7} />
    <circle cx="58" cy="80" r="1.5" stroke={color} strokeWidth={strokeWidth * 0.7} />
    <circle cx="50" cy="52" r="1.8" stroke={color} strokeWidth={strokeWidth * 0.7} />
  </svg>
);

// 9. Test Tubes in Stand
export const TestTubes = ({ size = 64, color = '#8BBDB0', strokeWidth = 1.3, className = '', style = {} }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={style}
    aria-hidden="true"
  >
    {/* Tube 1 */}
    <g transform="translate(36, 15)">
      <path d="M0 0 L0 52 C 0 58, 12 58, 12 52 L12 0" stroke={color} strokeWidth={strokeWidth} />
      <line x1="-3" y1="0" x2="15" y2="0" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <path d="M1 32 Q 6 36 11 32" stroke={color} strokeWidth={strokeWidth * 0.8} />
      <line x1="3" y1="20" x2="8" y2="20" stroke={color} strokeWidth={strokeWidth * 0.6} />
      <line x1="3" y1="26" x2="7" y2="26" stroke={color} strokeWidth={strokeWidth * 0.6} />
    </g>
    {/* Tube 2 */}
    <g transform="translate(56, 15)">
      <path d="M0 0 L0 52 C 0 58, 12 58, 12 52 L12 0" stroke={color} strokeWidth={strokeWidth} />
      <line x1="-3" y1="0" x2="15" y2="0" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
      <path d="M1 24 Q 6 28 11 24" stroke={color} strokeWidth={strokeWidth * 0.8} />
      <line x1="3" y1="16" x2="7" y2="16" stroke={color} strokeWidth={strokeWidth * 0.6} />
      <circle cx="6" cy="38" r="1.5" stroke={color} strokeWidth={strokeWidth * 0.7} />
    </g>
    {/* Stand Rack */}
    <line x1="18" y1="48" x2="84" y2="48" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <line x1="18" y1="78" x2="84" y2="78" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <line x1="22" y1="48" x2="22" y2="86" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <line x1="80" y1="48" x2="80" y2="86" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <line x1="16" y1="86" x2="86" y2="86" stroke={color} strokeWidth={strokeWidth * 1.3} strokeLinecap="round" />
  </svg>
);

// 10. Petri Dish with Bacterial Colonies
export const PetriDish = ({ size = 64, color = '#8BBDB0', strokeWidth = 1.3, className = '', style = {} }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={style}
    aria-hidden="true"
  >
    {/* Bottom Dish Outer Rim */}
    <ellipse cx="50" cy="56" rx="42" ry="24" stroke={color} strokeWidth={strokeWidth} />
    {/* Inner Agar Base */}
    <ellipse cx="50" cy="56" rx="36" ry="19" stroke={color} strokeWidth={strokeWidth * 0.8} strokeDasharray="6 2" />
    {/* Transparent Top Lid (Offset) */}
    <path
      d="M10 48 C 10 32, 90 32, 90 48 C 90 62, 10 62, 10 48 Z"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeOpacity="0.6"
    />
    {/* Bacterial / Fungal Colonies */}
    <circle cx="38" cy="54" r="4" stroke={color} strokeWidth={strokeWidth * 0.9} fill={color} fillOpacity="0.2" />
    <circle cx="48" cy="62" r="3" stroke={color} strokeWidth={strokeWidth * 0.9} fill={color} fillOpacity="0.2" />
    <circle cx="62" cy="52" r="5" stroke={color} strokeWidth={strokeWidth * 0.9} fill={color} fillOpacity="0.2" />
    <circle cx="68" cy="60" r="2" stroke={color} strokeWidth={strokeWidth * 0.8} />
    <circle cx="32" cy="60" r="2.5" stroke={color} strokeWidth={strokeWidth * 0.8} />
    <circle cx="54" cy="48" r="2" stroke={color} strokeWidth={strokeWidth * 0.8} />
  </svg>
);

// 11. Molecular Structure (Adenine / Purine Ring)
export const MolecularStructure = ({ size = 64, color = '#8BBDB0', strokeWidth = 1.3, className = '', style = {} }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={style}
    aria-hidden="true"
  >
    {/* 6-Membered Ring */}
    <polygon
      points="36,25 60,25 72,46 60,67 36,67 24,46"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    />
    {/* Inner Double Bonds */}
    <line x1="39" y1="30" x2="57" y2="30" stroke={color} strokeWidth={strokeWidth * 0.8} />
    <line x1="68" y1="47" x2="58" y2="63" stroke={color} strokeWidth={strokeWidth * 0.8} />
    <line x1="28" y1="47" x2="38" y2="63" stroke={color} strokeWidth={strokeWidth * 0.8} />
    {/* Fused 5-Membered Ring (Imidazole) */}
    <polygon
      points="60,25 78,31 84,52 69,63 60,67"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
    />
    <line x1="75" y1="35" x2="80" y2="50" stroke={color} strokeWidth={strokeWidth * 0.8} />
    {/* Functional Side Groups */}
    <line x1="48" y1="25" x2="48" y2="12" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <circle cx="48" cy="9" r="2.5" stroke={color} strokeWidth={strokeWidth * 0.8} />
    <line x1="24" y1="46" x2="12" y2="46" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    <line x1="36" y1="67" x2="28" y2="78" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
  </svg>
);

// 12. Plant Leaf with Venation
export const PlantLeaf = ({ size = 64, color = '#8BBDB0', strokeWidth = 1.3, className = '', style = {} }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={style}
    aria-hidden="true"
  >
    {/* Leaf Blade Margin */}
    <path
      d="M50 12 C 78 28, 84 62, 50 86 C 16 62, 22 28, 50 12 Z"
      stroke={color}
      strokeWidth={strokeWidth * 1.2}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
    {/* Petiole (Stem) & Main Midrib Vein */}
    <path d="M50 14 L50 94" stroke={color} strokeWidth={strokeWidth * 1.1} strokeLinecap="round" />
    {/* Lateral Secondary Veins */}
    <path d="M50 28 C 58 32, 66 36, 72 42" stroke={color} strokeWidth={strokeWidth * 0.8} strokeLinecap="round" />
    <path d="M50 28 C 42 32, 34 36, 28 42" stroke={color} strokeWidth={strokeWidth * 0.8} strokeLinecap="round" />
    <path d="M50 44 C 60 48, 68 53, 75 60" stroke={color} strokeWidth={strokeWidth * 0.8} strokeLinecap="round" />
    <path d="M50 44 C 40 48, 32 53, 25 60" stroke={color} strokeWidth={strokeWidth * 0.8} strokeLinecap="round" />
    <path d="M50 60 C 58 64, 66 69, 70 76" stroke={color} strokeWidth={strokeWidth * 0.8} strokeLinecap="round" />
    <path d="M50 60 C 42 64, 34 69, 30 76" stroke={color} strokeWidth={strokeWidth * 0.8} strokeLinecap="round" />
  </svg>
);

// 13. Rutherford-Bohr Atom Orbital Model
export const AtomOrbital = ({ size = 64, color = '#8BBDB0', strokeWidth = 1.3, className = '', style = {} }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={style}
    aria-hidden="true"
  >
    {/* Central Nucleus Cluster */}
    <circle cx="50" cy="50" r="5" stroke={color} strokeWidth={strokeWidth} fill={color} fillOpacity="0.3" />
    <circle cx="48" cy="48" r="2" fill={color} />
    {/* Elliptical Electron Orbitals */}
    <ellipse cx="50" cy="50" rx="38" ry="14" stroke={color} strokeWidth={strokeWidth} />
    <ellipse cx="50" cy="50" rx="38" ry="14" transform="rotate(60 50 50)" stroke={color} strokeWidth={strokeWidth} />
    <ellipse cx="50" cy="50" rx="38" ry="14" transform="rotate(120 50 50)" stroke={color} strokeWidth={strokeWidth} />
    {/* Orbiting Electrons */}
    <circle cx="86" cy="50" r="2.5" fill={color} />
    <circle cx="32" cy="20" r="2.5" fill={color} />
    <circle cx="32" cy="80" r="2.5" fill={color} />
  </svg>
);

// 14. Precision Pipette with Droplet
export const PipetteDropper = ({ size = 64, color = '#8BBDB0', strokeWidth = 1.3, className = '', style = {} }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 100 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    style={style}
    aria-hidden="true"
  >
    {/* Rubber Bulb */}
    <path
      d="M44 8 C 44 4, 56 4, 56 8 C 58 14, 54 20, 54 22 L46 22 C 46 20, 42 14, 44 8 Z"
      stroke={color}
      strokeWidth={strokeWidth}
      fill={color}
      fillOpacity="0.15"
    />
    <rect x="44" y="22" width="12" height="3" rx="1" stroke={color} strokeWidth={strokeWidth} />
    {/* Glass Pipette Barrel */}
    <path d="M47 25 L47 62 L49 76 L51 76 L53 62 L53 25 Z" stroke={color} strokeWidth={strokeWidth} />
    {/* Graduation Volume Lines */}
    <line x1="47" y1="36" x2="51" y2="36" stroke={color} strokeWidth={strokeWidth * 0.7} />
    <line x1="47" y1="44" x2="52" y2="44" stroke={color} strokeWidth={strokeWidth * 0.7} />
    <line x1="47" y1="52" x2="51" y2="52" stroke={color} strokeWidth={strokeWidth * 0.7} />
    {/* Falling Reagent Droplet */}
    <path
      d="M50 84 C 50 84, 46 89, 46 91 C 46 93.5, 47.8 95, 50 95 C 52.2 95, 54 93.5, 54 91 C 54 89, 50 84, 50 84 Z"
      stroke={color}
      strokeWidth={strokeWidth}
      fill={color}
      fillOpacity="0.25"
    />
  </svg>
);
