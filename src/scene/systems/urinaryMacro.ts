export const ANATOMICAL_RIGHT_KIDNEY_INFERIOR_LOCK = true; // Right kidney sits lower (-Y) under liver right lobe
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';
import {
  SCRATCH_COLOR,
  SCRATCH_VEC3,
  freezeStaticTransforms,
} from '../memoryUtils';

interface UrinaryQualityPreset {
  kidneyWidthSegs: number;
  kidneyHeightSegs: number;
  pelvisLatheSegs: number;
  calyxTubularSegs: number;
  vesselTubularSegs: number;
  vesselRadialSegs: number;
  branchTubularSegs: number;
  ureterTubularSegs: number;
  ureterRadialSegs: number;
  ureterPulseCount: number;
  bladderLatheSegs: number;
  bladderCoreSegs: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, UrinaryQualityPreset> = {
  low: {
    kidneyWidthSegs: 18,
    kidneyHeightSegs: 14,
    pelvisLatheSegs: 10,
    calyxTubularSegs: 8,
    vesselTubularSegs: 14,
    vesselRadialSegs: 7,
    branchTubularSegs: 8,
    ureterTubularSegs: 28,
    ureterRadialSegs: 7,
    ureterPulseCount: 3,
    bladderLatheSegs: 16,
    bladderCoreSegs: 12,
  },
  medium: {
    kidneyWidthSegs: 28,
    kidneyHeightSegs: 22,
    pelvisLatheSegs: 14,
    calyxTubularSegs: 10,
    vesselTubularSegs: 20,
    vesselRadialSegs: 9,
    branchTubularSegs: 10,
    ureterTubularSegs: 42,
    ureterRadialSegs: 10,
    ureterPulseCount: 4,
    bladderLatheSegs: 24,
    bladderCoreSegs: 18,
  },
  high: {
    kidneyWidthSegs: 36,
    kidneyHeightSegs: 28,
    pelvisLatheSegs: 20,
    calyxTubularSegs: 14,
    vesselTubularSegs: 28,
    vesselRadialSegs: 12,
    branchTubularSegs: 14,
    ureterTubularSegs: 58,
    ureterRadialSegs: 12,
    ureterPulseCount: 5,
    bladderLatheSegs: 32,
    bladderCoreSegs: 24,
  },
};

interface UrinarySexSpec {
  // Retroperitoneal kidneys flanking the lumbar spine cleanly behind stomach/intestines
  kidneyX: number;
  leftKidneyY: number;
  rightKidneyY: number; // Positioned lower on anatomical right (-X) under enlarged right liver lobe
  kidneyZ: number;
  kidneyHalfW: number;
  kidneyHalfH: number;
  kidneyHalfD: number;

  // Abdominal aorta & IVC medial connection anchors (aligned with circulatoryMacro)
  aortaX: number;
  ivcX: number;
  vesselZ: number;
  vesselRadius: number;

  // Retroperitoneal S-curved ureter path over psoas & pelvic brim into posterior-inferior bladder base
  ureterRadius: number;
  lumbarInwardX: number;
  lumbarMidY: number;
  lumbarMidZ: number;
  pelvicBrimX: number;
  pelvicBrimY: number;
  pelvicBrimZ: number;
  pelvicLateralX: number;
  pelvicSweepY: number;
  pelvicSweepZ: number;

