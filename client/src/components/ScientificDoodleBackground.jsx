import React from 'react';
import {
  DnaHelix,
  Microscope,
  AnimalCell,
  PlantCell,
  Neuron,
  Bacteria,
  Chromosome,
  ErlenmeyerFlask,
  TestTubes,
  PetriDish,
  MolecularStructure,
  PlantLeaf,
  AtomOrbital,
  PipetteDropper,
} from '../assets/doodles';

/**
 * BioLearn BD - Premium Scientific Doodle Background
 *
 * Implements two harmonized layers:
 * - Layer A: Static hand-drawn scientific line-art doodles (70-80% of assets)
 * - Layer B: 4-5 gently floating scientific illustrations (20-30% of assets)
 *
 * Colors adhere strictly to Deep Teal visual guidelines:
 * - Doodle Lines: #8BBDB0 (opacity 8-14%)
 * - Faint Doodles: #B8D8CF (opacity 8-12%)
 *
 * Container: fixed, pointer-events: none, z-0, overflow: hidden.
 */
export const ScientificDoodleBackground = ({ className = '', style = {} }) => {
  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none z-0 overflow-hidden select-none ${className}`}
      style={{
        ...style,
      }}
    >
      {/* ========================================================================= */}
      {/* LAYER A: STATIC SCIENTIFIC DOODLES (Natural distribution across margins)   */}
      {/* ========================================================================= */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Top-Left Region */}
        <div
          className="absolute top-6 left-6 hidden sm:block"
          style={{ opacity: 0.10 }}
        >
          <MolecularStructure size={90} color="#8BBDB0" strokeWidth={1.3} />
        </div>

        <div
          className="absolute top-44 left-3 hidden lg:block"
          style={{ opacity: 0.11 }}
        >
          <PetriDish size={76} color="#8BBDB0" strokeWidth={1.2} />
        </div>

        {/* Top-Right Region */}
        <div
          className="absolute top-8 right-8 hidden sm:block"
          style={{ opacity: 0.10 }}
        >
          <ErlenmeyerFlask size={84} color="#8BBDB0" strokeWidth={1.3} />
        </div>

        <div
          className="absolute top-48 right-4 hidden lg:block"
          style={{ opacity: 0.11 }}
        >
          <PlantCell size={80} color="#8BBDB0" strokeWidth={1.2} />
        </div>

        {/* Mid-Left Gutters */}
        <div
          className="absolute top-[42%] left-4 hidden xl:block"
          style={{ opacity: 0.10 }}
        >
          <AnimalCell size={86} color="#8BBDB0" strokeWidth={1.3} />
        </div>

        <div
          className="absolute top-[58%] left-8 hidden lg:block"
          style={{ opacity: 0.09 }}
        >
          <AtomOrbital size={74} color="#B8D8CF" strokeWidth={1.2} />
        </div>

        {/* Mid-Right Gutters */}
        <div
          className="absolute top-[38%] right-5 hidden xl:block"
          style={{ opacity: 0.11 }}
        >
          <Bacteria size={84} color="#8BBDB0" strokeWidth={1.3} />
        </div>

        <div
          className="absolute top-[55%] right-8 hidden lg:block"
          style={{ opacity: 0.10 }}
        >
          <Chromosome size={78} color="#8BBDB0" strokeWidth={1.3} />
        </div>

        {/* Bottom Regions */}
        <div
          className="absolute bottom-12 left-6 hidden md:block"
          style={{ opacity: 0.10 }}
        >
          <TestTubes size={86} color="#8BBDB0" strokeWidth={1.3} />
        </div>

        <div
          className="absolute bottom-24 left-[22%] hidden 2xl:block"
          style={{ opacity: 0.09 }}
        >
          <PipetteDropper size={72} color="#B8D8CF" strokeWidth={1.2} />
        </div>

        <div
          className="absolute bottom-10 right-8 hidden md:block"
          style={{ opacity: 0.10 }}
        >
          <MolecularStructure size={80} color="#8BBDB0" strokeWidth={1.2} />
        </div>

        <div
          className="absolute bottom-32 right-[20%] hidden 2xl:block"
          style={{ opacity: 0.09 }}
        >
          <AtomOrbital size={70} color="#B8D8CF" strokeWidth={1.2} />
        </div>

        {/* Small scattered organic dot nodes and bonds */}
        <svg
          className="absolute inset-0 w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
          style={{ opacity: 0.12 }}
        >
          <g fill="#8BBDB0">
            <circle cx="5%" cy="22%" r="2" />
            <circle cx="7%" cy="40%" r="2.5" />
            <circle cx="12%" cy="65%" r="1.5" />
            <circle cx="95%" cy="18%" r="2" />
            <circle cx="93%" cy="48%" r="2.5" />
            <circle cx="88%" cy="75%" r="2" />
            <circle cx="4%" cy="85%" r="2" />
            <circle cx="96%" cy="88%" r="2" />
          </g>
          {/* Subtle faint connecting bond lines in outer margins */}
          <g stroke="#B8D8CF" strokeWidth="0.8" strokeDasharray="3 3">
            <line x1="4%" y1="20%" x2="5%" y2="22%" />
            <line x1="95%" y1="18%" x2="93%" y2="21%" />
            <line x1="93%" y1="48%" x2="91%" y2="52%" />
            <line x1="7%" y1="40%" x2="6%" y2="44%" />
          </g>
        </svg>
      </div>

      {/* ========================================================================= */}
      {/* LAYER B: GENTLY FLOATING ILLUSTRATIONS (Exactly 4-5 key visual anchors)   */}
      {/* ========================================================================= */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Floater 1: DNA Double Helix - Top Right Gutter (18s vertical float) */}
        <div
          className="doodle-float-1 absolute top-20 right-3 sm:right-12 md:right-16 lg:right-24"
          style={{ opacity: 0.14 }}
          title="DNA Double Helix"
        >
          <DnaHelix size={86} color="#0F766E" strokeWidth={1.4} />
        </div>

        {/* Floater 2: Compound Microscope - Upper Left Gutter (22s subtle drift) */}
        <div
          className="doodle-float-2 absolute top-28 left-3 sm:left-10 md:left-14 lg:left-20"
          style={{ opacity: 0.14 }}
          title="Compound Microscope"
        >
          <Microscope size={84} color="#0F766E" strokeWidth={1.4} />
        </div>

        {/* Floater 3: Motor Neuron - Mid-to-Lower Right Edge (16s gentle hover) */}
        <div
          className="doodle-float-3 absolute top-[52%] right-2 sm:right-8 md:right-12 lg:right-16 hidden sm:block"
          style={{ opacity: 0.13 }}
          title="Neuron"
        >
          <Neuron size={88} color="#0F766E" strokeWidth={1.4} />
        </div>

        {/* Floater 4: Plant Leaf with Venation - Mid-to-Lower Left Edge (25s float & tilt) */}
        <div
          className="doodle-float-4 absolute top-[62%] left-2 sm:left-8 md:left-12 lg:left-16 hidden sm:block"
          style={{ opacity: 0.14 }}
          title="Plant Leaf"
        >
          <PlantLeaf size={82} color="#0F766E" strokeWidth={1.4} />
        </div>

        {/* Floater 5: Botanical Plant Cell / Purine Molecule - Lower Center Margin (20s subtle wave) */}
        <div
          className="doodle-float-5 absolute bottom-16 right-[12%] hidden xl:block"
          style={{ opacity: 0.12 }}
          title="Purine Molecular Structure"
        >
          <MolecularStructure size={76} color="#0F766E" strokeWidth={1.3} />
        </div>
      </div>
    </div>
  );
};

// Aliases for backwards compatibility with any existing files
export const DoodleBackground = ScientificDoodleBackground;
export const DoodleBackgroundLight = ScientificDoodleBackground;