  // Urinary bladder nestled low inside the anterior pelvic bowl
  bladderY: number;
  bladderZ: number;
  bladderRadiusX: number;
  bladderRadiusY: number;
  bladderRadiusZ: number;
  trigoneOffsetX: number;
}

const MALE_URINARY_SPEC: UrinarySexSpec = {
  kidneyX: 0.058,
  leftKidneyY: 1.044,
  rightKidneyY: 1.016,
  kidneyZ: -0.023,
  kidneyHalfW: 0.0225,
  kidneyHalfH: 0.038,
  kidneyHalfD: 0.0155,

  aortaX: 0.007,
  ivcX: -0.014,
  vesselZ: -0.013,
  vesselRadius: 0.0042,

  ureterRadius: 0.0031,
  lumbarInwardX: 0.034,
  lumbarMidY: 0.946,
  lumbarMidZ: -0.016,
  pelvicBrimX: 0.036,
  pelvicBrimY: 0.888,
  pelvicBrimZ: -0.002,
  pelvicLateralX: 0.04,
  pelvicSweepY: 0.848,
  pelvicSweepZ: 0.004,

  bladderY: 0.834,
  bladderZ: 0.025,
  bladderRadiusX: 0.023,
  bladderRadiusY: 0.021,
  bladderRadiusZ: 0.0195,
  trigoneOffsetX: 0.0135,
};

const FEMALE_URINARY_SPEC: UrinarySexSpec = {
  kidneyX: 0.051,
  leftKidneyY: 1.016,
  rightKidneyY: 0.99,
  kidneyZ: -0.014,
  kidneyHalfW: 0.0198,
  kidneyHalfH: 0.0335,
  kidneyHalfD: 0.0138,

  aortaX: 0.006,
  ivcX: -0.013,
  vesselZ: -0.003,
  vesselRadius: 0.0037,

  ureterRadius: 0.0028,
  lumbarInwardX: 0.031,
  lumbarMidY: 0.926,
  lumbarMidZ: -0.007,
  pelvicBrimX: 0.038,
  pelvicBrimY: 0.876,
  pelvicBrimZ: 0.006,
  pelvicLateralX: 0.043,
  pelvicSweepY: 0.84,
  pelvicSweepZ: 0.011,

  // Wider, slightly lower anterior pelvic bowl fit behind female pubic symphysis
  bladderY: 0.827,
  bladderZ: 0.031,
  bladderRadiusX: 0.0235,
  bladderRadiusY: 0.019,
  bladderRadiusZ: 0.018,
  trigoneOffsetX: 0.0145,
};

const BODY_GROUND_OFFSET_Y = 0.018;

// Bioluminescent palette for System 8: Urinary Macro (Phase 37–39 + Batch 2 Visual Overhaul)
const KIDNEY_BASE_COLOR = new THREE.Color('#9f1239');
const KIDNEY_EMISSIVE_COLOR = new THREE.Color('#be123c');
const KIDNEY_CAPSULE_COLOR = new THREE.Color('#fecdd3');
const KIDNEY_CAPSULE_EMISSIVE = new THREE.Color('#fb7185');
const KIDNEY_HYDRATED_GLOW = new THREE.Color('#22d3ee');
const KIDNEY_DEHYDRATED_BASE = new THREE.Color('#78350f');
const KIDNEY_DEHYDRATED_EMISSIVE = new THREE.Color('#92400e');
const KIDNEY_STONE_STRAINED_BASE = new THREE.Color('#6b0f1a');
const KIDNEY_STONE_STRAINED_EMISSIVE = new THREE.Color('#b91c1c');

const STONE_CHALKY_COLOR = new THREE.Color('#fde68a');
const STONE_AMBER_COLOR = new THREE.Color('#d97706');
const STONE_WARNING_CRIMSON = new THREE.Color('#ef4444');
const STONE_WARNING_ORANGE = new THREE.Color('#f97316');
const FLUSH_WAVE_CYAN = new THREE.Color('#22d3ee');
const FLUSH_WAVE_EMERALD = new THREE.Color('#10b981');

const PELVIS_CORE_BASE_COLOR = new THREE.Color('#fbbf24');
const PELVIS_CORE_EMISSIVE_COLOR = new THREE.Color('#f59e0b');
const PELVIS_HYDRATED_SHIMMER = new THREE.Color('#38bdf8');
const PELVIS_STRAINED_AMBER = new THREE.Color('#b45309');

const RENAL_ARTERY_COLOR = new THREE.Color('#dc2626');
const RENAL_ARTERY_EMISSIVE = new THREE.Color('#b91c1c');
const RENAL_VEIN_COLOR = new THREE.Color('#2563eb');
const RENAL_VEIN_EMISSIVE = new THREE.Color('#1d4ed8');

const URETER_BASE_COLOR = new THREE.Color('#f59e0b');
const URETER_EMISSIVE_COLOR = new THREE.Color('#fbbf24');
const URETER_PULSE_GOLD = new THREE.Color('#fde047');
const URETER_PULSE_CYAN = new THREE.Color('#38bdf8');
const URETER_PULSE_DEHYDRATED = new THREE.Color('#d97706');

const BLADDER_WALL_BASE_COLOR = new THREE.Color('#f59e0b');
const BLADDER_WALL_EMISSIVE_COLOR = new THREE.Color('#fcd34d');
const BLADDER_TRIGONE_COLOR = new THREE.Color('#fde68a');
const BLADDER_INNER_PALE_GOLD = new THREE.Color('#fef08a');
const BLADDER_INNER_FULL_ORANGE = new THREE.Color('#f97316');
const BLADDER_FULL_WALL_ORANGE = new THREE.Color('#ea580c');

const SELECTION_CYAN_COLOR = new THREE.Color('#22d3ee');
const SELECTION_EMERALD_COLOR = new THREE.Color('#10b981');
const SELECTION_GLOW_COLOR = new THREE.Color()
  .copy(SELECTION_CYAN_COLOR)
  .lerp(SELECTION_EMERALD_COLOR, 0.36);
const SELECTION_TINT_COLOR = new THREE.Color('#ecfeff');

// Module-level scratch colors & vectors reused across frames alongside memoryUtils SCRATCH_VEC3 / SCRATCH_COLOR
const _emissiveScratch = new THREE.Color();
const _accentScratch = new THREE.Color();
const _capsuleScratch = new THREE.Color();
const _pulseColorScratch = new THREE.Color();
const _rightPulseColorScratch = new THREE.Color();
const _stoneGlowScratch = new THREE.Color();
const _flushColorScratch = new THREE.Color();
const _tangentScratch = new THREE.Vector3();
const _zAxis = new THREE.Vector3(0, 0, 1);
const _upAxis = new THREE.Vector3(0, 1, 0);

interface UreterPulseNode {
  mesh: THREE.Mesh;
  material: THREE.MeshPhysicalMaterial;
  curveIndex: 0 | 1; // 0 = left (+X), 1 = right (-X)
  phaseOffset: number;
}

interface UrinaryMacroRefs {
  elapsed: number;
  peristalsisClock: number;
  rightPeristalsisClock: number;
  visualGfrNorm: number;
  visualHydrationNorm: number;
  visualBladderNorm: number;
  visualStoneNorm: number;
  prevStoneSeverity: number;
  flushWaveIntensity: number;
  flushWaveProgress: number;
  leftKidneyPivot: THREE.Group;
  rightKidneyPivot: THREE.Group;
  kidneyCortexMat: THREE.MeshPhysicalMaterial;
  rightKidneyCortexMat: THREE.MeshPhysicalMaterial;
  leftCapsuleMat: THREE.MeshPhysicalMaterial;
  rightCapsuleMat: THREE.MeshPhysicalMaterial;
  renalPelvisMat: THREE.MeshPhysicalMaterial;
  rightRenalPelvisMat: THREE.MeshPhysicalMaterial;
  renalArteryMat: THREE.MeshPhysicalMaterial;
  renalVeinMat: THREE.MeshPhysicalMaterial;
  ureterMat: THREE.MeshPhysicalMaterial;
  ureterCurves: [THREE.CatmullRomCurve3, THREE.CatmullRomCurve3];
  ureterPulseNodes: UreterPulseNode[];
  kidneyStonePivot: THREE.Group;
  stoneCoreMat: THREE.MeshPhysicalMaterial;
  stoneShardMat: THREE.MeshStandardMaterial;
  stoneHaloMesh: THREE.Mesh;
  stoneHaloMat: THREE.MeshStandardMaterial;
  stoneRingMesh: THREE.Mesh;
  stoneRingMat: THREE.MeshStandardMaterial;
  flushWaveMesh: THREE.Mesh;
  flushWaveMat: THREE.MeshStandardMaterial;
  bladderPivot: THREE.Group;
  bladderWallMat: THREE.MeshPhysicalMaterial;
  bladderTrigoneMat: THREE.MeshPhysicalMaterial;
  bladderCoreMesh: THREE.Mesh;
  bladderCoreMat: THREE.MeshPhysicalMaterial;
  bladderBaseScaleY: number;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function mergeNormalizedGeometries(
  geometries: THREE.BufferGeometry[],
): THREE.BufferGeometry | null {
  if (geometries.length === 0) return null;

  const normalized: THREE.BufferGeometry[] = [];
  for (let i = 0; i < geometries.length; i += 1) {
    const src = geometries[i];
    const g = src.index ? src.toNonIndexed() : src.clone();
    if (!g.attributes.normal) {
      g.computeVertexNormals();
    }
    for (const key of Object.keys(g.attributes)) {
      if (key !== 'position' && key !== 'normal') {
        g.deleteAttribute(key);
      }
    }
    g.clearGroups();
    normalized.push(g);
  }

  const merged = mergeGeometries(normalized, false);
  for (const g of normalized) g.dispose();
  for (const g of geometries) g.dispose();

  if (merged) {
    merged.computeBoundingBox();
    merged.computeBoundingSphere();
  }
  return merged;
}

/**
 * Builds a smoothly tapered organic TubeGeometry along a curve (e.g. flared arterial/venous
 * origins tapering into segmental branches, or UPJ funnel tapering into slender ureter).
 */
function createTaperedTubeGeometry(
  curve: THREE.CatmullRomCurve3,
  tubularSegs: number,
  radiusStart: number,
  radiusEnd: number,
  radialSegs: number,
  midFlare = 0,
): THREE.BufferGeometry {
  const geo = new THREE.TubeGeometry(curve, tubularSegs, 1.0, radialSegs, false);
  const pos = geo.attributes.position;
  const ringVerts = radialSegs + 1;
  const rings = tubularSegs + 1;
  const centerPt = new THREE.Vector3();

  for (let rIdx = 0; rIdx < rings; rIdx += 1) {
    const u = rIdx / tubularSegs;
    curve.getPointAt(u, centerPt);
    const radius =
      THREE.MathUtils.lerp(radiusStart, radiusEnd, u) +
      midFlare * Math.sin(u * Math.PI);

    for (let k = 0; k < ringVerts; k += 1) {
      const idx = rIdx * ringVerts + k;
      const dx = pos.getX(idx) - centerPt.x;
      const dy = pos.getY(idx) - centerPt.y;
      const dz = pos.getZ(idx) - centerPt.z;
      pos.setXYZ(
        idx,
        centerPt.x + dx * radius,
        centerPt.y + dy * radius,
        centerPt.z + dz * radius,
      );
    }
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpts a richly contoured anatomical bean-shaped kidney geometry from a unit sphere.
 * Features a distinct concave medial renal hilum indentation framed by soft anterior and
 * posterior hilar lips, fuller superior pole, convex lateral border, and subtly flattened
 * retroperitoneal posterior surface.
 * `side = +1` is the anatomical left kidney (+X, hilum facing -X midline);
 * `side = -1` is the anatomical right kidney (-X, hilum facing +X midline).
 */
function createBeanKidneyGeometry(
  spec: UrinarySexSpec,
  preset: UrinaryQualityPreset,
  side: 1 | -1,
  scaleFactor = 1.0,
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(
    1,
    preset.kidneyWidthSegs,
    preset.kidneyHeightSegs,
  );
  const pos = geo.attributes.position;
  const hw = spec.kidneyHalfW * scaleFactor;
  const hh = spec.kidneyHalfH * scaleFactor;
  const hd = spec.kidneyHalfD * scaleFactor;

  for (let i = 0; i < pos.count; i += 1) {
    const nx = pos.getX(i);
    const ny = pos.getY(i);
    const nz = pos.getZ(i);

    // Medial direction points toward midline (-side); lateral points outward (+side)
    const medialDot = -nx * side;
    const latDot = nx * side;

    // Distinct anatomical bean arc: superior & inferior poles curve medially while lateral border arches outward
    const poleCurve = (ny * ny - 0.32) * 0.34 * -side;

    // Deep, clean concave renal hilum cleft centered slightly anteromedially in the mid-zone
    const hilumVertical = Math.exp(-(((ny + 0.03) / 0.38) ** 2));
    const hilumZFocus = 0.72 + 0.28 * Math.exp(-(((nz - 0.1) / 0.58) ** 2));
    const hilumIndent =
      medialDot > 0
        ? Math.pow(medialDot, 1.25) * hilumVertical * hilumZFocus * 0.74
        : 0;

    // Raised anterior & posterior hilar lips flanking the recessed renal sinus cleft
    const hilarLipZone =
      medialDot > 0.25 && Math.abs(ny) < 0.55
        ? Math.exp(-(((Math.abs(nz) - 0.58) / 0.28) ** 2)) *
          smoothstep(0.25, 0.75, medialDot) *
          hilumVertical
        : 0;

    // Smooth lateral convex fullness tapering slightly toward inferior pole
    const lateralFullness =
      latDot > 0 ? latDot * (1.0 - 0.14 * ny * ny) * 0.18 : 0;

    // Subtle organic cortical lobule undulation (very refined, never noisy)
    const corticalSmooth =
      1.0 + 0.018 * Math.sin(ny * Math.PI * 3.0) * Math.max(0, latDot);

    let x = nx * hw;
    x += poleCurve * hw;
    x += hilumIndent * hw * side;
    x -= hilarLipZone * hw * 0.08 * side;
    x += lateralFullness * hw * side;
    x *= corticalSmooth;

    // Broader, rounder superior pole; softly tapered inferior pole
    const poleWidthMod = ny > 0 ? 1.0 + 0.06 * ny : 1.0 - 0.04 * -ny;
    x *= poleWidthMod;
    const yScale = ny > 0 ? 1.05 : 0.97;
    const y = ny * hh * yScale;

    // Gently flattened posterior lumbar face, softly rounded convex anterior face, and hilar recess pinch
    const zDepth = nz < 0 ? hd * 0.86 : hd * 1.1;
    const zHilumPinch = 1.0 - hilumIndent * 0.24 + hilarLipZone * 0.12;
    const z = nz * zDepth * zHilumPinch;

    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Builds the glowing internal golden-amber renal pelvis funnel, branching major calyces,
 * and cupped minor calyceal tips radiating cleanly inside the translucent kidney cortex.
 */
function createRenalPelvisGeometry(
  spec: UrinarySexSpec,
  preset: UrinaryQualityPreset,
  side: 1 | -1,
): THREE.BufferGeometry | null {
  const hw = spec.kidneyHalfW;
  const hh = spec.kidneyHalfH;
  const geos: THREE.BufferGeometry[] = [];

  // Smooth funnel-shaped renal pelvis nestled in the medial renal sinus tapering into the UPJ
  const pelvisCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-side * hw * 0.18, hh * 0.02, 0.001),
    new THREE.Vector3(-side * hw * 0.42, -hh * 0.08, 0.0015),
    new THREE.Vector3(-side * hw * 0.56, -hh * 0.26, 0.002),
    new THREE.Vector3(-side * hw * 0.62, -hh * 0.44, 0.0025),
  ]);
  geos.push(
    createTaperedTubeGeometry(
      pelvisCurve,
      preset.calyxTubularSegs + 4,
      hw * 0.26,
      spec.ureterRadius * 1.02,
      preset.pelvisLatheSegs,
      hw * 0.06,
    ),
  );

  // Branching major calyces (Superior, Middle-Upper, Middle-Lower, Inferior) radiating into the cortex
  const calyxBranches: Array<{
    mid: [number, number, number];
    tip: [number, number, number];
    tipRadius: number;
  }> = [
    {
      mid: [-side * hw * 0.06, hh * 0.24, 0.001],
      tip: [side * hw * 0.12, hh * 0.48, -0.001],
      tipRadius: hw * 0.17,
    },
    {
      mid: [side * hw * 0.02, hh * 0.11, 0.002],
      tip: [side * hw * 0.28, hh * 0.22, 0.001],
      tipRadius: hw * 0.16,
    },
    {
      mid: [side * hw * 0.04, -hh * 0.07, -0.001],
      tip: [side * hw * 0.28, -hh * 0.16, -0.002],
      tipRadius: hw * 0.16,
    },
    {
      mid: [-side * hw * 0.08, -hh * 0.24, 0.0],
      tip: [side * hw * 0.1, -hh * 0.46, 0.001],
      tipRadius: hw * 0.17,
    },
  ];

  const pelvisRoot = new THREE.Vector3(-side * hw * 0.22, 0.0, 0.001);
  for (let i = 0; i < calyxBranches.length; i += 1) {
    const b = calyxBranches[i];
    const branchCurve = new THREE.CatmullRomCurve3([
      pelvisRoot,
      new THREE.Vector3(b.mid[0], b.mid[1], b.mid[2]),
      new THREE.Vector3(b.tip[0], b.tip[1], b.tip[2]),
    ]);
    geos.push(
      createTaperedTubeGeometry(
        branchCurve,
        preset.calyxTubularSegs,
        hw * 0.14,
        hw * 0.09,
        Math.max(7, Math.floor(preset.pelvisLatheSegs * 0.65)),
      ),
    );

    // Glowing minor calyceal cup / medullary papilla glow lobe at branch tip
    const cupSphere = new THREE.SphereGeometry(
      b.tipRadius,
      Math.max(8, preset.pelvisLatheSegs - 4),
      Math.max(6, Math.floor(preset.pelvisLatheSegs * 0.6)),
    );
    cupSphere.scale(1.15, 0.9, 0.72);
    cupSphere.translate(b.tip[0], b.tip[1], b.tip[2]);
    geos.push(cupSphere);
  }

  return mergeNormalizedGeometries(geos);
}

/**
 * Builds organically curved, tapered, pre-hilar branching Renal Arteries (crimson) and
 * Renal Veins (sapphire) connecting the central abdominal Aorta & IVC cleanly into each
 * kidney's concave medial hilum — eliminating floating horizontal sticks.
 */
function buildOrganicRenalVessels(
  spec: UrinarySexSpec,
  preset: UrinaryQualityPreset,
): {
  arteryGeo: THREE.BufferGeometry | null;
  veinGeo: THREE.BufferGeometry | null;
} {
  const arteryGeos: THREE.BufferGeometry[] = [];
  const veinGeos: THREE.BufferGeometry[] = [];
  const vr = spec.vesselRadius;
  const hw = spec.kidneyHalfW;
  const hh = spec.kidneyHalfH;

  for (const side of [1, -1] as const) {
    const isLeft = side === 1;
    const ky = isLeft ? spec.leftKidneyY : spec.rightKidneyY;
    const hilumMouthX = side * (spec.kidneyX - hw * 0.64);
    const hilumDeepX = side * (spec.kidneyX - hw * 0.24);
    const hilumZ = spec.kidneyZ + 0.001;

    // ---- 1. RENAL ARTERY (Crimson, originating from abdominal Aorta at x = +aortaX) ----
    // Right renal artery is longer and sweeps posteriorly behind the IVC before arcing into the lower right hilum;
    // Left renal artery curves smoothly posterolaterally from the aorta into the higher left hilum.
    const arteryOrigin = new THREE.Vector3(
      spec.aortaX + side * 0.004,
      ky + (isLeft ? 0.005 : 0.011),
      spec.vesselZ - 0.001,
    );
    const arteryMid1 = isLeft
      ? new THREE.Vector3(
          THREE.MathUtils.lerp(arteryOrigin.x, hilumMouthX, 0.42),
          ky + 0.006,
          THREE.MathUtils.lerp(arteryOrigin.z, hilumZ, 0.45) - 0.003,
        )
      : new THREE.Vector3(
          spec.ivcX - 0.002, // sweeps cleanly posterior to IVC
          ky + 0.008,
          spec.vesselZ - 0.007,
        );
    const arteryMid2 = new THREE.Vector3(
      THREE.MathUtils.lerp(arteryOrigin.x, hilumMouthX, 0.78),
      ky + 0.003,
      THREE.MathUtils.lerp(arteryOrigin.z, hilumZ, 0.82) - 0.002,
    );
    const arteryHilumSplit = new THREE.Vector3(
      hilumMouthX,
      ky + 0.002,
      hilumZ - 0.002,
    );

    const arteryTrunkCurve = new THREE.CatmullRomCurve3([
      arteryOrigin,
      arteryMid1,
      arteryMid2,
      arteryHilumSplit,
    ]);
    arteryGeos.push(
      createTaperedTubeGeometry(
        arteryTrunkCurve,
        preset.vesselTubularSegs,
        vr * 1.12,
        vr * 0.78,
        preset.vesselRadialSegs,
      ),
    );

    // 3 organic pre-hilar segmental arterial branches (apical/superior, middle, inferior) entering the sinus
    const arterialTargets: Array<[number, number, number]> = [
      [hilumDeepX, ky + hh * 0.34, hilumZ - 0.001],
      [hilumDeepX + side * hw * 0.08, ky + hh * 0.04, hilumZ - 0.003],
      [hilumDeepX, ky - hh * 0.3, hilumZ - 0.001],
    ];
    for (let b = 0; b < arterialTargets.length; b += 1) {
      const [tx, ty, tz] = arterialTargets[b];
      const segCurve = new THREE.CatmullRomCurve3([
        arteryHilumSplit,
        new THREE.Vector3(
          THREE.MathUtils.lerp(arteryHilumSplit.x, tx, 0.48),
          THREE.MathUtils.lerp(arteryHilumSplit.y, ty, 0.62),
          THREE.MathUtils.lerp(arteryHilumSplit.z, tz, 0.5) +
            (b === 1 ? -0.002 : 0.0015),
        ),
        new THREE.Vector3(tx, ty, tz),
      ]);
      arteryGeos.push(
        createTaperedTubeGeometry(
          segCurve,
          preset.branchTubularSegs,
          vr * 0.64,
          vr * 0.3,
          Math.max(5, preset.vesselRadialSegs - 2),
        ),
      );
    }

    // ---- 2. RENAL VEIN (Sapphire, draining anteriorly from hilum into IVC at x = ivcX) ----
    // Left renal vein is longer and arches gracefully ANTERIOR to the abdominal aorta to join the IVC;
    // Right renal vein arcs smoothly anteromedially into the right wall of the IVC.
    const veinOrigin = new THREE.Vector3(
      spec.ivcX + side * 0.004,
      ky - (isLeft ? 0.002 : 0.005),
      spec.vesselZ + 0.004,
    );
    const veinMid1 = isLeft
      ? new THREE.Vector3(
          spec.aortaX + 0.002, // arches smoothly anterior to abdominal aorta
          ky - 0.004,
          spec.vesselZ + 0.009,
        )
      : new THREE.Vector3(
          THREE.MathUtils.lerp(veinOrigin.x, hilumMouthX, 0.48),
          ky - 0.006,
          THREE.MathUtils.lerp(veinOrigin.z, hilumZ + 0.004, 0.52) + 0.003,
        );
    const veinMid2 = new THREE.Vector3(
      THREE.MathUtils.lerp(veinOrigin.x, hilumMouthX, 0.8),
      ky - 0.004,
      THREE.MathUtils.lerp(veinOrigin.z, hilumZ + 0.004, 0.82) + 0.002,
    );
    const veinHilumSplit = new THREE.Vector3(
      hilumMouthX,
      ky - 0.003,
      hilumZ + 0.004,
    );

    const veinTrunkCurve = new THREE.CatmullRomCurve3([
      veinOrigin,
      veinMid1,
      veinMid2,
      veinHilumSplit,
    ]);
    veinGeos.push(
      createTaperedTubeGeometry(
        veinTrunkCurve,
        preset.vesselTubularSegs,
        vr * 1.24,
        vr * 0.86,
        preset.vesselRadialSegs,
      ),
    );

    // 3 converging segmental venous tributaries emerging anteriorly out of the renal hilum
    const venousTargets: Array<[number, number, number]> = [
      [hilumDeepX, ky + hh * 0.26, hilumZ + 0.004],
      [hilumDeepX + side * hw * 0.06, ky - hh * 0.02, hilumZ + 0.005],
      [hilumDeepX, ky - hh * 0.28, hilumZ + 0.003],
    ];
    for (let b = 0; b < venousTargets.length; b += 1) {
      const [tx, ty, tz] = venousTargets[b];
      const tribCurve = new THREE.CatmullRomCurve3([
        veinHilumSplit,
        new THREE.Vector3(
          THREE.MathUtils.lerp(veinHilumSplit.x, tx, 0.5),
          THREE.MathUtils.lerp(veinHilumSplit.y, ty, 0.58),
          THREE.MathUtils.lerp(veinHilumSplit.z, tz, 0.5) + 0.002,
        ),
        new THREE.Vector3(tx, ty, tz),
      ]);
      veinGeos.push(
        createTaperedTubeGeometry(
          tribCurve,
          preset.branchTubularSegs,
          vr * 0.72,
          vr * 0.34,
          Math.max(5, preset.vesselRadialSegs - 2),
        ),
      );
    }
  }

  return {
    arteryGeo: mergeNormalizedGeometries(arteryGeos),
    veinGeo: mergeNormalizedGeometries(veinGeos),
  };
}

/**
 * Builds the sculpted translucent pear/dome-shaped Urinary Bladder sac ('urinary_bladder')
 * with a subtly angled superior apex dome, posterior-inferior trigone ridge where the
 * ureters enter, smoothly tapered urethral neck, and dynamic internal translucent urine core.
 */
function buildUrinaryBladderGroup(
  preset: UrinaryQualityPreset,
  spec: UrinarySexSpec,
): {
  group: THREE.Group;
  bladderPivot: THREE.Group;
  wallMat: THREE.MeshPhysicalMaterial;
  trigoneMat: THREE.MeshPhysicalMaterial;
  coreMesh: THREE.Mesh;
  coreMat: THREE.MeshPhysicalMaterial;
} {
  const group = new THREE.Group();
  group.name = 'UrinaryBladderGroup';
  group.userData.anatomyId = 'urinary_bladder';
  group.userData.isStatic = true;

  const bladderPivot = new THREE.Group();
  bladderPivot.name = 'UrinaryBladderVolumePivot';
  bladderPivot.userData.anatomyId = 'urinary_bladder';
  bladderPivot.userData.isDynamic = true;
  bladderPivot.position.set(0, spec.bladderY, spec.bladderZ);
  group.add(bladderPivot);

  const wallMat = new THREE.MeshPhysicalMaterial({
    color: BLADDER_WALL_BASE_COLOR.clone(),
    emissive: BLADDER_WALL_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.48,
    roughness: 0.2,
    metalness: 0.03,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14,
    sheen: 0.72,
    sheenRoughness: 0.26,
    sheenColor: BLADDER_INNER_PALE_GOLD.clone(),
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  wallMat.userData = { lodBaseOpacity: 0.68, lodSolidDepthWrite: false };

  const trigoneMat = new THREE.MeshPhysicalMaterial({
    color: BLADDER_TRIGONE_COLOR.clone(),
    emissive: BLADDER_WALL_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.64,
    roughness: 0.24,
    metalness: 0.04,
    clearcoat: 0.78,
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
  });
  trigoneMat.userData = { lodBaseOpacity: 0.76, lodSolidDepthWrite: false };

  const coreMat = new THREE.MeshPhysicalMaterial({
    color: BLADDER_INNER_PALE_GOLD.clone(),
    emissive: BLADDER_WALL_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.72,
    roughness: 0.16,
    metalness: 0.02,
    clearcoat: 0.7,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
  });
  coreMat.userData = { lodBaseOpacity: 0.84, lodSolidDepthWrite: false };

  // Smooth pear/dome-shaped detrusor pelvic sac with tapered bladder neck & short urethral outlet
  const rx = spec.bladderRadiusX;
  const ry = spec.bladderRadiusY;
  const rz = spec.bladderRadiusZ;
  const lathePts: THREE.Vector2[] = [
    new THREE.Vector2(0.0018, -ry * 1.42), // proximal urethral outlet taper
    new THREE.Vector2(rx * 0.14, -ry * 1.18), // urethral neck
    new THREE.Vector2(rx * 0.32, -ry * 0.96), // bladder neck funnel
    new THREE.Vector2(rx * 0.64, -ry * 0.66), // inferior trigone base
    new THREE.Vector2(rx * 0.94, -ry * 0.24), // lower lateral wall
    new THREE.Vector2(rx * 1.04, ry * 0.18), // broad muscular body
    new THREE.Vector2(rx * 0.96, ry * 0.58), // superior dome shoulder
    new THREE.Vector2(rx * 0.68, ry * 0.9), // upper dome
    new THREE.Vector2(rx * 0.3, ry * 1.05), // apex crown
    new THREE.Vector2(0.0001, ry * 1.1), // apex peak
  ];

  const bladderWallGeo = new THREE.LatheGeometry(
    lathePts,
    preset.bladderLatheSegs,
  );
  // Sculpt gentle anatomical pear/pelvic asymmetry:
  // Slightly tilted anterosuperior apex dome, fuller lateral pouches, and softly flattened posterior fundus base
  const bPos = bladderWallGeo.attributes.position;
  for (let i = 0; i < bPos.count; i += 1) {
    let bx = bPos.getX(i);
    const by = bPos.getY(i);
    let bz = bPos.getZ(i) * (rz / rx);

    const ny = clamp01((by + ry) / (2.1 * ry));
    // Gentle forward tilt of superior apex dome toward pubic symphysis & subtle urachal taper
    bz += smoothstep(0.5, 1.0, ny) * rz * 0.16;
    // Softly flatten posterior-inferior base where ureters insert into the trigone
    if (bz < 0 && by < ry * 0.2) {
      bz *= 0.88;
    }
    // Slight lateral fullness in mid-body
    bx *= 1.0 + 0.05 * Math.sin(ny * Math.PI);

    bPos.setXYZ(i, bx, by, bz);
  }
  bPos.needsUpdate = true;
  bladderWallGeo.computeVertexNormals();
  bladderWallGeo.computeBoundingBox();
  bladderWallGeo.computeBoundingSphere();

  const wallMesh = new THREE.Mesh(bladderWallGeo, wallMat);
  wallMesh.name = 'UrinaryBladderDetrusorSac';
  wallMesh.userData.anatomyId = 'urinary_bladder';
  wallMesh.userData.isStatic = true;
  wallMesh.renderOrder = 3;
  bladderPivot.add(wallMesh);

  // Subtle internal/posterior Trigone & Urethral Neck muscular collar framing the ureteral orifices
  const trigoneGeos: THREE.BufferGeometry[] = [];
  const leftOrifice = new THREE.Vector3(
    spec.trigoneOffsetX * 0.92,
    -ry * 0.36,
    -rz * 0.64,
  );
  const rightOrifice = new THREE.Vector3(
    -spec.trigoneOffsetX * 0.92,
    -ry * 0.36,
    -rz * 0.64,
  );
  const neckOrifice = new THREE.Vector3(0, -ry * 1.05, -rz * 0.1);

  const interuretericCurve = new THREE.CatmullRomCurve3([
    leftOrifice,
    new THREE.Vector3(0, -ry * 0.42, -rz * 0.72),
    rightOrifice,
  ]);
  const leftTrigoneLeg = new THREE.CatmullRomCurve3([
    leftOrifice,
    new THREE.Vector3(spec.trigoneOffsetX * 0.42, -ry * 0.74, -rz * 0.4),
    neckOrifice,
  ]);
  const rightTrigoneLeg = new THREE.CatmullRomCurve3([
    rightOrifice,
    new THREE.Vector3(-spec.trigoneOffsetX * 0.42, -ry * 0.74, -rz * 0.4),
    neckOrifice,
  ]);

  trigoneGeos.push(
    new THREE.TubeGeometry(interuretericCurve, 10, spec.ureterRadius * 0.52, 6, false),
    new THREE.TubeGeometry(leftTrigoneLeg, 10, spec.ureterRadius * 0.48, 6, false),
    new THREE.TubeGeometry(rightTrigoneLeg, 10, spec.ureterRadius * 0.48, 6, false),
  );

  // Subtle internal urethral sphincter ring at bladder neck
  const neckRingGeo = new THREE.TorusGeometry(rx * 0.24, spec.ureterRadius * 0.46, 7, 16);
  neckRingGeo.rotateX(Math.PI * 0.5);
  neckRingGeo.translate(0, -ry * 1.06, 0);
  trigoneGeos.push(neckRingGeo);

  const mergedTrigone = mergeNormalizedGeometries(trigoneGeos);
  if (mergedTrigone) {
    const trigoneMesh = new THREE.Mesh(mergedTrigone, trigoneMat);
    trigoneMesh.name = 'UrinaryBladderTrigoneRidge';
    trigoneMesh.userData.anatomyId = 'urinary_bladder';
    trigoneMesh.userData.isStatic = true;
    trigoneMesh.renderOrder = 3;
    bladderPivot.add(trigoneMesh);
  }

  // Translucent internal urine-volume core (scales dynamically with bladderFill)
  const coreGeo = new THREE.SphereGeometry(
    1,
    preset.bladderCoreSegs,
    Math.max(10, Math.floor(preset.bladderCoreSegs * 0.8)),
  );
  coreGeo.scale(rx * 0.78, ry * 0.72, rz * 0.76);
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.name = 'UrinaryBladderFluidCore';
  coreMesh.userData.anatomyId = 'urinary_bladder';
  coreMesh.userData.isDynamic = true;
  coreMesh.position.set(0, -ry * 0.06, rz * 0.04);
  coreMesh.renderOrder = 2;
  bladderPivot.add(coreMesh);

  return {
    group,
    bladderPivot,
    wallMat,
    trigoneMat,
    coreMesh,
    coreMat,
  };
}

export function buildUrinaryMacro(
  quality: GraphicsQuality,
  sex: AnatomySex,
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];
  const spec = sex === 'female' ? FEMALE_URINARY_SPEC : MALE_URINARY_SPEC;

  const root = new THREE.Group();
  root.name = 'UrinaryMacroGroup';
  root.userData.systemId = 'urinary';
  root.position.y = BODY_GROUND_OFFSET_Y;

  // =========================================================================
  // 1. SCULPTED KIDNEYS ('kidneys') + FIBROUS CAPSULE SHEEN + BRANCHED PELVIS + ORGANIC RENAL VESSELS
  // =========================================================================
  const kidneysGroup = new THREE.Group();
  kidneysGroup.name = 'UrinaryKidneysGroup';
  kidneysGroup.userData.anatomyId = 'kidneys';
  kidneysGroup.userData.isStatic = true;
  root.add(kidneysGroup);

  const kidneyCortexMat = new THREE.MeshPhysicalMaterial({
    color: KIDNEY_BASE_COLOR.clone(),
    emissive: KIDNEY_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.56,
    roughness: 0.24,
    metalness: 0.05,
    clearcoat: 0.88,
    clearcoatRoughness: 0.15,
    sheen: 0.62,
    sheenRoughness: 0.26,
    sheenColor: new THREE.Color('#fda4af'),
    transparent: true,
    opacity: 0.86,
    depthWrite: true,
  });
  kidneyCortexMat.userData = { lodBaseOpacity: 0.86, lodSolidDepthWrite: true };

  // Translucent fibrous renal capsule outer rim-sheen shell
  const leftCapsuleMat = new THREE.MeshPhysicalMaterial({
    color: KIDNEY_CAPSULE_COLOR.clone(),
    emissive: KIDNEY_CAPSULE_EMISSIVE.clone(),
    emissiveIntensity: 0.42,
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    sheen: 0.9,
    sheenRoughness: 0.2,
    sheenColor: new THREE.Color('#ffe4e6'),
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  leftCapsuleMat.userData = { lodBaseOpacity: 0.22, lodSolidDepthWrite: false };

  const rightCapsuleMat = leftCapsuleMat.clone();
  rightCapsuleMat.userData = { lodBaseOpacity: 0.22, lodSolidDepthWrite: false };

  const renalPelvisMat = new THREE.MeshPhysicalMaterial({
    color: PELVIS_CORE_BASE_COLOR.clone(),
    emissive: PELVIS_CORE_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.84,
    roughness: 0.18,
    metalness: 0.04,
    clearcoat: 0.78,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  renalPelvisMat.userData = { lodBaseOpacity: 0.88, lodSolidDepthWrite: false };

  const renalArteryMat = new THREE.MeshPhysicalMaterial({
    color: RENAL_ARTERY_COLOR.clone(),
    emissive: RENAL_ARTERY_EMISSIVE.clone(),
    emissiveIntensity: 0.64,
    roughness: 0.26,
    metalness: 0.06,
    clearcoat: 0.78,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  renalArteryMat.userData = { lodBaseOpacity: 0.9, lodSolidDepthWrite: false };

  const renalVeinMat = new THREE.MeshPhysicalMaterial({
    color: RENAL_VEIN_COLOR.clone(),
    emissive: RENAL_VEIN_EMISSIVE.clone(),
    emissiveIntensity: 0.56,
    roughness: 0.28,
    metalness: 0.06,
    clearcoat: 0.74,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  renalVeinMat.userData = { lodBaseOpacity: 0.88, lodSolidDepthWrite: false };

  const rightKidneyCortexMat = kidneyCortexMat.clone();
  rightKidneyCortexMat.userData = { lodBaseOpacity: 0.86, lodSolidDepthWrite: true };

  const rightRenalPelvisMat = renalPelvisMat.clone();
  rightRenalPelvisMat.userData = { lodBaseOpacity: 0.88, lodSolidDepthWrite: false };

  const buildKidneyUnit = (side: 1 | -1): THREE.Group => {
    const isLeft = side === 1;
    const pivot = new THREE.Group();
    pivot.name = isLeft ? 'LeftKidneyPivot' : 'RightKidneyPivot';
    pivot.userData.anatomyId = 'kidneys';
    pivot.userData.isDynamic = true;

    const ky = isLeft ? spec.leftKidneyY : spec.rightKidneyY;
    pivot.position.set(side * spec.kidneyX, ky, spec.kidneyZ);
    // Natural retroperitoneal oblique tilt: upper pole slightly medial & posterior, lateral border angled slightly back
    pivot.rotation.set(0.07, -side * 0.22, side * 0.15);

    const cortexGeo = createBeanKidneyGeometry(spec, preset, side, 1.0);
    const cortexMesh = new THREE.Mesh(
      cortexGeo,
      isLeft ? kidneyCortexMat : rightKidneyCortexMat,
    );
    cortexMesh.name = isLeft ? 'LeftKidneyCortex' : 'RightKidneyCortex';
    cortexMesh.userData.anatomyId = 'kidneys';
    cortexMesh.userData.isStatic = true;
    cortexMesh.renderOrder = 2;
    pivot.add(cortexMesh);

    // Translucent fibrous capsule rim-sheen shell hugging the sculpted kidney silhouette
    const capsuleGeo = createBeanKidneyGeometry(spec, preset, side, 1.036);
    const capsuleMesh = new THREE.Mesh(
      capsuleGeo,
      isLeft ? leftCapsuleMat : rightCapsuleMat,
    );
    capsuleMesh.name = isLeft ? 'LeftRenalCapsuleSheen' : 'RightRenalCapsuleSheen';
    capsuleMesh.userData.anatomyId = 'kidneys';
    capsuleMesh.userData.isStatic = true;
    capsuleMesh.renderOrder = 3;
    pivot.add(capsuleMesh);

    const pelvisGeo = createRenalPelvisGeometry(spec, preset, side);
    if (pelvisGeo) {
      const pelvisMesh = new THREE.Mesh(
        pelvisGeo,
        isLeft ? renalPelvisMat : rightRenalPelvisMat,
      );
      pelvisMesh.name = isLeft ? 'LeftRenalPelvisCore' : 'RightRenalPelvisCore';
      pelvisMesh.userData.anatomyId = 'kidneys';
      pelvisMesh.userData.isStatic = true;
      pelvisMesh.renderOrder = 3;
      pivot.add(pelvisMesh);
    }

    return pivot;
  };

  const leftKidneyPivot = buildKidneyUnit(1);
  const rightKidneyPivot = buildKidneyUnit(-1);
  kidneysGroup.add(leftKidneyPivot, rightKidneyPivot);

  // Smoothly curved, anatomically branching Renal Arteries (crimson) & Renal Veins (sapphire)
  const { arteryGeo, veinGeo } = buildOrganicRenalVessels(spec, preset);
  if (arteryGeo) {
    const arteryMesh = new THREE.Mesh(arteryGeo, renalArteryMat);
    arteryMesh.name = 'RenalArteryBranchingTree';
    arteryMesh.userData.anatomyId = 'kidneys';
    arteryMesh.userData.isStatic = true;
    arteryMesh.renderOrder = 2;
    kidneysGroup.add(arteryMesh);
  }

  if (veinGeo) {
    const veinMesh = new THREE.Mesh(veinGeo, renalVeinMat);
    veinMesh.name = 'RenalVeinBranchingTree';
    veinMesh.userData.anatomyId = 'kidneys';
    veinMesh.userData.isStatic = true;
    veinMesh.renderOrder = 2;
    kidneysGroup.add(veinMesh);
  }

  // =========================================================================
  // 2. SLENDER S-CURVED URETERS ('ureters') + PERISTALTIC URINE-FLOW PULSES
  // =========================================================================
  const uretersGroup = new THREE.Group();
  uretersGroup.name = 'UrinaryUretersGroup';
  uretersGroup.userData.anatomyId = 'ureters';
  uretersGroup.userData.isStatic = true;
  root.add(uretersGroup);

  const ureterMat = new THREE.MeshPhysicalMaterial({
    color: URETER_BASE_COLOR.clone(),
    emissive: URETER_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.64,
    roughness: 0.22,
    metalness: 0.04,
    clearcoat: 0.8,
    clearcoatRoughness: 0.16,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
  });
  ureterMat.userData = { lodBaseOpacity: 0.84, lodSolidDepthWrite: false };

  // Natural anatomical double-S path:
  // 1) Exits medial renal pelvis (UPJ) smoothly downward & medially
  // 2) Sweeps gently inward along anterior psoas major in posterior abdominal wall
  // 3) Curves slightly anteriorly & laterally over the pelvic brim / iliac vessels
  // 4) Traces the graceful pelvic J-sweep curving posterolaterally then medially-anteriorly into posterior-inferior bladder base
  const buildUreterCurve = (side: 1 | -1): THREE.CatmullRomCurve3 => {
    const ky = side === 1 ? spec.leftKidneyY : spec.rightKidneyY;
    const pelvisOriginX = side * (spec.kidneyX - spec.kidneyHalfW * 0.56);
    const pelvisOriginY = ky - spec.kidneyHalfH * 0.3;
    const pelvisOriginZ = spec.kidneyZ + 0.002;

    return new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(pelvisOriginX, pelvisOriginY, pelvisOriginZ),
        new THREE.Vector3(
          side * (spec.lumbarInwardX + 0.009),
          THREE.MathUtils.lerp(pelvisOriginY, spec.lumbarMidY, 0.42),
          THREE.MathUtils.lerp(pelvisOriginZ, spec.lumbarMidZ, 0.45) - 0.002,
        ),
        // Lumbar inward medial bow resting against psoas major
        new THREE.Vector3(
          side * spec.lumbarInwardX,
          spec.lumbarMidY,
          spec.lumbarMidZ,
        ),
        // Anterior gentle arch crossing pelvic brim & common iliac bifurcation
        new THREE.Vector3(
          side * spec.pelvicBrimX,
          spec.pelvicBrimY,
          spec.pelvicBrimZ,
        ),
        // Graceful lateral pelvic wall sweep (classic pelvic J-belly)
        new THREE.Vector3(
          side * spec.pelvicLateralX,
          spec.pelvicSweepY,
          spec.pelvicSweepZ,
        ),
        // Sweeping medially & anteriorly around posterior base of bladder
        new THREE.Vector3(
          side * (spec.trigoneOffsetX + 0.011),
          spec.bladderY - spec.bladderRadiusY * 0.16,
          spec.bladderZ - spec.bladderRadiusZ * 0.96,
        ),
        // Oblique intramural insertion into posterior-inferior bladder trigone
        new THREE.Vector3(
          side * spec.trigoneOffsetX * 0.92,
          spec.bladderY - spec.bladderRadiusY * 0.38,
          spec.bladderZ - spec.bladderRadiusZ * 0.64,
        ),
      ],
      false,
      'centripetal',
      0.5,
    );
  };

  const leftUreterCurve = buildUreterCurve(1);
  const rightUreterCurve = buildUreterCurve(-1);
  const ureterCurves: [THREE.CatmullRomCurve3, THREE.CatmullRomCurve3] = [
    leftUreterCurve,
    rightUreterCurve,
  ];

  // Subtle UPJ-to-ureter funnel taper at proximal end smoothly narrowing to a slender organic muscular tube
  const buildSculptedUreterGeo = (curve: THREE.CatmullRomCurve3) => {
    const geo = new THREE.TubeGeometry(
      curve,
      preset.ureterTubularSegs,
      spec.ureterRadius,
      preset.ureterRadialSegs,
      false,
    );
    const pos = geo.attributes.position;
    const ringVerts = preset.ureterRadialSegs + 1;
    const rings = preset.ureterTubularSegs + 1;
    const cPt = new THREE.Vector3();

    for (let rIdx = 0; rIdx < rings; rIdx += 1) {
      const u = rIdx / preset.ureterTubularSegs;
      curve.getPointAt(u, cPt);
      // Slight proximal funnel flare into renal pelvis (u=0..0.12) and subtle physiological narrowing at UVJ (u=0.92..1)
      const upjFlare = 1.0 + 0.42 * (1.0 - smoothstep(0.0, 0.13, u));
      const uvjTaper = 1.0 - 0.16 * smoothstep(0.88, 1.0, u);
      const rScale = upjFlare * uvjTaper;

      for (let k = 0; k < ringVerts; k += 1) {
        const idx = rIdx * ringVerts + k;
        const dx = pos.getX(idx) - cPt.x;
        const dy = pos.getY(idx) - cPt.y;
        const dz = pos.getZ(idx) - cPt.z;
        pos.setXYZ(
          idx,
          cPt.x + dx * rScale,
          cPt.y + dy * rScale,
          cPt.z + dz * rScale,
        );
      }
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    return geo;
  };

  const mergedUreters = mergeNormalizedGeometries([
    buildSculptedUreterGeo(leftUreterCurve),
    buildSculptedUreterGeo(rightUreterCurve),
  ]);
  if (mergedUreters) {
    const ureterMesh = new THREE.Mesh(mergedUreters, ureterMat);
    ureterMesh.name = 'BilateralUretersMesh';
    ureterMesh.userData.anatomyId = 'ureters';
    ureterMesh.userData.isStatic = true;
    ureterMesh.renderOrder = 2;
    uretersGroup.add(ureterMesh);
  }

  // Traveling peristaltic urine-flow pulse nodes descending along both S-curved ureters
  const ureterPulseNodes: UreterPulseNode[] = [];
  const sharedPulseGeo = new THREE.SphereGeometry(
    spec.ureterRadius * 1.46,
    Math.max(8, preset.ureterRadialSegs),
    Math.max(6, preset.ureterRadialSegs - 2),
  );
  sharedPulseGeo.scale(1.0, 1.62, 1.0);

  for (let c = 0; c < 2; c += 1) {
    const curveIndex = c as 0 | 1;
    const stagger = c === 0 ? 0 : 0.5 / preset.ureterPulseCount;
    for (let i = 0; i < preset.ureterPulseCount; i += 1) {
      const pulseMat = new THREE.MeshPhysicalMaterial({
        color: URETER_PULSE_GOLD.clone(),
        emissive: URETER_PULSE_CYAN.clone(),
        emissiveIntensity: 1.05,
        roughness: 0.16,
        metalness: 0.04,
        clearcoat: 0.85,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      pulseMat.userData = { lodBaseOpacity: 0.9, lodSolidDepthWrite: false };

      const pulseMesh = new THREE.Mesh(sharedPulseGeo, pulseMat);
      pulseMesh.name = `UreterPeristalsisPulse_${c}_${i}`;
      pulseMesh.userData.anatomyId = 'ureters';
      pulseMesh.userData.isDynamic = true;
      pulseMesh.renderOrder = 3;
      uretersGroup.add(pulseMesh);

      ureterPulseNodes.push({
        mesh: pulseMesh,
        material: pulseMat,
        curveIndex,
        phaseOffset: (i / preset.ureterPulseCount + stagger) % 1,
      });
    }
  }

  // =========================================================================
  // 2B. PHASE 39: CRYSTALLINE KIDNEY STONE ('kidney_stone') AT RIGHT UPJ
  // =========================================================================
  const stoneJunctionPos = rightUreterCurve.getPointAt(0.06);
  const stoneJunctionTangent = rightUreterCurve.getTangentAt(0.06).normalize();

  const kidneyStonePivot = new THREE.Group();
  kidneyStonePivot.name = 'RightKidneyStoneClusterPivot';
  kidneyStonePivot.position.copy(stoneJunctionPos);
  kidneyStonePivot.userData.anatomyId = 'kidney_stone';
  kidneyStonePivot.userData.isDynamic = true;
  kidneyStonePivot.visible = false;
  kidneyStonePivot.scale.setScalar(0.0001);
  root.add(kidneyStonePivot);

  const stoneCoreMat = new THREE.MeshPhysicalMaterial({
    color: STONE_CHALKY_COLOR.clone(),
    emissive: STONE_AMBER_COLOR.clone(),
    emissiveIntensity: 0.95,
    roughness: 0.36,
    metalness: 0.12,
    clearcoat: 0.65,
    clearcoatRoughness: 0.25,
    flatShading: true,
    transparent: true,
    opacity: 0.96,
    depthWrite: true,
  });
  stoneCoreMat.userData = { lodBaseOpacity: 0.96, lodSolidDepthWrite: true };

  const stoneShardMat = new THREE.MeshStandardMaterial({
    color: STONE_AMBER_COLOR.clone(),
    emissive: STONE_WARNING_ORANGE.clone(),
    emissiveIntensity: 0.85,
    roughness: 0.72,
    metalness: 0.08,
    flatShading: true,
    transparent: true,
    opacity: 0.95,
    depthWrite: true,
  });
  stoneShardMat.userData = { lodBaseOpacity: 0.95, lodSolidDepthWrite: true };

  // Composite faceted crystalline calculus cluster (primary dodecahedron + 4 jagged crystal spurs)
  const stoneBaseRadius = spec.ureterRadius * 2.55;
  const primaryCrystalGeo = new THREE.DodecahedronGeometry(stoneBaseRadius, 0);
  primaryCrystalGeo.scale(1.16, 1.32, 0.96);
  const primaryCrystalMesh = new THREE.Mesh(primaryCrystalGeo, stoneCoreMat);
  primaryCrystalMesh.name = 'KidneyStonePrimaryCrystal';
  primaryCrystalMesh.userData.anatomyId = 'kidney_stone';
  primaryCrystalMesh.userData.isDynamic = true;
  primaryCrystalMesh.renderOrder = 4;
  kidneyStonePivot.add(primaryCrystalMesh);

  const shardSpecs: Array<{
    pos: [number, number, number];
    rot: [number, number, number];
    scale: [number, number, number];
  }> = [
    { pos: [0.0046, 0.0034, 0.0022], rot: [0.5, 0.8, 0.2], scale: [0.68, 0.52, 0.64] },
    { pos: [-0.0048, -0.0028, 0.0028], rot: [1.1, 0.3, 0.7], scale: [0.62, 0.72, 0.55] },
    { pos: [0.0018, -0.0052, -0.0026], rot: [0.4, 1.4, 0.9], scale: [0.58, 0.64, 0.58] },
    { pos: [-0.0024, 0.0054, -0.0022], rot: [0.9, 0.6, 1.2], scale: [0.54, 0.68, 0.5] },
  ];
  const shardGeos: THREE.BufferGeometry[] = [];
  for (let i = 0; i < shardSpecs.length; i += 1) {
    const s = shardSpecs[i];
    const g = new THREE.DodecahedronGeometry(stoneBaseRadius, 0);
    g.scale(s.scale[0], s.scale[1], s.scale[2]);
    g.rotateX(s.rot[0]);
    g.rotateY(s.rot[1]);
    g.rotateZ(s.rot[2]);
    g.translate(s.pos[0], s.pos[1], s.pos[2]);
    shardGeos.push(g);
  }
  const mergedShards = mergeNormalizedGeometries(shardGeos);
  if (mergedShards) {
    const shardsMesh = new THREE.Mesh(mergedShards, stoneShardMat);
    shardsMesh.name = 'KidneyStoneCrystalSpurs';
    shardsMesh.userData.anatomyId = 'kidney_stone';
    shardsMesh.userData.isDynamic = true;
    shardsMesh.renderOrder = 4;
    kidneyStonePivot.add(shardsMesh);
  }

  // Pulsing crimson-orange obstruction warning halo cradling the stone at the UPJ
  const stoneHaloGeo = new THREE.IcosahedronGeometry(stoneBaseRadius * 1.95, 1);
  const stoneHaloMat = new THREE.MeshStandardMaterial({
    color: STONE_WARNING_ORANGE.clone(),
    emissive: STONE_WARNING_CRIMSON.clone(),
    emissiveIntensity: 1.45,
    roughness: 0.25,
    metalness: 0.04,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  stoneHaloMat.userData = { lodBaseOpacity: 0.34, lodSolidDepthWrite: false };

  const stoneHaloMesh = new THREE.Mesh(stoneHaloGeo, stoneHaloMat);
  stoneHaloMesh.name = 'KidneyStoneObstructionHalo';
  stoneHaloMesh.userData.anatomyId = 'kidney_stone';
  stoneHaloMesh.userData.isDynamic = true;
  stoneHaloMesh.renderOrder = 5;
  kidneyStonePivot.add(stoneHaloMesh);

  // Urgent warning torus ring oriented perpendicular to upper right ureter
  const stoneRingGeo = new THREE.TorusGeometry(
    stoneBaseRadius * 1.65,
    spec.ureterRadius * 0.34,
    8,
    24,
  );
  const stoneRingMat = new THREE.MeshStandardMaterial({
    color: STONE_CHALKY_COLOR.clone(),
    emissive: STONE_WARNING_CRIMSON.clone(),
    emissiveIntensity: 1.65,
    roughness: 0.2,
    metalness: 0.08,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  stoneRingMat.userData = { lodBaseOpacity: 0.78, lodSolidDepthWrite: false };

  const stoneRingMesh = new THREE.Mesh(stoneRingGeo, stoneRingMat);
  stoneRingMesh.name = 'KidneyStoneObstructionRing';
  stoneRingMesh.userData.anatomyId = 'kidney_stone';
  stoneRingMesh.userData.isDynamic = true;
  stoneRingMesh.quaternion.setFromUnitVectors(_zAxis, stoneJunctionTangent);
  stoneRingMesh.renderOrder = 5;
  kidneyStonePivot.add(stoneRingMesh);

  // Soothing cyan-emerald therapeutic flush wave traveling down the right ureter during dissolution
  const flushWaveGeo = new THREE.TorusGeometry(
    spec.ureterRadius * 2.4,
    spec.ureterRadius * 0.62,
    8,
    22,
  );
  const flushWaveMat = new THREE.MeshStandardMaterial({
    color: FLUSH_WAVE_CYAN.clone(),
    emissive: FLUSH_WAVE_EMERALD.clone(),
    emissiveIntensity: 1.85,
    roughness: 0.15,
    metalness: 0.05,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  flushWaveMat.userData = { lodBaseOpacity: 0.72, lodSolidDepthWrite: false };

  const flushWaveMesh = new THREE.Mesh(flushWaveGeo, flushWaveMat);
  flushWaveMesh.name = 'RenalHydrationFlushWave';
  flushWaveMesh.userData.anatomyId = 'renal_hydration_therapy';
  flushWaveMesh.userData.isDynamic = true;
  flushWaveMesh.visible = false;
  flushWaveMesh.renderOrder = 6;
  root.add(flushWaveMesh);

  // =========================================================================
  // 3. SCULPTED URINARY BLADDER ('urinary_bladder')
  // =========================================================================
  const bladder = buildUrinaryBladderGroup(preset, spec);
  root.add(bladder.group);

  const refs: UrinaryMacroRefs = {
    elapsed: 0,
    peristalsisClock: 0,
    rightPeristalsisClock: 0,
    visualGfrNorm: 0.74,
    visualHydrationNorm: 0.75,
    visualBladderNorm: 0.28,
    visualStoneNorm: 0,
    prevStoneSeverity: 0,
    flushWaveIntensity: 0,
    flushWaveProgress: 0,
    leftKidneyPivot,
    rightKidneyPivot,
    kidneyCortexMat,
    rightKidneyCortexMat,
    leftCapsuleMat,
    rightCapsuleMat,
    renalPelvisMat,
    rightRenalPelvisMat,
    renalArteryMat,
    renalVeinMat,
    ureterMat,
    ureterCurves,
    ureterPulseNodes,
    kidneyStonePivot,
    stoneCoreMat,
    stoneShardMat,
    stoneHaloMesh,
    stoneHaloMat,
    stoneRingMesh,
    stoneRingMat,
    flushWaveMesh,
    flushWaveMat,
    bladderPivot: bladder.bladderPivot,
    bladderWallMat: bladder.wallMat,
    bladderTrigoneMat: bladder.trigoneMat,
    bladderCoreMesh: bladder.coreMesh,
    bladderCoreMat: bladder.coreMat,
    bladderBaseScaleY: 1.0,
  };

  root.userData.urinaryRefs = refs;
  freezeStaticTransforms(root);

  // Run one initial zero-dt update so pulses & bladder scale initialize in anatomically valid positions
  updateUrinaryMacro(root, 0, 0, null);

  return root;
}

export function updateUrinaryMacro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null,
): void {
  const refs = group.userData.urinaryRefs as UrinaryMacroRefs | undefined;
  if (!refs) return;

  const safeDt = dt > 0 ? Math.min(dt, 0.1) : 0;
  refs.elapsed += safeDt;

  const isArrest =
    physiologyEngine.ecgRhythm === 'arrest' ||
    physiologyEngine.status === 'arrest' ||
    physiologyEngine.bpm <= 0;

  const rawHydration = physiologyEngine.hydrationLevel;
  const rawGfr = physiologyEngine.renalFiltrationRate;
  const rawBladder = physiologyEngine.bladderFill;
  const rawStoneSeverity = physiologyEngine.kidneyStoneSeverity;

  const targetGfrNorm = clamp01((rawGfr - 25) / (120 - 25));
  const targetHydrationNorm = clamp01((rawHydration - 20) / (100 - 20));
  const targetBladderNorm = clamp01(rawBladder / 100);
  const targetStoneNorm =
    rawStoneSeverity <= 5 ? 0 : clamp01(rawStoneSeverity / 85);

  // Detect stone dissolution / therapeutic hydration flush wave
  const isDissolvingStone =
    rawStoneSeverity < refs.prevStoneSeverity - 0.08 && rawHydration > 60;
  if (isDissolvingStone) {
    refs.flushWaveIntensity = Math.min(
      1,
      refs.flushWaveIntensity + safeDt * 4.5 + 0.25,
    );
  }
  refs.prevStoneSeverity = rawStoneSeverity;

  if (safeDt > 0) {
    refs.visualGfrNorm = THREE.MathUtils.damp(
      refs.visualGfrNorm,
      targetGfrNorm,
      5.5,
      safeDt,
    );
    refs.visualHydrationNorm = THREE.MathUtils.damp(
      refs.visualHydrationNorm,
      targetHydrationNorm,
      5.5,
      safeDt,
    );
    refs.visualBladderNorm = THREE.MathUtils.damp(
      refs.visualBladderNorm,
      targetBladderNorm,
      6.5,
      safeDt,
    );
    refs.visualStoneNorm = THREE.MathUtils.damp(
      refs.visualStoneNorm,
      targetStoneNorm,
      6.0,
      safeDt,
    );
    if (!isDissolvingStone && refs.flushWaveIntensity > 0) {
      refs.flushWaveIntensity = Math.max(
        0,
        refs.flushWaveIntensity - safeDt * 0.55,
      );
    }
    if (refs.flushWaveIntensity > 0.02) {
      refs.flushWaveProgress = (refs.flushWaveProgress + safeDt * 0.85) % 1;
    } else {
      refs.flushWaveProgress = 0;
    }
  } else {
    refs.visualGfrNorm = targetGfrNorm;
    refs.visualHydrationNorm = targetHydrationNorm;
    refs.visualBladderNorm = targetBladderNorm;
    refs.visualStoneNorm = targetStoneNorm;
  }

  const gfrNorm = refs.visualGfrNorm;
  const hydrationNorm = refs.visualHydrationNorm;
  const bladderNorm = refs.visualBladderNorm;
  const stoneNorm = refs.visualStoneNorm;
  const flushIntensity = refs.flushWaveIntensity;

  // Dehydration strain ramps smoothly below hydrationLevel 55 (peaks strongly below 50)
  const dehydrationStrain = clamp01((55 - rawHydration) / 25);
  // Well-hydrated sheen kicks in smoothly above 72%
  const wellHydratedFactor = clamp01((rawHydration - 72) / 23);

  const colorBlend = safeDt > 0 ? 1 - Math.exp(-8.5 * safeDt) : 1;
  const wholeSystemSelected = selectedAnatomyId === 'urinary';
  const kidneysSelected = selectedAnatomyId === 'kidneys';
  const uretersSelected = selectedAnatomyId === 'ureters';
  const bladderSelected = selectedAnatomyId === 'urinary_bladder';
  const stoneSelected = selectedAnatomyId === 'kidney_stone';
  const therapySelected = selectedAnatomyId === 'renal_hydration_therapy';

  // =========================================================================
  // 1. KIDNEY FILTRATION PULSE, FIBROUS CAPSULE SHEEN & RIGHT-KIDNEY STONE STRAIN
  // =========================================================================
  const filtrationShimmer =
    0.5 + 0.5 * Math.sin(refs.elapsed * (2.6 + gfrNorm * 2.4));
  const stoneWarningPulse = 0.5 + 0.5 * Math.sin(refs.elapsed * 5.8);
  const kidneyScalePulse = isArrest
    ? 0.992
    : 1.0 +
      pulse * (0.012 + gfrNorm * 0.014) +
      filtrationShimmer * 0.008 * gfrNorm;

  // Affected right kidney swells subtly under back-pressure hydronephrosis when obstructed by stone
  const rightKidneyScale =
    kidneyScalePulse * (1 + stoneNorm * (0.042 + 0.016 * stoneWarningPulse));

  refs.leftKidneyPivot.scale.setScalar(kidneyScalePulse);
  refs.rightKidneyPivot.scale.setScalar(rightKidneyScale);

  // Left kidney cortex color & emissive glow (systemic baseline)
  SCRATCH_COLOR.copy(KIDNEY_BASE_COLOR);
  _emissiveScratch.copy(KIDNEY_EMISSIVE_COLOR);

  if (dehydrationStrain > 0.01) {
    SCRATCH_COLOR.lerp(KIDNEY_DEHYDRATED_BASE, dehydrationStrain * 0.72);
    _emissiveScratch.lerp(KIDNEY_DEHYDRATED_EMISSIVE, dehydrationStrain * 0.82);
  } else if (wellHydratedFactor > 0.01 || flushIntensity > 0.05) {
    const hydrateShimmer = Math.max(
      wellHydratedFactor * (0.28 + 0.24 * filtrationShimmer),
      flushIntensity * 0.65,
    );
    _emissiveScratch.lerp(KIDNEY_HYDRATED_GLOW, hydrateShimmer);
  }

  let kidneyEmissiveTarget = isArrest
    ? 0.18
    : 0.34 +
      gfrNorm * 0.42 +
      pulse * 0.14 * gfrNorm +
      wellHydratedFactor * 0.22 * filtrationShimmer +
      flushIntensity * 0.35 -
      dehydrationStrain * 0.18;

  if (kidneysSelected || therapySelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, therapySelected ? 0.26 : 0.36);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, therapySelected ? 0.68 : 0.78);
    kidneyEmissiveTarget = Math.max(
      kidneyEmissiveTarget + 0.46,
      1.15 + pulse * 0.24,
    );
  } else if (wholeSystemSelected) {
    _emissiveScratch.lerp(SELECTION_CYAN_COLOR, 0.38);
    kidneyEmissiveTarget += 0.28;
  }

  refs.kidneyCortexMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.kidneyCortexMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.kidneyCortexMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.kidneyCortexMat.emissiveIntensity,
          kidneyEmissiveTarget,
          9.5,
          safeDt,
        )
      : kidneyEmissiveTarget;

  // Sync fibrous capsule rim-sheen subtly with hydration & selection
  _capsuleScratch.copy(KIDNEY_CAPSULE_EMISSIVE);
  if (dehydrationStrain > 0.01) {
    _capsuleScratch.lerp(KIDNEY_DEHYDRATED_EMISSIVE, dehydrationStrain * 0.65);
  } else if (wellHydratedFactor > 0.05 || flushIntensity > 0.05) {
    _capsuleScratch.lerp(
      KIDNEY_HYDRATED_GLOW,
      Math.max(wellHydratedFactor * 0.55, flushIntensity * 0.75),
    );
  }
  if (kidneysSelected || wholeSystemSelected || therapySelected) {
    _capsuleScratch.lerp(SELECTION_CYAN_COLOR, kidneysSelected ? 0.85 : 0.5);
  }
  refs.leftCapsuleMat.emissive.lerp(_capsuleScratch, colorBlend);
  const leftCapsuleIntensity = isArrest
    ? 0.14
    : (kidneysSelected ? 0.92 : 0.36) +
      gfrNorm * 0.24 +
      wellHydratedFactor * 0.26 * filtrationShimmer;
  refs.leftCapsuleMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.leftCapsuleMat.emissiveIntensity,
          leftCapsuleIntensity,
          9.0,
          safeDt,
        )
      : leftCapsuleIntensity;

  // Affected Right Kidney cortex & capsule: tint strained dark-crimson under ureteral stone obstruction
  _stoneGlowScratch.copy(SCRATCH_COLOR);
  _flushColorScratch.copy(_emissiveScratch);
  let rightKidneyEmissiveTarget = kidneyEmissiveTarget;

  if (stoneNorm > 0.02) {
    _stoneGlowScratch.lerp(KIDNEY_STONE_STRAINED_BASE, stoneNorm * 0.88);
    _flushColorScratch.lerp(
      KIDNEY_STONE_STRAINED_EMISSIVE,
      stoneNorm * (0.72 + 0.24 * stoneWarningPulse),
    );
    rightKidneyEmissiveTarget = Math.max(
      rightKidneyEmissiveTarget,
      0.56 + stoneNorm * (0.62 + 0.28 * stoneWarningPulse),
    );
    _capsuleScratch.lerp(STONE_WARNING_CRIMSON, stoneNorm * 0.82);
  } else if (flushIntensity > 0.05) {
    _flushColorScratch.lerp(FLUSH_WAVE_EMERALD, flushIntensity * 0.65);
    rightKidneyEmissiveTarget += flushIntensity * 0.38;
    _capsuleScratch.lerp(FLUSH_WAVE_CYAN, flushIntensity * 0.75);
  }

  refs.rightKidneyCortexMat.color.lerp(_stoneGlowScratch, colorBlend);
  refs.rightKidneyCortexMat.emissive.lerp(_flushColorScratch, colorBlend);
  refs.rightKidneyCortexMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.rightKidneyCortexMat.emissiveIntensity,
          rightKidneyEmissiveTarget,
          9.5,
          safeDt,
        )
      : rightKidneyEmissiveTarget;

  refs.rightCapsuleMat.emissive.lerp(_capsuleScratch, colorBlend);
  const rightCapsuleIntensity =
    leftCapsuleIntensity +
    stoneNorm * (0.42 + 0.25 * stoneWarningPulse) +
    flushIntensity * 0.35;
  refs.rightCapsuleMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.rightCapsuleMat.emissiveIntensity,
          rightCapsuleIntensity,
          9.0,
          safeDt,
        )
      : rightCapsuleIntensity;

  // Translucent renal pelvis & calyceal core
  SCRATCH_COLOR.copy(PELVIS_CORE_BASE_COLOR);
  _accentScratch.copy(PELVIS_CORE_EMISSIVE_COLOR);

  if (dehydrationStrain > 0.01) {
    SCRATCH_COLOR.lerp(PELVIS_STRAINED_AMBER, dehydrationStrain * 0.78);
    _accentScratch.lerp(KIDNEY_DEHYDRATED_EMISSIVE, dehydrationStrain * 0.85);
  } else {
    const cyanMix =
      (0.18 + wellHydratedFactor * 0.62) * (0.45 + 0.55 * filtrationShimmer);
    SCRATCH_COLOR.lerp(PELVIS_HYDRATED_SHIMMER, cyanMix);
    _accentScratch.lerp(KIDNEY_HYDRATED_GLOW, cyanMix);
  }

  let pelvisIntensity = isArrest
    ? 0.22
    : 0.42 +
      gfrNorm * 0.68 +
      filtrationShimmer * 0.32 * gfrNorm +
      wellHydratedFactor * 0.28 -
      dehydrationStrain * 0.24;

  if (kidneysSelected || wholeSystemSelected || therapySelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, kidneysSelected ? 0.42 : 0.24);
    _accentScratch.lerp(SELECTION_GLOW_COLOR, kidneysSelected ? 0.78 : 0.5);
    pelvisIntensity = Math.max(
      pelvisIntensity + 0.35,
      kidneysSelected ? 1.32 : 1.08,
    );
  }

  refs.renalPelvisMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.renalPelvisMat.emissive.lerp(_accentScratch, colorBlend);
  refs.renalPelvisMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.renalPelvisMat.emissiveIntensity,
          pelvisIntensity,
          9.5,
          safeDt,
        )
      : pelvisIntensity;

  // Right renal pelvis glows tense crimson-amber behind obstructing stone, then flushes cyan-emerald
  _stoneGlowScratch.copy(SCRATCH_COLOR);
  _flushColorScratch.copy(_accentScratch);
  let rightPelvisIntensity = pelvisIntensity;
  if (stoneNorm > 0.02) {
    _stoneGlowScratch.lerp(STONE_WARNING_ORANGE, stoneNorm * 0.78);
    _flushColorScratch.lerp(
      STONE_WARNING_CRIMSON,
      stoneNorm * (0.68 + 0.26 * stoneWarningPulse),
    );
    rightPelvisIntensity = Math.max(
      rightPelvisIntensity,
      0.78 + stoneNorm * (0.72 + 0.35 * stoneWarningPulse),
    );
  } else if (flushIntensity > 0.05) {
    _stoneGlowScratch.lerp(FLUSH_WAVE_CYAN, flushIntensity * 0.75);
    _flushColorScratch.lerp(FLUSH_WAVE_EMERALD, flushIntensity * 0.8);
    rightPelvisIntensity += flushIntensity * 0.55;
  }
  refs.rightRenalPelvisMat.color.lerp(_stoneGlowScratch, colorBlend);
  refs.rightRenalPelvisMat.emissive.lerp(_flushColorScratch, colorBlend);
  refs.rightRenalPelvisMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.rightRenalPelvisMat.emissiveIntensity,
          rightPelvisIntensity,
          9.5,
          safeDt,
        )
      : rightPelvisIntensity;

  // Sync curved branching renal arteries & veins with perfusion pulse & selection
  const vesselArteryTarget = isArrest
    ? 0.16
    : kidneysSelected
      ? 1.08 + pulse * 0.24
      : 0.48 + gfrNorm * 0.34 + pulse * 0.2;
  const vesselVeinTarget = isArrest
    ? 0.15
    : kidneysSelected
      ? 0.98
      : 0.4 + gfrNorm * 0.28;
  refs.renalArteryMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.renalArteryMat.emissiveIntensity,
          vesselArteryTarget,
          9.0,
          safeDt,
        )
      : vesselArteryTarget;
  refs.renalVeinMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.renalVeinMat.emissiveIntensity,
          vesselVeinTarget,
          9.0,
          safeDt,
        )
      : vesselVeinTarget;

  // =========================================================================
  // 2. URETER PERISTALSIS: TRAVELING URINE-FLOW PULSES ALONG S-CURVED URETERS
  // =========================================================================
  if (!isArrest) {
    const peristalsisSpeed = 0.2 + gfrNorm * 0.56 + wellHydratedFactor * 0.18;
    const rightObstructionDrag = 1 - stoneNorm * 0.78;
    const rightFlushBoost = 1 + flushIntensity * 0.85;
    refs.peristalsisClock += peristalsisSpeed * safeDt;
    refs.rightPeristalsisClock +=
      peristalsisSpeed *
      Math.max(0.16, rightObstructionDrag) *
      rightFlushBoost *
      safeDt;
  }

  SCRATCH_COLOR.copy(URETER_BASE_COLOR);
  _emissiveScratch.copy(URETER_EMISSIVE_COLOR);
  if (dehydrationStrain > 0.01) {
    SCRATCH_COLOR.lerp(PELVIS_STRAINED_AMBER, dehydrationStrain * 0.55);
    _emissiveScratch.lerp(KIDNEY_DEHYDRATED_EMISSIVE, dehydrationStrain * 0.65);
  } else if (wellHydratedFactor > 0.05 || flushIntensity > 0.05) {
    _emissiveScratch.lerp(
      URETER_PULSE_CYAN,
      Math.max(wellHydratedFactor * 0.32, flushIntensity * 0.68),
    );
  }

  let ureterIntensity = isArrest
    ? 0.2
    : 0.44 + gfrNorm * 0.36 + flushIntensity * 0.35 - dehydrationStrain * 0.16;

  if (uretersSelected || therapySelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, therapySelected ? 0.24 : 0.38);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, therapySelected ? 0.65 : 0.8);
    ureterIntensity = Math.max(ureterIntensity + 0.5, 1.2 + pulse * 0.24);
  } else if (wholeSystemSelected) {
    _emissiveScratch.lerp(SELECTION_CYAN_COLOR, 0.36);
    ureterIntensity += 0.28;
  }

  refs.ureterMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.ureterMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.ureterMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.ureterMat.emissiveIntensity,
          ureterIntensity,
          9.5,
          safeDt,
        )
      : ureterIntensity;

  // Compute traveling bolus glow color
  _pulseColorScratch.copy(URETER_PULSE_GOLD);
  if (dehydrationStrain > 0.01) {
    _pulseColorScratch.lerp(URETER_PULSE_DEHYDRATED, dehydrationStrain * 0.85);
  } else {
    _pulseColorScratch.lerp(
      URETER_PULSE_CYAN,
      0.28 + hydrationNorm * 0.45 + wellHydratedFactor * 0.2,
    );
  }
  if (uretersSelected) {
    _pulseColorScratch.lerp(SELECTION_CYAN_COLOR, 0.6);
  }

  _rightPulseColorScratch.copy(_pulseColorScratch);
  if (stoneNorm > 0.05) {
    _rightPulseColorScratch.lerp(PELVIS_STRAINED_AMBER, stoneNorm * 0.72);
  } else if (flushIntensity > 0.05) {
    _rightPulseColorScratch
      .copy(FLUSH_WAVE_CYAN)
      .lerp(FLUSH_WAVE_EMERALD, 0.38);
  }

  const pulseNodes = refs.ureterPulseNodes;
  for (let i = 0; i < pulseNodes.length; i += 1) {
    const node = pulseNodes[i];
    const isRight = node.curveIndex === 1;
    const activeClock = isRight
      ? refs.rightPeristalsisClock
      : refs.peristalsisClock;
    const u = ((activeClock + node.phaseOffset) % 1 + 1) % 1;
    const curve = refs.ureterCurves[node.curveIndex];

    // Zero-GC point & tangent sampling so elongated bolus aligns organically with the S-curve
    curve.getPointAt(u, SCRATCH_VEC3);
    curve.getTangentAt(u, _tangentScratch).normalize();
    node.mesh.position.copy(SCRATCH_VEC3);
    node.mesh.quaternion.setFromUnitVectors(_upAxis, _tangentScratch);

    const edgeEnvelope = Math.sin(u * Math.PI);
    const obstructionShrink =
      isRight && stoneNorm > 0.05 && u > 0.06 ? 1 - stoneNorm * 0.52 : 1;
    const flushExpand =
      isRight && flushIntensity > 0.05 ? 1 + flushIntensity * 0.35 : 1;
    const bolusScale =
      (0.55 + gfrNorm * 0.58) *
      (0.38 + 0.72 * edgeEnvelope) *
      obstructionShrink *
      flushExpand;
    node.mesh.scale.setScalar(bolusScale);
    node.mesh.visible = !isArrest;

    const targetPulseColor = isRight
      ? _rightPulseColorScratch
      : _pulseColorScratch;
    node.material.color.copy(targetPulseColor);
    node.material.emissive.copy(targetPulseColor);
    const obstructionDim =
      isRight && stoneNorm > 0.05 && u > 0.06 ? 1 - stoneNorm * 0.58 : 1;
    node.material.emissiveIntensity =
      ((0.45 + gfrNorm * 0.95 - dehydrationStrain * 0.32) *
        (0.45 + 0.75 * edgeEnvelope) +
        (isRight ? flushIntensity * 0.95 : 0)) *
        obstructionDim +
      (uretersSelected ? 0.55 : 0);
  }

  // =========================================================================
  // 2B. PHASE 39: CRYSTALLINE KIDNEY STONE & DISSOLUTION FLUSH WAVE
  // =========================================================================
  const showStone = rawStoneSeverity > 5 || stoneNorm > 0.02;
  refs.kidneyStonePivot.visible = showStone;

  if (showStone) {
    const stoneScale = Math.max(
      0.001,
      stoneNorm *
        (1.04 + 0.09 * stoneWarningPulse) *
        (stoneSelected ? 1.14 : 1.0),
    );
    refs.kidneyStonePivot.scale.setScalar(stoneScale);
    refs.kidneyStonePivot.rotation.set(
      Math.sin(refs.elapsed * 1.4) * 0.14,
      refs.elapsed * 0.45,
      Math.cos(refs.elapsed * 1.2) * 0.1,
    );

    _stoneGlowScratch
      .copy(STONE_AMBER_COLOR)
      .lerp(STONE_WARNING_CRIMSON, 0.32 + 0.55 * stoneWarningPulse);
    if (flushIntensity > 0.08) {
      _stoneGlowScratch.lerp(FLUSH_WAVE_CYAN, flushIntensity * 0.75);
    }
    if (stoneSelected) {
      _stoneGlowScratch.lerp(SELECTION_CYAN_COLOR, 0.42);
    }

    refs.stoneCoreMat.color
      .copy(STONE_CHALKY_COLOR)
      .lerp(FLUSH_WAVE_CYAN, flushIntensity * 0.45);
    refs.stoneCoreMat.emissive.copy(_stoneGlowScratch);
    refs.stoneCoreMat.emissiveIntensity =
      0.65 +
      stoneNorm * (0.85 + 0.48 * stoneWarningPulse) +
      (stoneSelected ? 0.48 : 0);

    refs.stoneShardMat.emissive
      .copy(STONE_WARNING_ORANGE)
      .lerp(STONE_WARNING_CRIMSON, stoneWarningPulse * 0.75)
      .lerp(FLUSH_WAVE_EMERALD, flushIntensity * 0.75);
    refs.stoneShardMat.emissiveIntensity =
      0.7 +
      stoneNorm * (0.9 + 0.52 * stoneWarningPulse) +
      (stoneSelected ? 0.45 : 0);

    const haloScale = 0.92 + 0.24 * stoneWarningPulse + stoneNorm * 0.16;
    refs.stoneHaloMesh.scale.setScalar(haloScale);
    refs.stoneHaloMat.color
      .copy(STONE_WARNING_ORANGE)
      .lerp(FLUSH_WAVE_CYAN, flushIntensity * 0.85);
    refs.stoneHaloMat.emissive
      .copy(STONE_WARNING_CRIMSON)
      .lerp(FLUSH_WAVE_EMERALD, flushIntensity * 0.85);
    refs.stoneHaloMat.emissiveIntensity =
      1.1 + stoneNorm * (1.2 + 0.85 * stoneWarningPulse);
    refs.stoneHaloMat.opacity = clamp01(
      (0.16 + 0.28 * stoneWarningPulse) * stoneNorm +
        (stoneSelected ? 0.14 : 0),
    );

    const ringScale = 0.95 + 0.18 * (1 - stoneWarningPulse);
    refs.stoneRingMesh.scale.setScalar(ringScale);
    refs.stoneRingMat.emissive
      .copy(STONE_WARNING_CRIMSON)
      .lerp(STONE_WARNING_ORANGE, stoneWarningPulse * 0.5)
      .lerp(FLUSH_WAVE_CYAN, flushIntensity * 0.85);
    refs.stoneRingMat.emissiveIntensity =
      1.25 + stoneNorm * (1.1 + 0.75 * stoneWarningPulse);
    refs.stoneRingMat.opacity = clamp01(
      (0.45 + 0.42 * stoneWarningPulse) * stoneNorm,
    );
  } else {
    refs.kidneyStonePivot.scale.setScalar(0);
  }

  // Soothing cyan-emerald flush wave sliding down right ureter during stone dissolution
  const showFlushWave = flushIntensity > 0.03;
  refs.flushWaveMesh.visible = showFlushWave;
  if (showFlushWave) {
    const uFlush = 0.04 + refs.flushWaveProgress * 0.9;
    refs.ureterCurves[1].getPointAt(uFlush, SCRATCH_VEC3);
    refs.ureterCurves[1].getTangentAt(uFlush, _tangentScratch).normalize();
    refs.flushWaveMesh.position.copy(SCRATCH_VEC3);
    refs.flushWaveMesh.quaternion.setFromUnitVectors(_zAxis, _tangentScratch);

    const waveEnv = Math.sin(refs.flushWaveProgress * Math.PI);
    const waveScale = 0.75 + waveEnv * 0.95;
    refs.flushWaveMesh.scale.setScalar(waveScale);
    refs.flushWaveMat.color
      .copy(FLUSH_WAVE_CYAN)
      .lerp(FLUSH_WAVE_EMERALD, refs.flushWaveProgress * 0.65);
    refs.flushWaveMat.emissive
      .copy(FLUSH_WAVE_EMERALD)
      .lerp(FLUSH_WAVE_CYAN, 1 - refs.flushWaveProgress * 0.5);
    refs.flushWaveMat.emissiveIntensity = 1.4 + flushIntensity * 1.1;
    refs.flushWaveMat.opacity = clamp01(flushIntensity * waveEnv * 0.82);
  }

  // =========================================================================
  // 3. URINARY BLADDER EXPANSION (0.82 -> 1.18) & FULLNESS GLOW SHIFT
  // =========================================================================
  const targetBladderScale = THREE.MathUtils.lerp(0.82, 1.18, bladderNorm);
  const bladderPulseRipple =
    bladderNorm > 0.75 && !isArrest
      ? Math.sin(refs.elapsed * 4.2) *
        0.016 *
        clamp01((bladderNorm - 0.75) / 0.25)
      : 0;
  const finalScale = targetBladderScale + bladderPulseRipple;

  refs.bladderPivot.scale.set(
    finalScale,
    finalScale * refs.bladderBaseScaleY,
    finalScale,
  );

  // Inner fluid volume expands visually inside the pear-shaped muscular sac
  const innerCoreScale = THREE.MathUtils.lerp(0.52, 0.96, bladderNorm);
  refs.bladderCoreMesh.scale.setScalar(innerCoreScale);

  const fullnessUrgency = clamp01((rawBladder - 65) / 25);
  const fullHighlightFactor = clamp01((rawBladder - 75) / 20);

  SCRATCH_COLOR.copy(BLADDER_WALL_BASE_COLOR);
  _emissiveScratch.copy(BLADDER_WALL_EMISSIVE_COLOR);
  if (fullnessUrgency > 0.01) {
    SCRATCH_COLOR.lerp(BLADDER_FULL_WALL_ORANGE, fullnessUrgency * 0.62);
    _emissiveScratch.lerp(BLADDER_INNER_FULL_ORANGE, fullnessUrgency * 0.78);
  }

  let bladderWallIntensity = isArrest
    ? 0.2
    : 0.42 + bladderNorm * 0.28 + fullHighlightFactor * 0.36;

  if (bladderSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.38);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.78);
    bladderWallIntensity = Math.max(
      bladderWallIntensity + 0.48,
      1.18 + pulse * 0.22,
    );
  } else if (wholeSystemSelected) {
    _emissiveScratch.lerp(SELECTION_CYAN_COLOR, 0.36);
    bladderWallIntensity += 0.26;
  }

  refs.bladderWallMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.bladderWallMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.bladderWallMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.bladderWallMat.emissiveIntensity,
          bladderWallIntensity,
          9.5,
          safeDt,
        )
      : bladderWallIntensity;

  refs.bladderTrigoneMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.bladderTrigoneMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.bladderTrigoneMat.emissiveIntensity,
          bladderWallIntensity * 1.15,
          9.5,
          safeDt,
        )
      : bladderWallIntensity * 1.15;

  // Inner urine core glow
  SCRATCH_COLOR.copy(BLADDER_INNER_PALE_GOLD);
  _accentScratch.copy(BLADDER_WALL_EMISSIVE_COLOR);
  if (fullnessUrgency > 0.01) {
    SCRATCH_COLOR.lerp(BLADDER_INNER_FULL_ORANGE, fullnessUrgency * 0.82);
    _accentScratch.lerp(BLADDER_FULL_WALL_ORANGE, fullnessUrgency * 0.88);
  } else if (dehydrationStrain > 0.01) {
    SCRATCH_COLOR.lerp(URETER_PULSE_DEHYDRATED, dehydrationStrain * 0.58);
    _accentScratch.lerp(PELVIS_STRAINED_AMBER, dehydrationStrain * 0.62);
  }

  let coreIntensity = isArrest
    ? 0.24
    : 0.48 +
      bladderNorm * 0.44 +
      fullHighlightFactor * (0.58 + 0.24 * Math.sin(refs.elapsed * 4.2));

  if (bladderSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.32);
    _accentScratch.lerp(SELECTION_GLOW_COLOR, 0.68);
    coreIntensity = Math.max(coreIntensity + 0.36, 1.32);
  }

  refs.bladderCoreMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.bladderCoreMat.emissive.lerp(_accentScratch, colorBlend);
  refs.bladderCoreMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.bladderCoreMat.emissiveIntensity,
          coreIntensity,
          9.5,
          safeDt,
        )
      : coreIntensity;
}
