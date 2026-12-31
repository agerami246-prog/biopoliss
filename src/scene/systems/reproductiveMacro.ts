import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';
import {
  SCRATCH_COLOR,
  SCRATCH_VEC3,
  freezeStaticTransforms,
} from '../memoryUtils';

interface ReproductiveQualityPreset {
  prostateLatheSegs: number;
  vesicleTubularSegs: number;
  vesicleRadialSegs: number;
  testisWidthSegs: number;
  testisHeightSegs: number;
  epididymisTubularSegs: number;
  epididymisRadialSegs: number;
  vasTubularSegs: number;
  vasRadialSegs: number;
  vesselTubularSegs: number;
  vesselRadialSegs: number;
  hpgMoteCount: number;
  // Phase 49 — Female Reproductive Macro detail scaling
  uterusLatheSegs: number;
  tubeTubularSegs: number;
  tubeRadialSegs: number;
  fimbriaCount: number;
  ovaryWidthSegs: number;
  ovaryHeightSegs: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, ReproductiveQualityPreset> = {
  low: {
    prostateLatheSegs: 16,
    vesicleTubularSegs: 14,
    vesicleRadialSegs: 7,
    testisWidthSegs: 16,
    testisHeightSegs: 12,
    epididymisTubularSegs: 18,
    epididymisRadialSegs: 7,
    vasTubularSegs: 32,
    vasRadialSegs: 6,
    vesselTubularSegs: 24,
    vesselRadialSegs: 5,
    hpgMoteCount: 36,
    uterusLatheSegs: 16,
    tubeTubularSegs: 28,
    tubeRadialSegs: 6,
    fimbriaCount: 5,
    ovaryWidthSegs: 14,
    ovaryHeightSegs: 10,
  },
  medium: {
    prostateLatheSegs: 24,
    vesicleTubularSegs: 22,
    vesicleRadialSegs: 9,
    testisWidthSegs: 24,
    testisHeightSegs: 18,
    epididymisTubularSegs: 26,
    epididymisRadialSegs: 9,
    vasTubularSegs: 48,
    vasRadialSegs: 8,
    vesselTubularSegs: 36,
    vesselRadialSegs: 6,
    hpgMoteCount: 56,
    uterusLatheSegs: 24,
    tubeTubularSegs: 42,
    tubeRadialSegs: 8,
    fimbriaCount: 7,
    ovaryWidthSegs: 20,
    ovaryHeightSegs: 16,
  },
  high: {
    prostateLatheSegs: 32,
    vesicleTubularSegs: 30,
    vesicleRadialSegs: 12,
    testisWidthSegs: 32,
    testisHeightSegs: 24,
    epididymisTubularSegs: 36,
    epididymisRadialSegs: 11,
    vasTubularSegs: 64,
    vasRadialSegs: 10,
    vesselTubularSegs: 48,
    vesselRadialSegs: 8,
    hpgMoteCount: 80,
    uterusLatheSegs: 32,
    tubeTubularSegs: 56,
    tubeRadialSegs: 10,
    fimbriaCount: 9,
    ovaryWidthSegs: 28,
    ovaryHeightSegs: 22,
  },
};

/**
 * Exact spatial alignment with `urinaryMacro` (bladder at y=0.834, z=0.025,
 * bladder neck ~0.813), `skeletalAppendicular` (male pubic symphysis at y=0.826,
 * z=0.056; ischial tuberosities at x=±0.058, y=0.778; sacrum bottom y=0.854, z=-0.048),
 * and `endocrineMacro` (male pituitary at y=1.662, z=0.0255).
 * Guarantees zero clipping with pelvic bones or bladder.
 */
const MALE_REPRO_SPEC = {
  // Walnut-shaped prostate gland directly beneath bladder neck
  prostateY: 0.799,
  prostateZ: 0.024,
  prostateRadiusX: 0.0142,
  prostateHalfH: 0.0112,
  prostateRadiusZ: 0.0114,

  // Paired lobulated seminal vesicles flanking posterior-inferior bladder base
  vesicleOriginX: 0.0052,
  vesicleOriginY: 0.8075,
  vesicleOriginZ: 0.0125,
  vesicleTipX: 0.0215,
  vesicleTipY: 0.8245,
  vesicleTipZ: 0.0008,

  // Paired ovoid testes suspended respectfully in inferior male pelvic floor
  testisX: 0.0135,
  leftTestisY: 0.742, // Anatomical left (+X) sits slightly lower than right
  rightTestisY: 0.746,
  testisZ: 0.034,
  testisRx: 0.0092,
  testisRy: 0.0148,
  testisRz: 0.0108,

  // Ducts & delicate gonadal vessels
  vasRadius: 0.00175,
  arteryRadius: 0.0012,
  veinRadius: 0.00135,

  // Pituitary origin & central vascular corridor for live HPG axis signaling
  pituitaryY: 1.662,
  pituitaryZ: 0.0255,
  aortaX: 0.006,
  ivcX: -0.012,
  lumbarZ: -0.011,
} as const;

const BODY_GROUND_OFFSET_Y = 0.018;

// Bioluminescent Medical Hologram Palette — System 11: Male Reproductive Macro
const PROSTATE_BASE_COLOR = new THREE.Color('#0ea5e9');
const PROSTATE_EMISSIVE_COLOR = new THREE.Color('#38bdf8');
const PROSTATE_CORE_COLOR = new THREE.Color('#7dd3fc');
const VESICLE_BASE_COLOR = new THREE.Color('#6366f1');
const VESICLE_EMISSIVE_COLOR = new THREE.Color('#818cf8');

const TESTIS_BASE_COLOR = new THREE.Color('#38bdf8');
const TESTIS_EMISSIVE_COLOR = new THREE.Color('#818cf8');
const TESTIS_CORE_COLOR = new THREE.Color('#bae6fd');
const EPIDIDYMIS_BASE_COLOR = new THREE.Color('#818cf8');
const EPIDIDYMIS_EMISSIVE_COLOR = new THREE.Color('#6366f1');

const VAS_BASE_COLOR = new THREE.Color('#7dd3fc');
const VAS_EMISSIVE_COLOR = new THREE.Color('#38bdf8');
const GONADAL_ARTERY_COLOR = new THREE.Color('#f43f5e');
const GONADAL_ARTERY_EMISSIVE = new THREE.Color('#e11d48');
const GONADAL_VEIN_COLOR = new THREE.Color('#38bdf8');
const GONADAL_VEIN_EMISSIVE = new THREE.Color('#2563eb');

const HPG_LH_FSH_INDIGO = new THREE.Color('#6366f1');
const HPG_LH_FSH_CYAN = new THREE.Color('#38bdf8');
const HPG_TESTOSTERONE_FEEDBACK_CYAN = new THREE.Color('#7dd3fc');
const HPG_TESTOSTERONE_FEEDBACK_GOLD = new THREE.Color('#a5f3fc');
const HPG_DEFICIT_SLATE = new THREE.Color('#475569');
const HPG_ARREST_SLATE = new THREE.Color('#334155');

const SELECTION_CYAN_COLOR = new THREE.Color('#22d3ee');
const SELECTION_EMERALD_COLOR = new THREE.Color('#10b981');
const SELECTION_GLOW_COLOR = new THREE.Color()
  .copy(SELECTION_CYAN_COLOR)
  .lerp(SELECTION_EMERALD_COLOR, 0.34);
const SELECTION_TINT_COLOR = new THREE.Color('#ecfeff');

/**
 * Phase 49 — Exact spatial alignment for Female Pelvic Reproductive Macro:
 * - Female urinary bladder (`urinaryMacro`): center y=0.827, z=0.031, rx=0.0235, ry=0.019, rz=0.018
 *   (posterior face z=0.013, superior dome y=0.846).
 * - Female pelvic bones (`skeletalAppendicular`): pubic symphysis y=0.822, z=0.062;
 *   sacrum y=0.848..0.925, z=-0.034; pelvic inlet half-width = 0.088.
 * - Female pituitary (`endocrineMacro`): y=1.606, z=0.0235.
 * Guarantees zero clipping against pelvic bones, sacrum, or urinary bladder.
 */
const FEMALE_REPRO_SPEC = {
  // Inverted pear-shaped uterus nestled slightly posterior & superior to female urinary bladder
  uterusY: 0.858,
  uterusZ: -0.0055,
  uterusTiltX: 0.28, // Gentle anatomical anteversion toward superior-posterior bladder dome
  uterusHalfH: 0.0285,
  uterusRadiusX: 0.0195,
  uterusRadiusZ: 0.0114,
  hornLocalX: 0.0158,
  hornLocalY: 0.0175,

  // Paired almond-shaped ovaries suspended in lateral ovarian fossae beneath fallopian arches
  ovaryX: 0.0445,
  ovaryY: 0.855,
  ovaryZ: -0.0095,
  ovaryRx: 0.0088,
  ovaryRy: 0.0058,
  ovaryRz: 0.0052,

  // Ovarian vessels & delicate suspensory corridor
  arteryRadius: 0.00115,
  veinRadius: 0.00125,
  ligamentRadius: 0.00125,

  // Pituitary origin & central vascular corridor for live HPG axis signaling
  pituitaryY: 1.606,
  pituitaryZ: 0.0235,
  aortaX: 0.006,
  ivcX: -0.013,
  lumbarZ: -0.004,
} as const;

// Bioluminescent Medical Hologram Palette — System 11: Female Reproductive Macro (Phase 49)
const UTERUS_BASE_COLOR = new THREE.Color('#ec4899');
const UTERUS_EMISSIVE_COLOR = new THREE.Color('#a855f7');
const UTERUS_SHEEN_COLOR = new THREE.Color('#f9a8d4');
const UTERUS_LUTEAL_WARM_COLOR = new THREE.Color('#f43f5e');

const ENDOMETRIUM_BASE_COLOR = new THREE.Color('#f43f5e');
const ENDOMETRIUM_EMISSIVE_COLOR = new THREE.Color('#fb7185');
const ENDOMETRIUM_LUTEAL_GOLD_COLOR = new THREE.Color('#f59e0b');
const ENDOMETRIUM_LUTEAL_ROSE_COLOR = new THREE.Color('#fb7185');

const TUBE_BASE_COLOR = new THREE.Color('#f472b6');
const TUBE_EMISSIVE_COLOR = new THREE.Color('#c084fc');
const TUBE_CYAN_SHEEN = new THREE.Color('#67e8f9');
const FIMBRIAE_BASE_COLOR = new THREE.Color('#f472b6');
const FIMBRIAE_EMISSIVE_COLOR = new THREE.Color('#38bdf8');
const FIMBRIAE_OVULATORY_GOLD = new THREE.Color('#fbbf24');

const OVARY_BASE_COLOR = new THREE.Color('#d946ef');
const OVARY_EMISSIVE_COLOR = new THREE.Color('#c026d3');
const OVARY_GOLD_SHEEN = new THREE.Color('#f59e0b');
const FOLLICLE_ROSE_COLOR = new THREE.Color('#f472b6');
const FOLLICLE_PEARL_COLOR = new THREE.Color('#fbcfe8');
const CORPUS_LUTEUM_AMBER = new THREE.Color('#f59e0b');
const CORPUS_LUTEUM_GOLD = new THREE.Color('#fbbf24');
const OVULATION_OOCYTE_CORE = new THREE.Color('#fef08a');
const OVULATION_OOCYTE_HALO = new THREE.Color('#fb7185');

const OVARIAN_ARTERY_COLOR = new THREE.Color('#f43f5e');
const OVARIAN_ARTERY_EMISSIVE = new THREE.Color('#ec4899');
const OVARIAN_VEIN_COLOR = new THREE.Color('#c084fc');
const OVARIAN_VEIN_EMISSIVE = new THREE.Color('#38bdf8');
const OVARIAN_LIGAMENT_COLOR = new THREE.Color('#e879f9');

const FEMALE_HPG_ROSE = new THREE.Color('#ec4899');
const FEMALE_HPG_VIOLET = new THREE.Color('#a855f7');
const FEMALE_HPG_OVULATORY_GOLD = new THREE.Color('#fbbf24');
const FEMALE_HPG_OVULATORY_ROSE = new THREE.Color('#f472b6');
const FEMALE_HPG_LUTEAL_AMBER = new THREE.Color('#f59e0b');
const FEMALE_HPG_FEEDBACK_PINK = new THREE.Color('#f9a8d4');
const FEMALE_DEFICIT_SLATE = new THREE.Color('#584a6e');

// Module-scope reusable scratch objects (zero per-frame allocations)
const _emissiveScratch = new THREE.Color();
const _secondaryColorScratch = new THREE.Color();
const _moteColorScratch = new THREE.Color();
const _dummyMatrix = new THREE.Matrix4();
const _dummyQuat = new THREE.Quaternion();
const _dummyScale = new THREE.Vector3();
const _tangentScratch = new THREE.Vector3();
const _radialScratch = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);

interface HpgMoteRecord {
  curveIndex: number; // 0, 1 = downward LH/FSH to left/right gonads; 2, 3 = upward gonadal feedback
  isFeedback: boolean;
  phaseOffset: number;
  speedMultiplier: number;
  baseScale: number;
  swirlFreq: number;
  swirlAmp: number;
  colorMix: number;
}

interface MaleReproductiveRefs {
  kind: 'male';
  elapsed: number;
  hpgClock: number;
  feedbackClock: number;
  visualTestosteroneNorm: number;
  visualDeficitNorm: number;
  visualArrestNorm: number;

  prostatePivot: THREE.Group;
  leftGonadPivot: THREE.Group;
  rightGonadPivot: THREE.Group;

  prostateMat: THREE.MeshPhysicalMaterial;
  prostateCoreMat: THREE.MeshStandardMaterial;
  vesicleMat: THREE.MeshPhysicalMaterial;
  testisMat: THREE.MeshPhysicalMaterial;
  testisCoreMat: THREE.MeshStandardMaterial;
  epididymisMat: THREE.MeshPhysicalMaterial;
  vasMat: THREE.MeshPhysicalMaterial;
  arteryMat: THREE.MeshPhysicalMaterial;
  veinMat: THREE.MeshPhysicalMaterial;
  hpgGuideMat: THREE.MeshPhysicalMaterial;
  hpgMoteMat: THREE.MeshBasicMaterial;

  hpgInstancedMesh: THREE.InstancedMesh;
  hpgCurves: THREE.CatmullRomCurve3[];
  hpgMotes: HpgMoteRecord[];
}

interface FemaleReproductiveRefs {
  kind: 'female';
  elapsed: number;
  hpgClock: number;
  feedbackClock: number;
  ovulationClock: number;
  visualEstrogenNorm: number;
  visualProgesteroneNorm: number;
  visualDeficitNorm: number;
  visualArrestNorm: number;
  follicularWeight: number;
  ovulatoryWeight: number;
  lutealWeight: number;

  uterusPivot: THREE.Group;
  endometriumPivot: THREE.Group;
  leftOvaryPivot: THREE.Group;
  rightOvaryPivot: THREE.Group;
  dominantFolliclePivot: THREE.Group;
  secondaryFolliclePivot: THREE.Group;
  ovulationOrbPivot: THREE.Group;
  ovulationPath: THREE.CatmullRomCurve3;

  uterusMat: THREE.MeshPhysicalMaterial;
  endometriumMat: THREE.MeshPhysicalMaterial;
  tubeMat: THREE.MeshPhysicalMaterial;
  fimbriaeMat: THREE.MeshPhysicalMaterial;
  ovaryMat: THREE.MeshPhysicalMaterial;
  ovaryCoreMat: THREE.MeshStandardMaterial;
  dominantFollicleMat: THREE.MeshPhysicalMaterial;
  dominantFollicleCoreMat: THREE.MeshStandardMaterial;
  secondaryFollicleMat: THREE.MeshPhysicalMaterial;
  ovulationCoreMat: THREE.MeshBasicMaterial;
  ovulationHaloMat: THREE.MeshBasicMaterial;
  arteryMat: THREE.MeshPhysicalMaterial;
  veinMat: THREE.MeshPhysicalMaterial;
  ligamentMat: THREE.MeshPhysicalMaterial;
  hpgGuideMat: THREE.MeshPhysicalMaterial;
  hpgMoteMat: THREE.MeshBasicMaterial;

  hpgInstancedMesh: THREE.InstancedMesh;
  hpgCurves: THREE.CatmullRomCurve3[];
  hpgMotes: HpgMoteRecord[];
}

type ReproductiveRefs = MaleReproductiveRefs | FemaleReproductiveRefs;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function createOrganicCurve(points: THREE.Vector3[]): THREE.CatmullRomCurve3 {
  return new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.5);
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
 * Creates a tapered, optionally lobulated organic tube along a CatmullRomCurve3.
 */
function createSculptedTubeGeometry(
  curve: THREE.CatmullRomCurve3,
  tubularSegs: number,
  radiusStart: number,
  radiusEnd: number,
  radialSegs: number,
  midFlare = 0,
  lobuleFreq = 0,
  lobuleAmp = 0,
): THREE.BufferGeometry {
  const geo = new THREE.TubeGeometry(curve, tubularSegs, 1.0, radialSegs, false);
  const pos = geo.attributes.position;
  const ringVerts = radialSegs + 1;
  const rings = tubularSegs + 1;
  const centerPt = new THREE.Vector3();

  for (let rIdx = 0; rIdx < rings; rIdx += 1) {
    const u = rIdx / tubularSegs;
    curve.getPointAt(u, centerPt);
    const lobule =
      lobuleFreq > 0 ? 1.0 + lobuleAmp * Math.sin(u * Math.PI * lobuleFreq) : 1.0;
    const radius =
      (lerp(radiusStart, radiusEnd, u) + midFlare * Math.sin(u * Math.PI)) * lobule;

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
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Sculpts a walnut-shaped Prostate Gland using LatheGeometry with anatomical
 * inverted-chestnut proportions: broader superior base cradling the bladder neck,
 * gently tapered inferior apex, subtly flattened posterior face, and a refined
 * posterior median sulcus separating the left and right lateral lobes.
 */
function createWalnutProstateGeometry(
  preset: ReproductiveQualityPreset,
  scaleFactor = 1.0,
): THREE.BufferGeometry {
  const rx = MALE_REPRO_SPEC.prostateRadiusX * scaleFactor;
  const hh = MALE_REPRO_SPEC.prostateHalfH * scaleFactor;
  const rzRatio = MALE_REPRO_SPEC.prostateRadiusZ / MALE_REPRO_SPEC.prostateRadiusX;

  const lathePts: THREE.Vector2[] = [
    new THREE.Vector2(0.0001, -hh * 1.06), // inferior apex tip
    new THREE.Vector2(rx * 0.34, -hh * 0.94), // narrow apex shoulder
    new THREE.Vector2(rx * 0.68, -hh * 0.56), // lower inferolateral curve
    new THREE.Vector2(rx * 0.96, -hh * 0.08), // broad mid-body
    new THREE.Vector2(rx * 1.04, hh * 0.38), // widest superior-lateral chestnut fullness
    new THREE.Vector2(rx * 0.9, hh * 0.78), // superior base shoulder
    new THREE.Vector2(rx * 0.54, hh * 0.98), // bladder-neck collar rim
    new THREE.Vector2(0.0001, hh * 0.92), // subtle central superior bladder-neck recess
  ];

  const geo = new THREE.LatheGeometry(lathePts, preset.prostateLatheSegs);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i += 1) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i) * rzRatio;

    const nx = x / Math.max(rx, 1e-5);
    const ny = y / Math.max(hh, 1e-5);

    // Subtle anatomical walnut bilobed fullness laterally & gentle posterior median sulcus
    const midlineFactor = Math.exp(-((nx / 0.32) ** 2));
    const midHeightWeight = 1.0 - Math.min(1, ny * ny) * 0.45;
    if (z < 0) {
      // Gently flattened posterior rectal face with refined median furrow
      z *= 0.88;
      z += midlineFactor * midHeightWeight * rx * 0.14;
    } else {
      // Smoothly convex anterior fibromuscular stroma
      z *= 1.04;
    }

    // Subtle lateral lobe contour
    x *= 1.0 + 0.06 * (1.0 - midlineFactor) * midHeightWeight;

    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Sculpts a smooth, respectful ovoid Testis geometry with gentle anatomical
 * lateral compression and slightly fuller superior-anterior pole.
 */
function createOvoidTestisGeometry(
  preset: ReproductiveQualityPreset,
  scaleFactor = 1.0,
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(
    1,
    preset.testisWidthSegs,
    preset.testisHeightSegs,
  );
  const pos = geo.attributes.position;
  const rx = MALE_REPRO_SPEC.testisRx * scaleFactor;
  const ry = MALE_REPRO_SPEC.testisRy * scaleFactor;
  const rz = MALE_REPRO_SPEC.testisRz * scaleFactor;

  for (let i = 0; i < pos.count; i += 1) {
    const nx = pos.getX(i);
    const ny = pos.getY(i);
    const nz = pos.getZ(i);

    // Smooth anatomical ovoid: slightly broader superiorly, subtly tapered inferiorly
    const poleMod = ny > 0 ? 1.0 + 0.05 * ny : 1.0 - 0.06 * -ny;
    // Gently flattened posterior border where epididymis sits
    const posteriorFlat = nz < 0 ? 0.91 : 1.03;

    pos.setXYZ(
      i,
      nx * rx * poleMod,
      ny * ry,
      nz * rz * poleMod * posteriorFlat,
    );
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Sculpts the distinct comma-shaped Epididymis (caput/head arching over superior
 * pole, slender corpus hugging posterior-lateral border, and curved cauda/tail
 * turning upward into the vas deferens).
 */
function createEpididymisGeometry(
  preset: ReproductiveQualityPreset,
  side: 1 | -1,
): THREE.BufferGeometry | null {
  const rx = MALE_REPRO_SPEC.testisRx;
  const ry = MALE_REPRO_SPEC.testisRy;
  const rz = MALE_REPRO_SPEC.testisRz;

  const geos: THREE.BufferGeometry[] = [];

  // Comma-shaped epididymis path wrapping cleanly around superior & posterior-lateral testis border
  const epiCurve = createOrganicCurve([
    // Head (Caput) perched atop superior-anterior-medial pole
    new THREE.Vector3(side * rx * 0.06, ry * 1.05, rz * 0.24),
    new THREE.Vector3(side * rx * 0.28, ry * 1.12, -rz * 0.22),
    // Upper Body (Corpus) curving along posterolateral crest
    new THREE.Vector3(side * rx * 0.42, ry * 0.68, -rz * 0.88),
    new THREE.Vector3(side * rx * 0.36, 0.0, -rz * 1.06),
    new THREE.Vector3(side * rx * 0.3, -ry * 0.62, -rz * 0.92),
    // Tail (Cauda) curling medially-inferiorly and hooking upward toward vas deferens
    new THREE.Vector3(side * rx * 0.18, -ry * 0.96, -rz * 0.56),
    new THREE.Vector3(side * rx * 0.38, -ry * 0.72, -rz * 0.96),
  ]);

  geos.push(
    createSculptedTubeGeometry(
      epiCurve,
      preset.epididymisTubularSegs,
      rx * 0.42, // Plump caput head
      rx * 0.2, // Slender cauda tail
      preset.epididymisRadialSegs,
      -rx * 0.04,
      9, // Refined coiled lobulation texture
      0.075,
    ),
  );

  // Rounded caput dome capping the superior-anterior head cleanly
  const caputDome = new THREE.SphereGeometry(
    rx * 0.44,
    Math.max(10, Math.floor(preset.testisWidthSegs * 0.55)),
    Math.max(8, Math.floor(preset.testisHeightSegs * 0.55)),
  );
  caputDome.scale(1.06, 0.84, 1.12);
  caputDome.translate(side * rx * 0.12, ry * 1.04, rz * 0.14);
  geos.push(caputDome);

  return mergeNormalizedGeometries(geos);
}

/**
 * Sculpts the inverted pear-shaped Uterus outer myometrium (`LatheGeometry`)
 * with broad rounded superior fundus, subtle lateral uterine horns (cornua),
 * tapered lower uterine body & isthmus, cylindrical cervix, and natural
 * anteroposterior flattening.
 */
function createInvertedPearUterusGeometry(
  preset: ReproductiveQualityPreset,
  scaleFactor = 1.0,
): THREE.BufferGeometry {
  const rx = FEMALE_REPRO_SPEC.uterusRadiusX * scaleFactor;
  const hh = FEMALE_REPRO_SPEC.uterusHalfH * scaleFactor;
  const rzRatio =
    FEMALE_REPRO_SPEC.uterusRadiusZ / FEMALE_REPRO_SPEC.uterusRadiusX;

  const lathePts: THREE.Vector2[] = [
    new THREE.Vector2(0.0001, -hh * 1.04), // external cervical os tip
    new THREE.Vector2(rx * 0.34, -hh * 0.98), // rounded cervical lip
    new THREE.Vector2(rx * 0.4, -hh * 0.76), // cylindrical cervix mid
    new THREE.Vector2(rx * 0.36, -hh * 0.52), // narrowed uterine isthmus
    new THREE.Vector2(rx * 0.56, -hh * 0.16), // lower uterine corpus flare
    new THREE.Vector2(rx * 0.84, hh * 0.24), // expanding upper corpus
    new THREE.Vector2(rx * 1.02, hh * 0.62), // widest cornual shoulder
    new THREE.Vector2(rx * 0.88, hh * 0.88), // rounded fundal curve
    new THREE.Vector2(rx * 0.46, hh * 1.01), // broad domed uterine fundus
    new THREE.Vector2(0.0001, hh * 1.04), // fundal apex
  ];

  const geo = new THREE.LatheGeometry(lathePts, preset.uterusLatheSegs);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i += 1) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    let z = pos.getZ(i) * rzRatio;

    const ny = y / Math.max(hh, 1e-5);
    const nx = x / Math.max(rx, 1e-5);

    // Subtle uterine horn (cornua) lateral flare around ny = 0.58 where fallopian tubes attach
    const hornBand = Math.exp(-(((ny - 0.58) / 0.26) ** 2));
    x *= 1.0 + 0.11 * hornBand * Math.min(1, Math.abs(nx));

    // Cervix is more cylindrical while corpus/fundus is naturally flattened anteroposteriorly
    const cervixWeight = smoothstep(-0.32, -0.82, ny);
    const apDepthScale = lerp(1.0, 1.32, cervixWeight);
    // Slightly fuller convex posterior wall than anterior vesical surface
    const posteriorFullness = z < 0 ? 1.06 : 0.94;
    z *= apDepthScale * posteriorFullness;

    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Sculpts the translucent inner Endometrial Lining Core nestled cleanly inside
 * the uterine cavity (triangular-pyriform cavity tapering gently into the
 * endocervical canal) so luteal thickening up to 1.22x stays inside the wall.
 */
function createEndometriumCoreGeometry(
  preset: ReproductiveQualityPreset,
): THREE.BufferGeometry {
  const rx = FEMALE_REPRO_SPEC.uterusRadiusX * 0.57;
  const hh = FEMALE_REPRO_SPEC.uterusHalfH * 0.66;
  const rzRatio =
    (FEMALE_REPRO_SPEC.uterusRadiusZ * 0.54) / Math.max(rx, 1e-5);

  const lathePts: THREE.Vector2[] = [
    new THREE.Vector2(0.0001, -hh * 1.05), // lower endocervical taper
    new THREE.Vector2(rx * 0.22, -hh * 0.82), // internal os constriction
    new THREE.Vector2(rx * 0.44, -hh * 0.34), // lower cavity wall
    new THREE.Vector2(rx * 0.78, hh * 0.22), // mid endometrial cavity
    new THREE.Vector2(rx * 0.98, hh * 0.64), // cornual cavity recess
    new THREE.Vector2(rx * 0.72, hh * 0.9), // superior endometrial arch
    new THREE.Vector2(0.0001, hh * 0.96), // fundal inner dome
  ];

  const geo = new THREE.LatheGeometry(lathePts, preset.uterusLatheSegs);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i += 1) {
    let x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i) * rzRatio;
    const ny = y / Math.max(hh, 1e-5);
    const cornualBand = Math.exp(-(((ny - 0.62) / 0.24) ** 2));
    x *= 1.0 + 0.14 * cornualBand;
    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Sculpts a smooth, respectful almond-shaped Ovary geometry with gently tapered
 * tubal and uterine poles and subtle physiological cortical contours.
 */
function createAlmondOvaryGeometry(
  preset: ReproductiveQualityPreset,
  scaleFactor = 1.0,
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(
    1,
    preset.ovaryWidthSegs,
    preset.ovaryHeightSegs,
  );
  const pos = geo.attributes.position;
  const rx = FEMALE_REPRO_SPEC.ovaryRx * scaleFactor;
  const ry = FEMALE_REPRO_SPEC.ovaryRy * scaleFactor;
  const rz = FEMALE_REPRO_SPEC.ovaryRz * scaleFactor;

  for (let i = 0; i < pos.count; i += 1) {
    const nx = pos.getX(i);
    const ny = pos.getY(i);
    const nz = pos.getZ(i);

    // Classic almond taper along X axis (medial uterine pole slightly more tapered)
    const poleTaper = 1.0 - 0.14 * nx * nx + (nx > 0 ? 0.04 * nx : -0.04 * nx);
    // Subtle organic cortical contour
    const cortexMod =
      1.0 + 0.03 * Math.sin(nx * 4.5 + ny * 3.2) * Math.cos(nz * 3.8);

    pos.setXYZ(
      i,
      nx * rx * cortexMod,
      ny * ry * poleTaper * cortexMod,
      nz * rz * poleTaper * cortexMod,
    );
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Builds Phase 49 — System 11 (Female Reproductive Macro):
 * Medically accurate bioluminescent female pelvic reproductive anatomy nestled
 * cleanly inside the female pelvic bowl, slightly posterior & superior to the
 * urinary bladder with zero clipping against pelvic bones or bladder.
 */
function buildFemaleReproductiveMacro(
  root: THREE.Group,
  quality: GraphicsQuality,
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];
  const s = FEMALE_REPRO_SPEC;
  const cosTilt = Math.cos(s.uterusTiltX);
  const sinTilt = Math.sin(s.uterusTiltX);

  // Exact world-space (root-space) uterine horn anchor matching rotated uterusPivot
  const getUterusWorldPt = (lx: number, ly: number, lz: number): THREE.Vector3 =>
    new THREE.Vector3(
      lx,
      s.uterusY + ly * cosTilt - lz * sinTilt,
      s.uterusZ + ly * sinTilt + lz * cosTilt,
    );

  // =========================================================================
  // 1. UTERUS & INNER ENDOMETRIAL LINING CORE ('uterus')
  // =========================================================================
  const uterusGroup = new THREE.Group();
  uterusGroup.name = 'FemaleUterusGroup';
  uterusGroup.userData.anatomyId = 'uterus';
  root.add(uterusGroup);

  const uterusPivot = new THREE.Group();
  uterusPivot.name = 'UterusOrganPivot';
  uterusPivot.userData.anatomyId = 'uterus';
  uterusPivot.userData.isDynamic = true;
  uterusPivot.position.set(0, s.uterusY, s.uterusZ);
  uterusPivot.rotation.set(s.uterusTiltX, 0, 0);
  uterusGroup.add(uterusPivot);

  const uterusMat = new THREE.MeshPhysicalMaterial({
    color: UTERUS_BASE_COLOR.clone(),
    emissive: UTERUS_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.58,
    roughness: 0.2,
    metalness: 0.04,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14,
    sheen: 0.78,
    sheenRoughness: 0.24,
    sheenColor: UTERUS_SHEEN_COLOR.clone(),
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  uterusMat.userData = { lodBaseOpacity: 0.72, lodSolidDepthWrite: false };

  const endometriumMat = new THREE.MeshPhysicalMaterial({
    color: ENDOMETRIUM_BASE_COLOR.clone(),
    emissive: ENDOMETRIUM_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.92,
    roughness: 0.38,
    metalness: 0.03,
    clearcoat: 0.65,
    clearcoatRoughness: 0.22,
    sheen: 0.7,
    sheenRoughness: 0.28,
    sheenColor: UTERUS_SHEEN_COLOR.clone(),
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
  });
  endometriumMat.userData = { lodBaseOpacity: 0.82, lodSolidDepthWrite: false };

  const uterusGeo = createInvertedPearUterusGeometry(preset, 1.0);
  const uterusMesh = new THREE.Mesh(uterusGeo, uterusMat);
  uterusMesh.name = 'UterusMyometriumBody';
  uterusMesh.userData.anatomyId = 'uterus';
  uterusMesh.userData.isStatic = true;
  uterusMesh.renderOrder = 3;
  uterusPivot.add(uterusMesh);

  // Dynamic inner Endometrial Lining Core that thickens cyclically (up to 1.22x in luteal)
  const endometriumPivot = new THREE.Group();
  endometriumPivot.name = 'EndometrialLiningPivot';
  endometriumPivot.userData.anatomyId = 'uterus';
  endometriumPivot.userData.isDynamic = true;
  endometriumPivot.position.set(0, 0.0045, 0);
  uterusPivot.add(endometriumPivot);

  const endometriumGeo = createEndometriumCoreGeometry(preset);
  const endometriumMesh = new THREE.Mesh(endometriumGeo, endometriumMat);
  endometriumMesh.name = 'UterusEndometrialCore';
  endometriumMesh.userData.anatomyId = 'uterus';
  endometriumMesh.userData.isStatic = true;
  endometriumMesh.renderOrder = 2;
  endometriumPivot.add(endometriumMesh);

  // =========================================================================
  // 2. FALLOPIAN TUBES & DELICATE FLARED FIMBRIAE ('fallopian_tubes')
  // =========================================================================
  const tubesGroup = new THREE.Group();
  tubesGroup.name = 'FemaleFallopianTubesGroup';
  tubesGroup.userData.anatomyId = 'fallopian_tubes';
  root.add(tubesGroup);

  const tubeMat = new THREE.MeshPhysicalMaterial({
    color: TUBE_BASE_COLOR.clone(),
    emissive: TUBE_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.64,
    roughness: 0.22,
    metalness: 0.05,
    clearcoat: 0.86,
    clearcoatRoughness: 0.14,
    sheen: 0.78,
    sheenRoughness: 0.24,
    sheenColor: TUBE_CYAN_SHEEN.clone(),
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
  });
  tubeMat.userData = { lodBaseOpacity: 0.84, lodSolidDepthWrite: false };

  const fimbriaeMat = new THREE.MeshPhysicalMaterial({
    color: FIMBRIAE_BASE_COLOR.clone(),
    emissive: FIMBRIAE_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.76,
    roughness: 0.34,
    metalness: 0.06,
    clearcoat: 0.74,
    clearcoatRoughness: 0.18,
    sheen: 0.85,
    sheenRoughness: 0.2,
    sheenColor: TUBE_CYAN_SHEEN.clone(),
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  fimbriaeMat.userData = { lodBaseOpacity: 0.88, lodSolidDepthWrite: false };

  const tubeGeos: THREE.BufferGeometry[] = [];
  const fimbriaeGeos: THREE.BufferGeometry[] = [];
  let leftTubeCurve: THREE.CatmullRomCurve3 | null = null;

  for (const side of [1, -1] as const) {
    const hornStart = getUterusWorldPt(side * s.hornLocalX, s.hornLocalY, 0.0);
    const infundibulumTip = new THREE.Vector3(
      side * (s.ovaryX + 0.0085),
      s.ovaryY + 0.0068,
      s.ovaryZ + 0.0012,
    );

    // Smoothly arched Fallopian Tube: uterine horn -> slender isthmus -> superior arch -> ampulla -> infundibulum
    const tubeCurve = createOrganicCurve([
      hornStart,
      new THREE.Vector3(side * 0.0285, s.uterusY + 0.0235, s.uterusZ + 0.0025),
      new THREE.Vector3(side * 0.0445, s.uterusY + 0.0275, s.uterusZ - 0.0005),
      new THREE.Vector3(side * 0.0565, s.uterusY + 0.0195, s.ovaryZ + 0.0028),
      new THREE.Vector3(side * 0.0575, s.ovaryY + 0.0115, s.ovaryZ + 0.0025),
      infundibulumTip,
    ]);
    if (side === 1) {
      leftTubeCurve = tubeCurve;
    }

    // Taper anatomically: narrow isthmus -> gentle widening ampulla -> flared trumpet infundibulum
    const tubeGeo = new THREE.TubeGeometry(
      tubeCurve,
      preset.tubeTubularSegs,
      1.0,
      preset.tubeRadialSegs,
      false,
    );
    const tPos = tubeGeo.attributes.position;
    const ringVerts = preset.tubeRadialSegs + 1;
    const rings = preset.tubeTubularSegs + 1;
    const cPt = new THREE.Vector3();
    for (let rIdx = 0; rIdx < rings; rIdx += 1) {
      const u = rIdx / preset.tubeTubularSegs;
      tubeCurve.getPointAt(u, cPt);
      const isthmusToAmpulla = lerp(0.00155, 0.00245, smoothstep(0.05, 0.72, u));
      const infundibulumFlare = 0.00145 * smoothstep(0.76, 1.0, u);
      const radius = isthmusToAmpulla + infundibulumFlare;
      for (let k = 0; k < ringVerts; k += 1) {
        const idx = rIdx * ringVerts + k;
        tPos.setXYZ(
          idx,
          cPt.x + (tPos.getX(idx) - cPt.x) * radius,
          cPt.y + (tPos.getY(idx) - cPt.y) * radius,
          cPt.z + (tPos.getZ(idx) - cPt.z) * radius,
        );
      }
    }
    tPos.needsUpdate = true;
    tubeGeo.computeVertexNormals();
    tubeGeos.push(tubeGeo);

    // Delicate radiating Fimbriae cupping near the lateral-superior pole of each ovary
    const endTangent = tubeCurve.getTangentAt(1.0).normalize();
    const basisA = new THREE.Vector3().crossVectors(endTangent, _upAxis);
    if (basisA.lengthSq() < 1e-5) {
      basisA.set(1, 0, 0);
    } else {
      basisA.normalize();
    }
    const basisB = new THREE.Vector3().crossVectors(endTangent, basisA).normalize();
    const ovaryTarget = new THREE.Vector3(
      side * s.ovaryX,
      s.ovaryY + 0.0015,
      s.ovaryZ,
    );
    const towardOvary = new THREE.Vector3()
      .subVectors(ovaryTarget, infundibulumTip)
      .normalize();

    for (let f = 0; f < preset.fimbriaCount; f += 1) {
      const angle = (f / preset.fimbriaCount) * Math.PI * 2 + side * 0.35;
      const radialDir = new THREE.Vector3()
        .addScaledVector(basisA, Math.cos(angle))
        .addScaledVector(basisB, Math.sin(angle))
        .normalize();

      // One longer fimbria ovarica reaches closest to the ovary, others fan delicately like petals
      const isOvarica = f === 0;
      const frondLen = isOvarica ? 0.0076 : 0.0052 + (f % 3) * 0.0007;
      const p0 = infundibulumTip.clone().addScaledVector(radialDir, 0.0028);
      const p1 = p0
        .clone()
        .addScaledVector(endTangent, frondLen * 0.45)
        .addScaledVector(radialDir, frondLen * 0.42);
      const p2 = p1
        .clone()
        .addScaledVector(towardOvary, frondLen * (isOvarica ? 0.72 : 0.46))
        .addScaledVector(radialDir, frondLen * (isOvarica ? 0.06 : 0.16));

      const frondCurve = createOrganicCurve([p0, p1, p2]);
      fimbriaeGeos.push(
        createSculptedTubeGeometry(
          frondCurve,
          8,
          0.00105,
          0.00038,
          5,
          0.00018,
        ),
      );
    }
  }

  const mergedTubes = mergeNormalizedGeometries(tubeGeos);
  if (mergedTubes) {
    const tubeMesh = new THREE.Mesh(mergedTubes, tubeMat);
    tubeMesh.name = 'BilateralFallopianTubes';
    tubeMesh.userData.anatomyId = 'fallopian_tubes';
    tubeMesh.userData.isStatic = true;
    tubeMesh.renderOrder = 3;
    tubesGroup.add(tubeMesh);
  }

  const mergedFimbriae = mergeNormalizedGeometries(fimbriaeGeos);
  if (mergedFimbriae) {
    const fimbriaeMesh = new THREE.Mesh(mergedFimbriae, fimbriaeMat);
    fimbriaeMesh.name = 'BilateralFallopianFimbriae';
    fimbriaeMesh.userData.anatomyId = 'fallopian_tubes';
    fimbriaeMesh.userData.isStatic = true;
    fimbriaeMesh.renderOrder = 4;
    tubesGroup.add(fimbriaeMesh);
  }

  // Ovulatory oocyte-release glow traveling gently from dominant follicle along fallopian fimbriae
  const ovulationOrbPivot = new THREE.Group();
  ovulationOrbPivot.name = 'OvulatoryOocyteReleasePivot';
  ovulationOrbPivot.userData.anatomyId = 'fallopian_tubes';
  ovulationOrbPivot.userData.isDynamic = true;
  tubesGroup.add(ovulationOrbPivot);

  const ovulationCoreMat = new THREE.MeshBasicMaterial({
    color: OVULATION_OOCYTE_CORE.clone(),
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  ovulationCoreMat.userData = { lodBaseOpacity: 0.0, lodSolidDepthWrite: false };

  const ovulationHaloMat = new THREE.MeshBasicMaterial({
    color: OVULATION_OOCYTE_HALO.clone(),
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  ovulationHaloMat.userData = { lodBaseOpacity: 0.0, lodSolidDepthWrite: false };

  const oocyteCoreMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.0026, 12, 10),
    ovulationCoreMat,
  );
  oocyteCoreMesh.name = 'OvulatoryOocyteCore';
  oocyteCoreMesh.userData.anatomyId = 'fallopian_tubes';
  oocyteCoreMesh.userData.isStatic = true;
  oocyteCoreMesh.renderOrder = 6;
  ovulationOrbPivot.add(oocyteCoreMesh);

  const oocyteHaloMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.0054, 12, 10),
    ovulationHaloMat,
  );
  oocyteHaloMesh.name = 'OvulatoryOocyteHalo';
  oocyteHaloMesh.userData.anatomyId = 'fallopian_tubes';
  oocyteHaloMesh.userData.isStatic = true;
  oocyteHaloMesh.renderOrder = 5;
  ovulationOrbPivot.add(oocyteHaloMesh);

  // Oocyte release trajectory: dominant follicle surface -> fimbriae funnel -> outer ampulla of left tube
  const ampullaMidPt = leftTubeCurve
    ? leftTubeCurve.getPointAt(0.58)
    : new THREE.Vector3(0.052, s.uterusY + 0.023, s.ovaryZ + 0.002);
  const ampullaOuterPt = leftTubeCurve
    ? leftTubeCurve.getPointAt(0.82)
    : new THREE.Vector3(0.057, s.ovaryY + 0.013, s.ovaryZ + 0.0025);
  const infundibulumCenterPt = leftTubeCurve
    ? leftTubeCurve.getPointAt(0.98)
    : new THREE.Vector3(s.ovaryX + 0.0085, s.ovaryY + 0.0068, s.ovaryZ + 0.0012);

  const ovulationPath = createOrganicCurve([
    new THREE.Vector3(s.ovaryX + 0.0052, s.ovaryY + 0.0036, s.ovaryZ + 0.0024),
    new THREE.Vector3(s.ovaryX + 0.0084, s.ovaryY + 0.0056, s.ovaryZ + 0.0022),
    infundibulumCenterPt,
    ampullaOuterPt,
    ampullaMidPt,
  ]);
  ovulationOrbPivot.position.copy(ovulationPath.getPointAt(0));
  ovulationOrbPivot.scale.setScalar(0.001);

  // =========================================================================
  // 3. OVARIES, MATURING FOLLICLE / CORPUS LUTEUM & OVARIAN VESSELS ('ovaries')
  // =========================================================================
  const ovariesGroup = new THREE.Group();
  ovariesGroup.name = 'FemaleOvariesAndVesselsGroup';
  ovariesGroup.userData.anatomyId = 'ovaries';
  root.add(ovariesGroup);

  const ovaryMat = new THREE.MeshPhysicalMaterial({
    color: OVARY_BASE_COLOR.clone(),
    emissive: OVARY_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.68,
    roughness: 0.22,
    metalness: 0.05,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14,
    sheen: 0.8,
    sheenRoughness: 0.22,
    sheenColor: OVARY_GOLD_SHEEN.clone(),
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
  });
  ovaryMat.userData = { lodBaseOpacity: 0.84, lodSolidDepthWrite: false };

  const ovaryCoreMat = new THREE.MeshStandardMaterial({
    color: FOLLICLE_PEARL_COLOR.clone(),
    emissive: OVARY_BASE_COLOR.clone(),
    emissiveIntensity: 0.86,
    roughness: 0.44,
    metalness: 0.03,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  ovaryCoreMat.userData = { lodBaseOpacity: 0.62, lodSolidDepthWrite: false };

  const dominantFollicleMat = new THREE.MeshPhysicalMaterial({
    color: FOLLICLE_ROSE_COLOR.clone(),
    emissive: FOLLICLE_ROSE_COLOR.clone(),
    emissiveIntensity: 1.05,
    roughness: 0.18,
    metalness: 0.05,
    clearcoat: 0.95,
    clearcoatRoughness: 0.1,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  dominantFollicleMat.userData = { lodBaseOpacity: 0.9, lodSolidDepthWrite: false };

  const dominantFollicleCoreMat = new THREE.MeshStandardMaterial({
    color: FOLLICLE_PEARL_COLOR.clone(),
    emissive: FOLLICLE_ROSE_COLOR.clone(),
    emissiveIntensity: 1.25,
    roughness: 0.35,
    metalness: 0.02,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  dominantFollicleCoreMat.userData = { lodBaseOpacity: 0.88, lodSolidDepthWrite: false };

  const secondaryFollicleMat = new THREE.MeshPhysicalMaterial({
    color: FOLLICLE_PEARL_COLOR.clone(),
    emissive: OVARY_BASE_COLOR.clone(),
    emissiveIntensity: 0.85,
    roughness: 0.24,
    metalness: 0.04,
    clearcoat: 0.82,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
  });
  secondaryFollicleMat.userData = { lodBaseOpacity: 0.82, lodSolidDepthWrite: false };

  const sharedOvaryGeo = createAlmondOvaryGeometry(preset, 1.0);
  const sharedOvaryCoreGeo = createAlmondOvaryGeometry(preset, 0.54);
  const follicleOuterGeo = new THREE.SphereGeometry(0.0032, 14, 10);
  const follicleInnerGeo = new THREE.SphereGeometry(0.0018, 10, 8);
  const secondaryFollicleGeo = new THREE.SphereGeometry(0.0021, 10, 8);

  const buildOvaryUnit = (
    side: 1 | -1,
  ): { pivot: THREE.Group; folliclePivot: THREE.Group } => {
    const isLeft = side === 1;
    const pivot = new THREE.Group();
    pivot.name = isLeft ? 'LeftOvaryPivot' : 'RightOvaryPivot';
    pivot.userData.anatomyId = 'ovaries';
    pivot.userData.isDynamic = true;
    pivot.position.set(side * s.ovaryX, s.ovaryY, s.ovaryZ);
    pivot.rotation.set(0.14, -side * 0.22, side * 0.16);

    const ovaryMesh = new THREE.Mesh(sharedOvaryGeo, ovaryMat);
    ovaryMesh.name = isLeft ? 'LeftOvaryAlmond' : 'RightOvaryAlmond';
    ovaryMesh.userData.anatomyId = 'ovaries';
    ovaryMesh.userData.isStatic = true;
    ovaryMesh.renderOrder = 3;
    pivot.add(ovaryMesh);

    const coreMesh = new THREE.Mesh(sharedOvaryCoreGeo, ovaryCoreMat);
    coreMesh.name = isLeft ? 'LeftOvaryMedullaCore' : 'RightOvaryMedullaCore';
    coreMesh.userData.anatomyId = 'ovaries';
    coreMesh.userData.isStatic = true;
    coreMesh.renderOrder = 2;
    pivot.add(coreMesh);

    // Surface maturing follicle / corpus luteum node positioned toward the tubal pole
    const folliclePivot = new THREE.Group();
    folliclePivot.name = isLeft
      ? 'DominantOvarianFolliclePivot'
      : 'SecondaryOvarianFolliclePivot';
    folliclePivot.userData.anatomyId = 'ovaries';
    folliclePivot.userData.isDynamic = true;
    folliclePivot.position.set(
      side * s.ovaryRx * 0.56,
      s.ovaryRy * 0.52,
      s.ovaryRz * 0.44,
    );
    pivot.add(folliclePivot);

    if (isLeft) {
      const domOuter = new THREE.Mesh(follicleOuterGeo, dominantFollicleMat);
      domOuter.name = 'DominantFollicleShell';
      domOuter.userData.anatomyId = 'ovaries';
      domOuter.userData.isStatic = true;
      domOuter.renderOrder = 5;
      folliclePivot.add(domOuter);

      const domInner = new THREE.Mesh(follicleInnerGeo, dominantFollicleCoreMat);
      domInner.name = 'DominantFollicleCore';
      domInner.userData.anatomyId = 'ovaries';
      domInner.userData.isStatic = true;
      domInner.renderOrder = 4;
      folliclePivot.add(domInner);
    } else {
      const secMesh = new THREE.Mesh(secondaryFollicleGeo, secondaryFollicleMat);
      secMesh.name = 'SecondaryAntralFollicle';
      secMesh.userData.anatomyId = 'ovaries';
      secMesh.userData.isStatic = true;
      secMesh.renderOrder = 5;
      folliclePivot.add(secMesh);
    }

    return { pivot, folliclePivot };
  };

  const leftOvaryUnit = buildOvaryUnit(1);
  const rightOvaryUnit = buildOvaryUnit(-1);
  const leftOvaryPivot = leftOvaryUnit.pivot;
  const rightOvaryPivot = rightOvaryUnit.pivot;
  const dominantFolliclePivot = leftOvaryUnit.folliclePivot;
  const secondaryFolliclePivot = rightOvaryUnit.folliclePivot;
  ovariesGroup.add(leftOvaryPivot, rightOvaryPivot);

  // Delicate paired Ovarian Vascular Filaments (arteries + veins) & Ovarian Ligaments
  const arteryMat = new THREE.MeshPhysicalMaterial({
    color: OVARIAN_ARTERY_COLOR.clone(),
    emissive: OVARIAN_ARTERY_EMISSIVE.clone(),
    emissiveIntensity: 0.62,
    roughness: 0.26,
    metalness: 0.06,
    clearcoat: 0.78,
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
  });
  arteryMat.userData = { lodBaseOpacity: 0.76, lodSolidDepthWrite: false };

  const veinMat = new THREE.MeshPhysicalMaterial({
    color: OVARIAN_VEIN_COLOR.clone(),
    emissive: OVARIAN_VEIN_EMISSIVE.clone(),
    emissiveIntensity: 0.54,
    roughness: 0.3,
    metalness: 0.05,
    clearcoat: 0.72,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
  });
  veinMat.userData = { lodBaseOpacity: 0.7, lodSolidDepthWrite: false };

  const ligamentMat = new THREE.MeshPhysicalMaterial({
    color: OVARIAN_LIGAMENT_COLOR.clone(),
    emissive: UTERUS_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.45,
    roughness: 0.36,
    metalness: 0.04,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
  });
  ligamentMat.userData = { lodBaseOpacity: 0.56, lodSolidDepthWrite: false };

  const arteryGeos: THREE.BufferGeometry[] = [];
  const veinGeos: THREE.BufferGeometry[] = [];
  const ligamentGeos: THREE.BufferGeometry[] = [];

  for (const side of [1, -1] as const) {
    const isLeft = side === 1;

    // Ovarian artery descending from abdominal aorta below renal arteries -> suspensory ligament -> ovary
    const arteryCurve = createOrganicCurve([
      new THREE.Vector3(s.aortaX + side * 0.0025, 0.985, s.lumbarZ),
      new THREE.Vector3(side * 0.028, 0.942, -0.005),
      new THREE.Vector3(side * 0.047, 0.902, -0.006),
      new THREE.Vector3(side * (s.ovaryX + 0.0095), s.ovaryY + 0.018, s.ovaryZ - 0.002),
      new THREE.Vector3(side * (s.ovaryX + 0.0055), s.ovaryY + 0.0015, s.ovaryZ - 0.0015),
    ]);
    arteryGeos.push(
      createSculptedTubeGeometry(
        arteryCurve,
        preset.vesselTubularSegs,
        s.arteryRadius * 1.12,
        s.arteryRadius * 0.78,
        preset.vesselRadialSegs,
      ),
    );

    // Ovarian vein draining superiorly (right -> IVC, left -> left renal vein region)
    const veinTopAnchor = isLeft
      ? new THREE.Vector3(0.026, 1.014, s.lumbarZ - 0.001)
      : new THREE.Vector3(s.ivcX - 0.0025, 0.98, s.lumbarZ + 0.001);
    const veinCurve = createOrganicCurve([
      veinTopAnchor,
      new THREE.Vector3(side * 0.032, 0.938, -0.003),
      new THREE.Vector3(side * 0.05, 0.898, -0.004),
      new THREE.Vector3(side * (s.ovaryX + 0.011), s.ovaryY + 0.017, s.ovaryZ + 0.0005),
      new THREE.Vector3(side * (s.ovaryX + 0.006), s.ovaryY - 0.0005, s.ovaryZ + 0.0005),
    ]);
    veinGeos.push(
      createSculptedTubeGeometry(
        veinCurve,
        preset.vesselTubularSegs,
        s.veinRadius * 1.1,
        s.veinRadius * 0.8,
        preset.vesselRadialSegs,
      ),
    );

    // Delicate ovarian ligament anchoring ovary medial pole to lateral uterus just below uterine horn
    const uterineLigAnchor = getUterusWorldPt(
      side * (s.hornLocalX * 0.94),
      s.hornLocalY - 0.0055,
      -0.0032,
    );
    const ligCurve = createOrganicCurve([
      uterineLigAnchor,
      new THREE.Vector3(side * 0.027, s.ovaryY + 0.005, s.ovaryZ + 0.001),
      new THREE.Vector3(side * (s.ovaryX - s.ovaryRx * 0.82), s.ovaryY, s.ovaryZ),
    ]);
    ligamentGeos.push(
      createSculptedTubeGeometry(
        ligCurve,
        12,
        s.ligamentRadius,
        s.ligamentRadius * 0.85,
        5,
      ),
    );
  }

  const mergedArteries = mergeNormalizedGeometries(arteryGeos);
  if (mergedArteries) {
    const arteryMesh = new THREE.Mesh(mergedArteries, arteryMat);
    arteryMesh.name = 'PairedOvarianArteries';
    arteryMesh.userData.anatomyId = 'ovaries';
    arteryMesh.userData.isStatic = true;
    arteryMesh.renderOrder = 2;
    ovariesGroup.add(arteryMesh);
  }

  const mergedVeins = mergeNormalizedGeometries(veinGeos);
  if (mergedVeins) {
    const veinMesh = new THREE.Mesh(mergedVeins, veinMat);
    veinMesh.name = 'PairedOvarianVeins';
    veinMesh.userData.anatomyId = 'ovaries';
    veinMesh.userData.isStatic = true;
    veinMesh.renderOrder = 2;
    ovariesGroup.add(veinMesh);
  }

  const mergedLigaments = mergeNormalizedGeometries(ligamentGeos);
  if (mergedLigaments) {
    const ligMesh = new THREE.Mesh(mergedLigaments, ligamentMat);
    ligMesh.name = 'PairedOvarianLigaments';
    ligMesh.userData.anatomyId = 'ovaries';
    ligMesh.userData.isStatic = true;
    ligMesh.renderOrder = 2;
    ovariesGroup.add(ligMesh);
  }

  // =========================================================================
  // 4. LIVE PITUITARY–OVARIAN (HPG) AXIS SIGNALING (InstancedMesh)
  // =========================================================================
  const hpgGroup = new THREE.Group();
  hpgGroup.name = 'FemaleHpgAxisSignalingGroup';
  hpgGroup.userData.anatomyId = 'ovaries';
  root.add(hpgGroup);

  const pitStart = new THREE.Vector3(0, s.pituitaryY - 0.003, s.pituitaryZ);

  // Curves 0 & 1: Downward Pituitary FSH / LH signaling motes to Left (+1) & Right (-1) Ovaries
  const buildFemaleHpgDownCurve = (side: 1 | -1): THREE.CatmullRomCurve3 =>
    createOrganicCurve([
      pitStart,
      new THREE.Vector3(side * 0.004, 1.445, 0.011),
      new THREE.Vector3(side * 0.006, 1.225, 0.003),
      new THREE.Vector3(s.aortaX + side * 0.003, 1.005, s.lumbarZ),
      new THREE.Vector3(side * 0.03, 0.938, -0.005),
      new THREE.Vector3(side * 0.048, 0.896, -0.006),
      new THREE.Vector3(side * s.ovaryX, s.ovaryY + 0.003, s.ovaryZ),
    ]);

  // Curves 2 & 3: Upward Estrogen / Progesterone feedback shimmer rising from Ovaries to Pituitary
  const buildFemaleHpgFeedbackCurve = (side: 1 | -1): THREE.CatmullRomCurve3 =>
    createOrganicCurve([
      new THREE.Vector3(side * s.ovaryX, s.ovaryY + 0.004, s.ovaryZ + 0.001),
      new THREE.Vector3(side * 0.05, 0.896, -0.004),
      new THREE.Vector3(side * 0.032, 0.94, -0.003),
      new THREE.Vector3(s.ivcX + side * 0.006, 1.022, s.lumbarZ + 0.002),
      new THREE.Vector3(-side * 0.004, 1.24, 0.005),
      new THREE.Vector3(-side * 0.003, 1.455, 0.013),
      pitStart,
    ]);

  const hpgCurves: THREE.CatmullRomCurve3[] = [
    buildFemaleHpgDownCurve(1),
    buildFemaleHpgDownCurve(-1),
    buildFemaleHpgFeedbackCurve(1),
    buildFemaleHpgFeedbackCurve(-1),
  ];

  const hpgGuideMat = new THREE.MeshPhysicalMaterial({
    color: FEMALE_HPG_ROSE.clone(),
    emissive: FEMALE_HPG_VIOLET.clone(),
    emissiveIntensity: 0.74,
    roughness: 0.25,
    metalness: 0.04,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  });
  hpgGuideMat.userData = { lodBaseOpacity: 0.14, lodSolidDepthWrite: false };

  const centralHpgGuideCurve = createOrganicCurve([
    pitStart,
    new THREE.Vector3(0.0, 1.44, 0.011),
    new THREE.Vector3(0.002, 1.22, 0.003),
    new THREE.Vector3(0.002, 1.0, s.lumbarZ),
    new THREE.Vector3(0.0, 0.895, -0.004),
  ]);
  const guideGeo = new THREE.TubeGeometry(
    centralHpgGuideCurve,
    preset.vesselTubularSegs,
    0.0009,
    5,
    false,
  );
  const guideMesh = new THREE.Mesh(guideGeo, hpgGuideMat);
  guideMesh.name = 'FemaleHpgCentralAxisGuideFilament';
  guideMesh.userData.anatomyId = 'ovaries';
  guideMesh.userData.isStatic = true;
  guideMesh.renderOrder = 2;
  hpgGroup.add(guideMesh);

  const hpgMoteMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ffffff'),
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  hpgMoteMat.userData = { lodBaseOpacity: 0.88, lodSolidDepthWrite: false };

  const moteGeo = new THREE.SphereGeometry(1, 8, 6);
  const hpgInstancedMesh = new THREE.InstancedMesh(
    moteGeo,
    hpgMoteMat,
    preset.hpgMoteCount,
  );
  hpgInstancedMesh.name = 'FemaleHpgHormonalSignalingMotes';
  hpgInstancedMesh.userData.anatomyId = 'ovaries';
  hpgInstancedMesh.userData.isDynamic = true;
  hpgInstancedMesh.frustumCulled = false;
  hpgInstancedMesh.renderOrder = 5;
  hpgGroup.add(hpgInstancedMesh);

  const hpgMotes: HpgMoteRecord[] = [];
  const downwardCount = Math.round(preset.hpgMoteCount * 0.66);

  for (let i = 0; i < preset.hpgMoteCount; i += 1) {
    const isFeedback = i >= downwardCount;
    const localIdx = isFeedback ? i - downwardCount : i;
    const groupTotal = isFeedback
      ? Math.max(1, preset.hpgMoteCount - downwardCount)
      : Math.max(1, downwardCount);
    const sideParity = localIdx % 2;
    const curveIndex = isFeedback ? 2 + sideParity : sideParity;

    const phaseOffset = (localIdx / groupTotal + sideParity * 0.19) % 1;
    const speedMultiplier = isFeedback
      ? 0.74 + ((i * 7) % 5) * 0.08
      : 0.88 + ((i * 11) % 5) * 0.08;
    const baseScale = isFeedback
      ? 0.0022 + ((i * 5) % 4) * 0.00035
      : 0.0026 + ((i * 13) % 4) * 0.00045;

    const record: HpgMoteRecord = {
      curveIndex,
      isFeedback,
      phaseOffset,
      speedMultiplier,
      baseScale,
      swirlFreq: 2.3 + ((i * 3) % 5) * 0.45,
      swirlAmp: isFeedback ? 0.003 : 0.0027,
      colorMix: ((i * 17) % 10) / 9,
    };
    hpgMotes.push(record);

    hpgCurves[curveIndex].getPointAt(phaseOffset, SCRATCH_VEC3);
    _dummyQuat.identity();
    _dummyScale.setScalar(baseScale);
    _dummyMatrix.compose(SCRATCH_VEC3, _dummyQuat, _dummyScale);
    hpgInstancedMesh.setMatrixAt(i, _dummyMatrix);

    SCRATCH_COLOR.copy(
      isFeedback ? FEMALE_HPG_FEEDBACK_PINK : FEMALE_HPG_ROSE,
    ).lerp(
      isFeedback ? FEMALE_HPG_ROSE : FEMALE_HPG_VIOLET,
      record.colorMix,
    );
    hpgInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }

  hpgInstancedMesh.instanceMatrix.needsUpdate = true;
  if (hpgInstancedMesh.instanceColor) {
    hpgInstancedMesh.instanceColor.needsUpdate = true;
  }

  const refs: FemaleReproductiveRefs = {
    kind: 'female',
    elapsed: 0,
    hpgClock: 0,
    feedbackClock: 0,
    ovulationClock: 0,
    visualEstrogenNorm: 0.76,
    visualProgesteroneNorm: 0.45,
    visualDeficitNorm: 0.0,
    visualArrestNorm: 0.0,
    follicularWeight: 1.0,
    ovulatoryWeight: 0.0,
    lutealWeight: 0.0,
    uterusPivot,
    endometriumPivot,
    leftOvaryPivot,
    rightOvaryPivot,
    dominantFolliclePivot,
    secondaryFolliclePivot,
    ovulationOrbPivot,
    ovulationPath,
    uterusMat,
    endometriumMat,
    tubeMat,
    fimbriaeMat,
    ovaryMat,
    ovaryCoreMat,
    dominantFollicleMat,
    dominantFollicleCoreMat,
    secondaryFollicleMat,
    ovulationCoreMat,
    ovulationHaloMat,
    arteryMat,
    veinMat,
    ligamentMat,
    hpgGuideMat,
    hpgMoteMat,
    hpgInstancedMesh,
    hpgCurves,
    hpgMotes,
  };
  root.userData.reproRefs = refs;

  freezeStaticTransforms(root);
  return root;
}

/**
 * Phase 48 & 49 — System 11 (Reproductive Macro):
 * - When `sex === 'male'`: builds the Phase 48 bioluminescent male pelvic reproductive
 *   model below the urinary bladder with paired gonadal vessels and live HPG signaling.
 * - When `sex === 'female'`: builds the Phase 49 bioluminescent female pelvic reproductive
 *   model (uterus & endometrial lining, arched fallopian tubes with flared fimbriae,
 *   paired almond ovaries with maturing follicle/corpus luteum, ovarian vessels, and
 *   live pituitary–ovarian HPG axis signaling) behind and superior to the urinary bladder.
 */
export function buildReproductiveMacro(
  quality: GraphicsQuality,
  sex: AnatomySex,
): THREE.Group {
  const root = new THREE.Group();
  root.name = `ReproductiveMacroGroup_${sex}`;
  root.userData.systemId = 'reproductive';
  root.userData.sex = sex;
  root.position.y = BODY_GROUND_OFFSET_Y;

  if (sex === 'female') {
    return buildFemaleReproductiveMacro(root, quality);
  }

  const preset = QUALITY_PRESETS[quality];
  const s = MALE_REPRO_SPEC;

  // =========================================================================
  // 1. PROSTATE GLAND & PAIRED SEMINAL VESICLES ('prostate_gland')
  // =========================================================================
  const prostateGroup = new THREE.Group();
  prostateGroup.name = 'MaleProstateAndSeminalVesiclesGroup';
  prostateGroup.userData.anatomyId = 'prostate_gland';
  root.add(prostateGroup);

  const prostatePivot = new THREE.Group();
  prostatePivot.name = 'ProstateGlandPivot';
  prostatePivot.userData.anatomyId = 'prostate_gland';
  prostatePivot.userData.isDynamic = true;
  prostatePivot.position.set(0, s.prostateY, s.prostateZ);
  prostateGroup.add(prostatePivot);

  const prostateMat = new THREE.MeshPhysicalMaterial({
    color: PROSTATE_BASE_COLOR.clone(),
    emissive: PROSTATE_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.58,
    roughness: 0.22,
    metalness: 0.05,
    clearcoat: 0.88,
    clearcoatRoughness: 0.14,
    sheen: 0.72,
    sheenRoughness: 0.26,
    sheenColor: PROSTATE_CORE_COLOR.clone(),
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  prostateMat.userData = { lodBaseOpacity: 0.78, lodSolidDepthWrite: false };

  const prostateCoreMat = new THREE.MeshStandardMaterial({
    color: PROSTATE_CORE_COLOR.clone(),
    emissive: PROSTATE_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.86,
    roughness: 0.48,
    metalness: 0.03,
    transparent: true,
    opacity: 0.64,
    depthWrite: false,
  });
  prostateCoreMat.userData = { lodBaseOpacity: 0.64, lodSolidDepthWrite: false };

  const vesicleMat = new THREE.MeshPhysicalMaterial({
    color: VESICLE_BASE_COLOR.clone(),
    emissive: VESICLE_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.62,
    roughness: 0.28,
    metalness: 0.05,
    clearcoat: 0.82,
    clearcoatRoughness: 0.18,
    sheen: 0.66,
    sheenRoughness: 0.28,
    sheenColor: PROSTATE_CORE_COLOR.clone(),
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
  });
  vesicleMat.userData = { lodBaseOpacity: 0.82, lodSolidDepthWrite: false };

  // Walnut-shaped outer translucent prostate capsule
  const prostateGeo = createWalnutProstateGeometry(preset, 1.0);
  const prostateMesh = new THREE.Mesh(prostateGeo, prostateMat);
  prostateMesh.name = 'ProstateWalnutGland';
  prostateMesh.userData.anatomyId = 'prostate_gland';
  prostateMesh.userData.isStatic = true;
  prostateMesh.renderOrder = 3;
  prostatePivot.add(prostateMesh);

  // Subtle internal glandular / prostatic urethra hologram core
  const prostateCoreGeos: THREE.BufferGeometry[] = [];
  const innerZoneGeo = createWalnutProstateGeometry(preset, 0.52);
  innerZoneGeo.translate(0, 0.0008, -0.0004);
  prostateCoreGeos.push(innerZoneGeo);

  const prostaticUrethraCurve = createOrganicCurve([
    new THREE.Vector3(0, s.prostateHalfH * 0.96, 0.0005),
    new THREE.Vector3(0, 0.0, -0.0006),
    new THREE.Vector3(0, -s.prostateHalfH * 1.02, 0.0008),
  ]);
  prostateCoreGeos.push(
    new THREE.TubeGeometry(prostaticUrethraCurve, 10, 0.0017, 7, false),
  );
  const mergedProstateCore = mergeNormalizedGeometries(prostateCoreGeos);
  if (mergedProstateCore) {
    const coreMesh = new THREE.Mesh(mergedProstateCore, prostateCoreMat);
    coreMesh.name = 'ProstateGlandularCore';
    coreMesh.userData.anatomyId = 'prostate_gland';
    coreMesh.userData.isStatic = true;
    coreMesh.renderOrder = 2;
    prostatePivot.add(coreMesh);
  }

  // Paired lobulated Seminal Vesicles + short ejaculatory ducts entering posterior prostate base
  const vesicleGeos: THREE.BufferGeometry[] = [];
  for (const side of [1, -1] as const) {
    const ox = side * s.vesicleOriginX;
    const oy = s.vesicleOriginY - s.prostateY;
    const oz = s.vesicleOriginZ - s.prostateZ;
    const tx = side * s.vesicleTipX;
    const ty = s.vesicleTipY - s.prostateY;
    const tz = s.vesicleTipZ - s.prostateZ;

    // Lobulated saccular seminal vesicle arcing superolaterally behind bladder fundus
    const svCurve = createOrganicCurve([
      new THREE.Vector3(ox, oy, oz),
      new THREE.Vector3(lerp(ox, tx, 0.36), lerp(oy, ty, 0.34) - 0.001, lerp(oz, tz, 0.4)),
      new THREE.Vector3(lerp(ox, tx, 0.72), lerp(oy, ty, 0.72) + 0.0012, lerp(oz, tz, 0.76)),
      new THREE.Vector3(tx, ty, tz),
    ]);
    vesicleGeos.push(
      createSculptedTubeGeometry(
        svCurve,
        preset.vesicleTubularSegs,
        0.0022,
        0.0036,
        preset.vesicleRadialSegs,
        0.0014,
        7, // Distinct saccular lobulations
        0.16,
      ),
    );

    // Rounded lobulated cul-de-sac apex cap
    const tipCap = new THREE.SphereGeometry(0.0038, 10, 8);
    tipCap.scale(1.1, 0.92, 0.86);
    tipCap.translate(tx, ty, tz);
    vesicleGeos.push(tipCap);

    // Short ejaculatory duct joining vesicle base cleanly into posterior-superior prostate
    const ejacCurve = createOrganicCurve([
      new THREE.Vector3(ox, oy, oz),
      new THREE.Vector3(side * 0.0026, oy * 0.45, oz * 0.55),
      new THREE.Vector3(side * 0.0008, -0.0008, -0.0006),
    ]);
    vesicleGeos.push(
      new THREE.TubeGeometry(ejacCurve, 8, 0.0014, 6, false),
    );
  }

  const mergedVesicles = mergeNormalizedGeometries(vesicleGeos);
  if (mergedVesicles) {
    const vesicleMesh = new THREE.Mesh(mergedVesicles, vesicleMat);
    vesicleMesh.name = 'PairedSeminalVesicles';
    vesicleMesh.userData.anatomyId = 'prostate_gland';
    vesicleMesh.userData.isStatic = true;
    vesicleMesh.renderOrder = 3;
    prostatePivot.add(vesicleMesh);
  }

  // =========================================================================
  // 2. PAIRED TESTES & COMMA-SHAPED EPIDIDYMIS ('male_gonads')
  // =========================================================================
  const gonadsGroup = new THREE.Group();
  gonadsGroup.name = 'MaleGonadsGroup';
  gonadsGroup.userData.anatomyId = 'male_gonads';
  root.add(gonadsGroup);

  const testisMat = new THREE.MeshPhysicalMaterial({
    color: TESTIS_BASE_COLOR.clone(),
    emissive: TESTIS_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.64,
    roughness: 0.2,
    metalness: 0.04,
    clearcoat: 0.92,
    clearcoatRoughness: 0.12,
    sheen: 0.78,
    sheenRoughness: 0.22,
    sheenColor: TESTIS_CORE_COLOR.clone(),
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
  });
  testisMat.userData = { lodBaseOpacity: 0.84, lodSolidDepthWrite: false };

  const testisCoreMat = new THREE.MeshStandardMaterial({
    color: TESTIS_CORE_COLOR.clone(),
    emissive: TESTIS_BASE_COLOR.clone(),
    emissiveIntensity: 0.92,
    roughness: 0.46,
    metalness: 0.02,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  testisCoreMat.userData = { lodBaseOpacity: 0.68, lodSolidDepthWrite: false };

  const epididymisMat = new THREE.MeshPhysicalMaterial({
    color: EPIDIDYMIS_BASE_COLOR.clone(),
    emissive: EPIDIDYMIS_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.7,
    roughness: 0.34,
    metalness: 0.05,
    clearcoat: 0.76,
    clearcoatRoughness: 0.2,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  epididymisMat.userData = { lodBaseOpacity: 0.88, lodSolidDepthWrite: false };

  const sharedTestisGeo = createOvoidTestisGeometry(preset, 1.0);
  const sharedTestisCoreGeo = createOvoidTestisGeometry(preset, 0.58);

  const buildGonadUnit = (side: 1 | -1): THREE.Group => {
    const isLeft = side === 1;
    const pivot = new THREE.Group();
    pivot.name = isLeft ? 'LeftTestisEpididymisPivot' : 'RightTestisEpididymisPivot';
    pivot.userData.anatomyId = 'male_gonads';
    pivot.userData.isDynamic = true;
    pivot.position.set(
      side * s.testisX,
      isLeft ? s.leftTestisY : s.rightTestisY,
      s.testisZ,
    );
    // Natural slight anatomical suspension obliquity: superior pole inclined forward & gently outward
    pivot.rotation.set(0.18, -side * 0.12, -side * 0.09);

    const testisMesh = new THREE.Mesh(sharedTestisGeo, testisMat);
    testisMesh.name = isLeft ? 'LeftTestisOvoid' : 'RightTestisOvoid';
    testisMesh.userData.anatomyId = 'male_gonads';
    testisMesh.userData.isStatic = true;
    testisMesh.renderOrder = 3;
    pivot.add(testisMesh);

    // Translucent seminiferous-tubule inner vitality core
    const coreMesh = new THREE.Mesh(sharedTestisCoreGeo, testisCoreMat);
    coreMesh.name = isLeft ? 'LeftTestisVitalityCore' : 'RightTestisVitalityCore';
    coreMesh.userData.anatomyId = 'male_gonads';
    coreMesh.userData.isStatic = true;
    coreMesh.renderOrder = 2;
    pivot.add(coreMesh);

    // Distinct comma-shaped epididymis cap curving along posterior-superior border
    const epiGeo = createEpididymisGeometry(preset, side);
    if (epiGeo) {
      const epiMesh = new THREE.Mesh(epiGeo, epididymisMat);
      epiMesh.name = isLeft ? 'LeftEpididymisCap' : 'RightEpididymisCap';
      epiMesh.userData.anatomyId = 'male_gonads';
      epiMesh.userData.isStatic = true;
      epiMesh.renderOrder = 4;
      pivot.add(epiMesh);
    }

    return pivot;
  };

  const leftGonadPivot = buildGonadUnit(1);
  const rightGonadPivot = buildGonadUnit(-1);
  gonadsGroup.add(leftGonadPivot, rightGonadPivot);

  // =========================================================================
  // 3. VAS DEFERENS & PAIRED GONADAL VESSELS ('vas_deferens')
  // =========================================================================
  const ductsGroup = new THREE.Group();
  ductsGroup.name = 'MaleVasDeferensAndGonadalVesselsGroup';
  ductsGroup.userData.anatomyId = 'vas_deferens';
  root.add(ductsGroup);

  const vasMat = new THREE.MeshPhysicalMaterial({
    color: VAS_BASE_COLOR.clone(),
    emissive: VAS_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.62,
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 0.84,
    clearcoatRoughness: 0.15,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
  });
  vasMat.userData = { lodBaseOpacity: 0.86, lodSolidDepthWrite: false };

  const arteryMat = new THREE.MeshPhysicalMaterial({
    color: GONADAL_ARTERY_COLOR.clone(),
    emissive: GONADAL_ARTERY_EMISSIVE.clone(),
    emissiveIntensity: 0.56,
    roughness: 0.28,
    metalness: 0.06,
    clearcoat: 0.74,
    transparent: true,
    opacity: 0.74,
    depthWrite: false,
  });
  arteryMat.userData = { lodBaseOpacity: 0.74, lodSolidDepthWrite: false };

  const veinMat = new THREE.MeshPhysicalMaterial({
    color: GONADAL_VEIN_COLOR.clone(),
    emissive: GONADAL_VEIN_EMISSIVE.clone(),
    emissiveIntensity: 0.52,
    roughness: 0.3,
    metalness: 0.05,
    clearcoat: 0.7,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
  });
  veinMat.userData = { lodBaseOpacity: 0.7, lodSolidDepthWrite: false };

  const vasGeos: THREE.BufferGeometry[] = [];
  const arteryGeos: THREE.BufferGeometry[] = [];
  const veinGeos: THREE.BufferGeometry[] = [];

  for (const side of [1, -1] as const) {
    const isLeft = side === 1;
    const ty = isLeft ? s.leftTestisY : s.rightTestisY;

    // A. Paired Vas Deferens (Epididymis tail -> Spermatic cord -> Superior-lateral inguinal arc
    //    -> Over pelvic brim cleanly clear of pubic bone -> Posterior bladder loop -> Ampulla -> Prostate junction)
    const vasCurve = createOrganicCurve([
      new THREE.Vector3(side * (s.testisX + 0.0028), ty - 0.0095, s.testisZ - 0.011),
      new THREE.Vector3(side * (s.testisX + 0.0045), ty + 0.011, s.testisZ - 0.007),
      new THREE.Vector3(side * 0.023, 0.794, 0.041),
      // Graceful inguinal canal sweep clearing superior pubic ramus & pubic symphysis (y=0.826, z=0.056)
      new THREE.Vector3(side * 0.039, 0.846, 0.046),
      // High arch over pelvic brim & iliac vessels
      new THREE.Vector3(side * 0.045, 0.863, 0.023),
      // Descending posteromedially behind urinary bladder dome
      new THREE.Vector3(side * 0.034, 0.854, 0.003),
      new THREE.Vector3(side * 0.017, 0.833, 0.003),
      // Ampulla medial to seminal vesicle descending to ejaculatory junction
      new THREE.Vector3(side * 0.0072, 0.816, 0.0095),
      new THREE.Vector3(side * 0.0044, 0.8075, 0.013),
    ]);

    // Sculpt smooth slender vas deferens with subtle terminal ampullary widening (u = 0.82..0.94)
    const vasGeo = new THREE.TubeGeometry(
      vasCurve,
      preset.vasTubularSegs,
      s.vasRadius,
      preset.vasRadialSegs,
      false,
    );
    const vPos = vasGeo.attributes.position;
    const ringVerts = preset.vasRadialSegs + 1;
    const rings = preset.vasTubularSegs + 1;
    const cPt = new THREE.Vector3();
    for (let rIdx = 0; rIdx < rings; rIdx += 1) {
      const u = rIdx / preset.vasTubularSegs;
      vasCurve.getPointAt(u, cPt);
      const ampullaSwell = 1.0 + 0.42 * Math.exp(-(((u - 0.88) / 0.085) ** 2));
      const endTaper = 1.0 - 0.2 * smoothstep(0.94, 1.0, u);
      const rScale = ampullaSwell * endTaper;
      for (let k = 0; k < ringVerts; k += 1) {
        const idx = rIdx * ringVerts + k;
        vPos.setXYZ(
          idx,
          cPt.x + (vPos.getX(idx) - cPt.x) * rScale,
          cPt.y + (vPos.getY(idx) - cPt.y) * rScale,
          cPt.z + (vPos.getZ(idx) - cPt.z) * rScale,
        );
      }
    }
    vPos.needsUpdate = true;
    vasGeo.computeVertexNormals();
    vasGeos.push(vasGeo);

    // B. Delicate Paired Testicular Artery (Abdominal aorta below renal arteries -> retroperitoneal sweep -> testis)
    const arteryCurve = createOrganicCurve([
      new THREE.Vector3(s.aortaX + side * 0.003, 0.992, s.lumbarZ + 0.003),
      new THREE.Vector3(side * 0.025, 0.938, -0.002),
      new THREE.Vector3(side * 0.039, 0.884, 0.018),
      new THREE.Vector3(side * 0.038, 0.844, 0.043),
      new THREE.Vector3(side * 0.021, 0.794, 0.039),
      new THREE.Vector3(side * (s.testisX + 0.001), ty + 0.015, s.testisZ - 0.002),
    ]);
    arteryGeos.push(
      createSculptedTubeGeometry(
        arteryCurve,
        preset.vesselTubularSegs,
        s.arteryRadius * 1.15,
        s.arteryRadius * 0.82,
        preset.vesselRadialSegs,
      ),
    );

    // C. Delicate Paired Testicular Vein (draining superiorly: right -> IVC, left -> left renal vein region)
    const veinTopAnchor = isLeft
      ? new THREE.Vector3(0.028, 1.035, s.lumbarZ + 0.002) // Left gonadal vein drains toward left renal vein
      : new THREE.Vector3(s.ivcX - 0.003, 0.986, s.lumbarZ + 0.004); // Right gonadal vein drains directly into IVC
    const veinCurve = createOrganicCurve([
      veinTopAnchor,
      new THREE.Vector3(side * 0.029, 0.934, 0.001),
      new THREE.Vector3(side * 0.042, 0.882, 0.022),
      new THREE.Vector3(side * 0.041, 0.843, 0.045),
      new THREE.Vector3(side * 0.025, 0.792, 0.041),
      new THREE.Vector3(side * (s.testisX + 0.0022), ty + 0.014, s.testisZ + 0.001),
    ]);
    veinGeos.push(
      createSculptedTubeGeometry(
        veinCurve,
        preset.vesselTubularSegs,
        s.veinRadius * 1.12,
        s.veinRadius * 0.84,
        preset.vesselRadialSegs,
      ),
    );
  }

  const mergedVas = mergeNormalizedGeometries(vasGeos);
  if (mergedVas) {
    const vasMesh = new THREE.Mesh(mergedVas, vasMat);
    vasMesh.name = 'BilateralVasDeferensDucts';
    vasMesh.userData.anatomyId = 'vas_deferens';
    vasMesh.userData.isStatic = true;
    vasMesh.renderOrder = 3;
    ductsGroup.add(vasMesh);
  }

  const mergedArteries = mergeNormalizedGeometries(arteryGeos);
  if (mergedArteries) {
    const arteryMesh = new THREE.Mesh(mergedArteries, arteryMat);
    arteryMesh.name = 'PairedTesticularArteries';
    arteryMesh.userData.anatomyId = 'vas_deferens';
    arteryMesh.userData.isStatic = true;
    arteryMesh.renderOrder = 2;
    ductsGroup.add(arteryMesh);
  }

  const mergedVeins = mergeNormalizedGeometries(veinGeos);
  if (mergedVeins) {
    const veinMesh = new THREE.Mesh(mergedVeins, veinMat);
    veinMesh.name = 'PairedTesticularVeins';
    veinMesh.userData.anatomyId = 'vas_deferens';
    veinMesh.userData.isStatic = true;
    veinMesh.renderOrder = 2;
    ductsGroup.add(veinMesh);
  }

  // =========================================================================
  // 4. LIVE PITUITARY–GONADAL (HPG) AXIS PULSES (InstancedMesh)
  // =========================================================================
  const hpgGroup = new THREE.Group();
  hpgGroup.name = 'MaleHpgAxisSignalingGroup';
  hpgGroup.userData.anatomyId = 'male_gonads';
  root.add(hpgGroup);

  const pitStart = new THREE.Vector3(0, s.pituitaryY - 0.003, s.pituitaryZ);

  // Curves 0 & 1: Downward Pituitary LH / FSH signaling motes to Left (+1) & Right (-1) Testes
  const buildHpgDownCurve = (side: 1 | -1): THREE.CatmullRomCurve3 => {
    const ty = side === 1 ? s.leftTestisY : s.rightTestisY;
    return createOrganicCurve([
      pitStart,
      new THREE.Vector3(side * 0.004, 1.485, 0.012),
      new THREE.Vector3(side * 0.006, 1.265, 0.004),
      new THREE.Vector3(s.aortaX + side * 0.003, 1.025, s.lumbarZ + 0.003),
      new THREE.Vector3(side * 0.025, 0.925, 0.002),
      new THREE.Vector3(side * 0.036, 0.858, 0.034),
      new THREE.Vector3(side * 0.021, 0.794, 0.038),
      new THREE.Vector3(side * s.testisX, ty + 0.006, s.testisZ),
    ]);
  };

  // Curves 2 & 3: Upward Testosterone negative-feedback shimmer rising from Gonads back toward Pituitary
  const buildHpgFeedbackCurve = (side: 1 | -1): THREE.CatmullRomCurve3 => {
    const ty = side === 1 ? s.leftTestisY : s.rightTestisY;
    return createOrganicCurve([
      new THREE.Vector3(side * s.testisX, ty + 0.008, s.testisZ + 0.002),
      new THREE.Vector3(side * 0.024, 0.796, 0.04),
      new THREE.Vector3(side * 0.039, 0.858, 0.032),
      new THREE.Vector3(side * 0.028, 0.935, 0.003),
      new THREE.Vector3(s.ivcX + side * 0.005, 1.045, s.lumbarZ + 0.005),
      new THREE.Vector3(-side * 0.004, 1.28, 0.006),
      new THREE.Vector3(-side * 0.003, 1.495, 0.014),
      pitStart,
    ]);
  };

  const hpgDownLeftCurve = buildHpgDownCurve(1);
  const hpgDownRightCurve = buildHpgDownCurve(-1);
  const hpgUpLeftCurve = buildHpgFeedbackCurve(1);
  const hpgUpRightCurve = buildHpgFeedbackCurve(-1);

  const hpgCurves: THREE.CatmullRomCurve3[] = [
    hpgDownLeftCurve,
    hpgDownRightCurve,
    hpgUpLeftCurve,
    hpgUpRightCurve,
  ];

  // Ultra-delicate central HPG axis holographic guide filament (very low opacity so zero visual clutter)
  const hpgGuideMat = new THREE.MeshPhysicalMaterial({
    color: HPG_LH_FSH_INDIGO.clone(),
    emissive: HPG_LH_FSH_CYAN.clone(),
    emissiveIntensity: 0.72,
    roughness: 0.25,
    metalness: 0.04,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  });
  hpgGuideMat.userData = { lodBaseOpacity: 0.14, lodSolidDepthWrite: false };

  const centralHpgGuideCurve = createOrganicCurve([
    pitStart,
    new THREE.Vector3(0.0, 1.48, 0.012),
    new THREE.Vector3(0.003, 1.25, 0.003),
    new THREE.Vector3(0.002, 1.01, s.lumbarZ + 0.003),
    new THREE.Vector3(0.0, 0.89, 0.006),
  ]);
  const guideGeo = new THREE.TubeGeometry(
    centralHpgGuideCurve,
    preset.vesselTubularSegs,
    0.00095,
    5,
    false,
  );
  const guideMesh = new THREE.Mesh(guideGeo, hpgGuideMat);
  guideMesh.name = 'HpgCentralAxisGuideFilament';
  guideMesh.userData.anatomyId = 'male_gonads';
  guideMesh.userData.isStatic = true;
  guideMesh.renderOrder = 2;
  hpgGroup.add(guideMesh);

  // InstancedMesh for LH/FSH downward motes & testosterone feedback shimmer
  const hpgMoteMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ffffff'),
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  hpgMoteMat.userData = { lodBaseOpacity: 0.88, lodSolidDepthWrite: false };

  const moteGeo = new THREE.SphereGeometry(1, 8, 6);
  const hpgInstancedMesh = new THREE.InstancedMesh(
    moteGeo,
    hpgMoteMat,
    preset.hpgMoteCount,
  );
  hpgInstancedMesh.name = 'HpgHormonalSignalingMotes';
  hpgInstancedMesh.userData.anatomyId = 'male_gonads';
  hpgInstancedMesh.userData.isDynamic = true;
  hpgInstancedMesh.frustumCulled = false;
  hpgInstancedMesh.renderOrder = 5;
  hpgGroup.add(hpgInstancedMesh);

  const hpgMotes: HpgMoteRecord[] = [];
  const downwardCount = Math.round(preset.hpgMoteCount * 0.68);

  for (let i = 0; i < preset.hpgMoteCount; i += 1) {
    const isFeedback = i >= downwardCount;
    const localIdx = isFeedback ? i - downwardCount : i;
    const groupTotal = isFeedback
      ? Math.max(1, preset.hpgMoteCount - downwardCount)
      : Math.max(1, downwardCount);
    const sideParity = localIdx % 2;
    const curveIndex = isFeedback ? 2 + sideParity : sideParity;

    // Golden-ratio staggered phase distribution for organic continuous shimmer
    const phaseOffset = (localIdx / groupTotal + sideParity * 0.17) % 1;
    const speedMultiplier = isFeedback
      ? 0.72 + ((i * 7) % 5) * 0.08
      : 0.86 + ((i * 11) % 5) * 0.08;
    const baseScale = isFeedback
      ? 0.0022 + ((i * 5) % 4) * 0.00035
      : 0.0026 + ((i * 13) % 4) * 0.00045;

    const record: HpgMoteRecord = {
      curveIndex,
      isFeedback,
      phaseOffset,
      speedMultiplier,
      baseScale,
      swirlFreq: 2.2 + ((i * 3) % 5) * 0.45,
      swirlAmp: isFeedback ? 0.0032 : 0.0028,
      colorMix: ((i * 17) % 10) / 9,
    };
    hpgMotes.push(record);

    hpgCurves[curveIndex].getPointAt(phaseOffset, SCRATCH_VEC3);
    _dummyQuat.identity();
    _dummyScale.setScalar(baseScale);
    _dummyMatrix.compose(SCRATCH_VEC3, _dummyQuat, _dummyScale);
    hpgInstancedMesh.setMatrixAt(i, _dummyMatrix);

    SCRATCH_COLOR.copy(
      isFeedback ? HPG_TESTOSTERONE_FEEDBACK_CYAN : HPG_LH_FSH_INDIGO,
    ).lerp(
      isFeedback ? HPG_TESTOSTERONE_FEEDBACK_GOLD : HPG_LH_FSH_CYAN,
      record.colorMix,
    );
    hpgInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }

  hpgInstancedMesh.instanceMatrix.needsUpdate = true;
  if (hpgInstancedMesh.instanceColor) {
    hpgInstancedMesh.instanceColor.needsUpdate = true;
  }

  const refs: MaleReproductiveRefs = {
    kind: 'male',
    elapsed: 0,
    hpgClock: 0,
    feedbackClock: 0,
    visualTestosteroneNorm: 1.0,
    visualDeficitNorm: 0.0,
    visualArrestNorm: 0.0,
    prostatePivot,
    leftGonadPivot,
    rightGonadPivot,
    prostateMat,
    prostateCoreMat,
    vesicleMat,
    testisMat,
    testisCoreMat,
    epididymisMat,
    vasMat,
    arteryMat,
    veinMat,
    hpgGuideMat,
    hpgMoteMat,
    hpgInstancedMesh,
    hpgCurves,
    hpgMotes,
  };
  root.userData.reproRefs = refs;

  freezeStaticTransforms(root);
  return root;
}

/**
 * Per-frame zero-GC update for Female Reproductive Macro (Phase 49):
 * Live hormonal cycle visualization across 'follicular', 'ovulatory', and 'luteal'
 * phases, coupled to `estrogenLevel`, `progesteroneLevel`, `femaleCyclePhase`,
 * hormone deficit dimming, cardiac arrest halt, and crisp organ selection highlights.
 */
function updateFemaleReproductiveMacro(
  refs: FemaleReproductiveRefs,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null,
): void {
  const safeDt = Math.min(Math.max(dt, 0), 0.1);
  const isArrest =
    physiologyEngine.status === 'arrest' ||
    physiologyEngine.ecgRhythm === 'arrest';

  if (!isArrest) {
    refs.elapsed += safeDt;
  }

  const rawEstrogen = physiologyEngine.estrogenLevel;
  const rawProgesterone = physiologyEngine.progesteroneLevel;
  const phase = physiologyEngine.femaleCyclePhase;

  const targetEstrogenNorm = isArrest ? 0.0 : clamp01(rawEstrogen / 94);
  const targetProgesteroneNorm = isArrest ? 0.0 : clamp01(rawProgesterone / 88);
  const targetDeficitNorm = isArrest
    ? 0.0
    : clamp01((44 - rawEstrogen) / 24) * clamp01((28 - rawProgesterone) / 13);
  const targetArrestNorm = isArrest ? 1.0 : 0.0;

  const targetFollicular = phase === 'follicular' ? 1.0 : 0.0;
  const targetOvulatory = phase === 'ovulatory' ? 1.0 : 0.0;
  const targetLuteal = phase === 'luteal' ? 1.0 : 0.0;

  if (safeDt > 0) {
    refs.visualEstrogenNorm = THREE.MathUtils.damp(
      refs.visualEstrogenNorm,
      targetEstrogenNorm,
      4.5,
      safeDt,
    );
    refs.visualProgesteroneNorm = THREE.MathUtils.damp(
      refs.visualProgesteroneNorm,
      targetProgesteroneNorm,
      4.5,
      safeDt,
    );
    refs.visualDeficitNorm = THREE.MathUtils.damp(
      refs.visualDeficitNorm,
      targetDeficitNorm,
      4.4,
      safeDt,
    );
    refs.visualArrestNorm = THREE.MathUtils.damp(
      refs.visualArrestNorm,
      targetArrestNorm,
      3.8,
      safeDt,
    );
    refs.follicularWeight = THREE.MathUtils.damp(
      refs.follicularWeight,
      targetFollicular,
      4.6,
      safeDt,
    );
    refs.ovulatoryWeight = THREE.MathUtils.damp(
      refs.ovulatoryWeight,
      targetOvulatory,
      4.6,
      safeDt,
    );
    refs.lutealWeight = THREE.MathUtils.damp(
      refs.lutealWeight,
      targetLuteal,
      4.6,
      safeDt,
    );
  } else {
    refs.visualEstrogenNorm = targetEstrogenNorm;
    refs.visualProgesteroneNorm = targetProgesteroneNorm;
    refs.visualDeficitNorm = targetDeficitNorm;
    refs.visualArrestNorm = targetArrestNorm;
    refs.follicularWeight = targetFollicular;
    refs.ovulatoryWeight = targetOvulatory;
    refs.lutealWeight = targetLuteal;
  }

  const e2Norm = refs.visualEstrogenNorm;
  const p4Norm = refs.visualProgesteroneNorm;
  const deficitNorm = refs.visualDeficitNorm;
  const arrestNorm = refs.visualArrestNorm;
  const follW = refs.follicularWeight;
  const ovulW = refs.ovulatoryWeight;
  const lutealW = refs.lutealWeight;
  const hormoneActivity = Math.max(e2Norm, p4Norm);
  const colorBlend = safeDt > 0 ? 1 - Math.exp(-8.5 * safeDt) : 1;

  // Halt clocks cleanly during arrest; surge during ovulatory; slow visibly during deficit
  if (!isArrest) {
    const surgeBoost = 1.0 + 0.72 * ovulW;
    const hpgRate =
      lerp(0.21, 0.064, deficitNorm) *
      (0.45 + 0.55 * hormoneActivity) *
      surgeBoost;
    const feedbackRate =
      lerp(0.18, 0.048, deficitNorm) *
      (0.32 + 0.68 * hormoneActivity) *
      (1.0 + 0.45 * ovulW);
    refs.hpgClock += safeDt * hpgRate;
    refs.feedbackClock += safeDt * feedbackRate;

    if (ovulW > 0.02) {
      refs.ovulationClock =
        (refs.ovulationClock + safeDt * lerp(0.18, 0.06, deficitNorm)) % 1.0;
    }
  }

  const effectivePulse = isArrest ? 0 : pulse;
  const calmWave = 0.5 + 0.5 * Math.sin(refs.elapsed * (2.2 + e2Norm * 1.1));
  const surgeWave = 0.5 + 0.5 * Math.sin(refs.elapsed * (4.6 + ovulW * 2.2));
  const folliclePulse =
    0.5 + 0.5 * Math.sin(refs.elapsed * (2.8 + e2Norm * 1.5 + ovulW * 1.4));

  const wholeSelected = selectedAnatomyId === 'reproductive';
  const uterusSelected =
    selectedAnatomyId === 'uterus' ||
    selectedAnatomyId === 'progesterone_hormone';
  const ovariesSelected =
    selectedAnatomyId === 'ovaries' ||
    selectedAnatomyId === 'estrogen_hormone';
  const tubesSelected = selectedAnatomyId === 'fallopian_tubes';

  // =========================================================================
  // 1. UTERUS & INNER ENDOMETRIAL LINING CORE ('uterus')
  // =========================================================================
  const uterusScale = isArrest
    ? 0.994
    : 1.0 +
      effectivePulse * 0.012 * (0.45 + 0.55 * hormoneActivity) +
      calmWave * 0.012 * hormoneActivity +
      lutealW * 0.02 * p4Norm +
      (uterusSelected ? 0.04 : 0);
  refs.uterusPivot.scale.setScalar(uterusScale);

  // Inner endometrial lining: thin-moderate in follicular, smoothly thickens up to 1.22x in luteal proportional to progesteroneLevel
  const follicularEndoScale = lerp(0.86, 0.96, e2Norm);
  const ovulatoryEndoScale = lerp(0.95, 1.04, e2Norm);
  const lutealEndoScale = lerp(0.96, 1.22, p4Norm);
  const endoTargetScale =
    (follicularEndoScale * follW +
      ovulatoryEndoScale * ovulW +
      lutealEndoScale * lutealW) *
      lerp(1.0, 0.84, deficitNorm) +
    calmWave * 0.014 * (1 - arrestNorm);
  refs.endometriumPivot.scale.set(
    endoTargetScale,
    lerp(1.0, endoTargetScale, 0.65),
    endoTargetScale * lerp(1.0, 1.06, lutealW * p4Norm),
  );

  // Outer myometrium color & glow
  SCRATCH_COLOR.copy(UTERUS_BASE_COLOR);
  _emissiveScratch.copy(UTERUS_EMISSIVE_COLOR).lerp(UTERUS_BASE_COLOR, 0.32 * calmWave);
  if (ovulW > 0.01) {
    SCRATCH_COLOR.lerp(FIMBRIAE_BASE_COLOR, ovulW * 0.35);
    _emissiveScratch.lerp(FEMALE_HPG_OVULATORY_GOLD, ovulW * 0.22 * surgeWave);
  }
  if (lutealW > 0.01) {
    SCRATCH_COLOR.lerp(UTERUS_LUTEAL_WARM_COLOR, lutealW * 0.42 * p4Norm);
    _emissiveScratch.lerp(ENDOMETRIUM_LUTEAL_GOLD_COLOR, lutealW * 0.28 * p4Norm);
  }
  if (deficitNorm > 0.01) {
    SCRATCH_COLOR.lerp(FEMALE_DEFICIT_SLATE, deficitNorm * 0.52);
    _emissiveScratch.lerp(FEMALE_DEFICIT_SLATE, deficitNorm * 0.62);
  }
  if (arrestNorm > 0.01) {
    SCRATCH_COLOR.lerp(HPG_ARREST_SLATE, arrestNorm * 0.64);
    _emissiveScratch.lerp(HPG_ARREST_SLATE, arrestNorm * 0.74);
  }

  let uterusEmissive = lerp(
    (0.36 +
      0.26 * e2Norm +
      0.24 * lutealW * p4Norm +
      0.2 * ovulW * surgeWave +
      calmWave * 0.14 +
      effectivePulse * 0.1) *
      lerp(1.0, 0.4, deficitNorm),
    0.13,
    arrestNorm,
  );
  if (selectedAnatomyId === 'uterus') {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.34);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.68);
    uterusEmissive = Math.max(uterusEmissive + 0.46, 1.36 + effectivePulse * 0.2);
  } else if (uterusSelected || wholeSelected) {
    _emissiveScratch.lerp(SELECTION_CYAN_COLOR, 0.32);
    uterusEmissive += 0.24;
  }

  refs.uterusMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.uterusMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.uterusMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.uterusMat.emissiveIntensity, uterusEmissive, 8.5, safeDt)
      : uterusEmissive;

  // Inner endometrial lining core color & warm luteal glow
  SCRATCH_COLOR.copy(ENDOMETRIUM_BASE_COLOR);
  _emissiveScratch.copy(ENDOMETRIUM_EMISSIVE_COLOR);
  if (lutealW > 0.01) {
    SCRATCH_COLOR.lerp(ENDOMETRIUM_LUTEAL_ROSE_COLOR, lutealW * 0.45);
    _emissiveScratch.lerp(
      ENDOMETRIUM_LUTEAL_GOLD_COLOR,
      lutealW * (0.38 + 0.24 * p4Norm),
    );
  } else if (ovulW > 0.01) {
    _emissiveScratch.lerp(FEMALE_HPG_OVULATORY_ROSE, ovulW * 0.35);
  }
  if (deficitNorm > 0.01) {
    SCRATCH_COLOR.lerp(FEMALE_DEFICIT_SLATE, deficitNorm * 0.55);
    _emissiveScratch.lerp(FEMALE_DEFICIT_SLATE, deficitNorm * 0.65);
  }
  if (arrestNorm > 0.01) {
    SCRATCH_COLOR.lerp(HPG_ARREST_SLATE, arrestNorm * 0.68);
    _emissiveScratch.lerp(HPG_ARREST_SLATE, arrestNorm * 0.78);
  }

  let endoEmissive = lerp(
    (0.46 +
      0.28 * e2Norm +
      0.56 * lutealW * p4Norm +
      calmWave * 0.18 * (0.4 + 0.6 * hormoneActivity)) *
      lerp(1.0, 0.35, deficitNorm),
    0.14,
    arrestNorm,
  );
  if (selectedAnatomyId === 'uterus') {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.26);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.5);
    endoEmissive = Math.max(endoEmissive + 0.42, 1.48);
  }
  refs.endometriumMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.endometriumMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.endometriumMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.endometriumMat.emissiveIntensity, endoEmissive, 8.5, safeDt)
      : endoEmissive;
  refs.endometriumMat.userData.lodBaseOpacity = lerp(
    lerp(0.74, 0.92, lutealW * p4Norm) * lerp(1.0, 0.58, deficitNorm),
    0.45,
    arrestNorm,
  );

  // =========================================================================
  // 2. OVARIES, MATURING FOLLICLE / CORPUS LUTEUM & OVARIAN VESSELS ('ovaries')
  // =========================================================================
  const ovaryScale = isArrest
    ? 0.992
    : 1.0 +
      effectivePulse * 0.015 * (0.4 + 0.6 * hormoneActivity) +
      folliclePulse * 0.02 * (follW * e2Norm + ovulW) -
      deficitNorm * 0.024 +
      (selectedAnatomyId === 'ovaries' ? 0.048 : 0);
  refs.leftOvaryPivot.scale.setScalar(ovaryScale);
  refs.rightOvaryPivot.scale.setScalar(ovaryScale);

  // Dominant Follicle (grows & pulses in follicular/ovulatory -> transforms into warm amber-gold Corpus Luteum in luteal)
  const follicularGrowScale =
    lerp(0.72, 1.18, e2Norm) + folliclePulse * 0.14 * e2Norm;
  const ovulatoryPeakScale = 1.24 + surgeWave * 0.18;
  const corpusLuteumScale =
    lerp(0.98, 1.24, p4Norm) + calmWave * 0.08 * p4Norm;
  const domFollicleScale =
    (follicularGrowScale * follW +
      ovulatoryPeakScale * ovulW +
      corpusLuteumScale * lutealW) *
    lerp(1.0, 0.68, deficitNorm) *
    lerp(1.0, 0.78, arrestNorm);
  refs.dominantFolliclePivot.scale.setScalar(domFollicleScale);

  const secFollicleScale =
    lerp(0.76, 1.06, e2Norm * (0.65 + 0.35 * follW)) *
    lerp(1.0, 0.72, deficitNorm) *
    (1.0 + calmWave * 0.08 * (1 - arrestNorm));
  refs.secondaryFolliclePivot.scale.setScalar(secFollicleScale);

  // Ovary body materials
  SCRATCH_COLOR.copy(OVARY_BASE_COLOR);
  _emissiveScratch.copy(OVARY_EMISSIVE_COLOR).lerp(OVARY_GOLD_SHEEN, 0.22 * ovulW + 0.34 * lutealW);
  if (deficitNorm > 0.01) {
    SCRATCH_COLOR.lerp(FEMALE_DEFICIT_SLATE, deficitNorm * 0.56);
    _emissiveScratch.lerp(FEMALE_DEFICIT_SLATE, deficitNorm * 0.66);
  }
  if (arrestNorm > 0.01) {
    SCRATCH_COLOR.lerp(HPG_ARREST_SLATE, arrestNorm * 0.66);
    _emissiveScratch.lerp(HPG_ARREST_SLATE, arrestNorm * 0.76);
  }

  let ovaryEmissive = lerp(
    (0.36 +
      0.38 * e2Norm +
      0.32 * ovulW * surgeWave +
      0.24 * lutealW * p4Norm +
      folliclePulse * 0.18 * hormoneActivity) *
      lerp(1.0, 0.36, deficitNorm),
    0.13,
    arrestNorm,
  );
  if (selectedAnatomyId === 'ovaries') {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.34);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.68);
    ovaryEmissive = Math.max(ovaryEmissive + 0.48, 1.38 + effectivePulse * 0.22);
  } else if (ovariesSelected || wholeSelected) {
    _emissiveScratch.lerp(SELECTION_CYAN_COLOR, 0.32);
    ovaryEmissive += 0.24;
  }

  refs.ovaryMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.ovaryMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.ovaryMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.ovaryMat.emissiveIntensity, ovaryEmissive, 8.5, safeDt)
      : ovaryEmissive;

  refs.ovaryCoreMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.ovaryCoreMat.emissiveIntensity = refs.ovaryMat.emissiveIntensity * 1.18;

  // Dominant Follicle / Corpus Luteum color morph (rose-magenta -> radiant rose-gold -> warm amber-gold)
  SCRATCH_COLOR.copy(FOLLICLE_ROSE_COLOR);
  _emissiveScratch.copy(FOLLICLE_ROSE_COLOR).lerp(FOLLICLE_PEARL_COLOR, 0.35 * folliclePulse);
  if (ovulW > 0.01) {
    SCRATCH_COLOR.lerp(OVULATION_OOCYTE_CORE, ovulW * 0.55);
    _emissiveScratch.lerp(FIMBRIAE_OVULATORY_GOLD, ovulW * 0.68);
  }
  if (lutealW > 0.01) {
    SCRATCH_COLOR.lerp(CORPUS_LUTEUM_AMBER, lutealW * 0.88);
    _emissiveScratch.lerp(CORPUS_LUTEUM_GOLD, lutealW * 0.92);
  }
  if (deficitNorm > 0.01) {
    SCRATCH_COLOR.lerp(FEMALE_DEFICIT_SLATE, deficitNorm * 0.62);
    _emissiveScratch.lerp(FEMALE_DEFICIT_SLATE, deficitNorm * 0.68);
  }
  if (arrestNorm > 0.01) {
    SCRATCH_COLOR.lerp(HPG_ARREST_SLATE, arrestNorm * 0.7);
    _emissiveScratch.lerp(HPG_ARREST_SLATE, arrestNorm * 0.78);
  }
  if (selectedAnatomyId === 'ovaries') {
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.35);
  }

  const domFollicleEmissive = lerp(
    (0.68 +
      0.55 * follW * e2Norm * (0.65 + 0.35 * folliclePulse) +
      0.85 * ovulW * (0.7 + 0.3 * surgeWave) +
      0.78 * lutealW * p4Norm * (0.75 + 0.25 * calmWave)) *
      lerp(1.0, 0.32, deficitNorm),
    0.16,
    arrestNorm,
  );
  refs.dominantFollicleMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.dominantFollicleMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.dominantFollicleMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.dominantFollicleMat.emissiveIntensity,
          domFollicleEmissive,
          8.5,
          safeDt,
        )
      : domFollicleEmissive;

  refs.dominantFollicleCoreMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.dominantFollicleCoreMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.dominantFollicleCoreMat.emissiveIntensity =
    refs.dominantFollicleMat.emissiveIntensity * 1.25;

  refs.secondaryFollicleMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.secondaryFollicleMat.emissiveIntensity = ovaryEmissive * 1.08;

  // Ovarian vessels & ligaments (vibrant estrogen vascular radiance during ovulatory/high E2)
  SCRATCH_COLOR.copy(OVARIAN_ARTERY_COLOR);
  _emissiveScratch.copy(OVARIAN_ARTERY_EMISSIVE);
  if (ovulW > 0.01) {
    _emissiveScratch.lerp(FEMALE_HPG_OVULATORY_GOLD, ovulW * 0.38);
  }
  if (selectedAnatomyId === 'ovaries') {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.28);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.56);
  }
  const ovarianVesselEmissive = lerp(
    (0.46 +
      effectivePulse * 0.24 +
      0.26 * e2Norm +
      0.34 * ovulW * (0.6 + 0.4 * surgeWave) +
      (selectedAnatomyId === 'ovaries' ? 0.52 : wholeSelected ? 0.22 : 0)) *
      lerp(1.0, 0.42, deficitNorm),
    0.15,
    arrestNorm,
  );
  refs.arteryMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.arteryMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.arteryMat.emissiveIntensity = ovarianVesselEmissive;

  SCRATCH_COLOR.copy(OVARIAN_VEIN_COLOR);
  _emissiveScratch.copy(OVARIAN_VEIN_EMISSIVE);
  if (selectedAnatomyId === 'ovaries') {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.28);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.56);
  }
  refs.veinMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.veinMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.veinMat.emissiveIntensity = ovarianVesselEmissive * 0.88;

  refs.ligamentMat.emissiveIntensity = ovaryEmissive * 0.65;

  // =========================================================================
  // 3. FALLOPIAN TUBES, FLARED FIMBRIAE & OVULATORY OOCYTE GLOW ('fallopian_tubes')
  // =========================================================================
  SCRATCH_COLOR.copy(TUBE_BASE_COLOR);
  _emissiveScratch.copy(TUBE_EMISSIVE_COLOR).lerp(TUBE_CYAN_SHEEN, 0.18 + 0.24 * ovulW);
  if (deficitNorm > 0.01) {
    SCRATCH_COLOR.lerp(FEMALE_DEFICIT_SLATE, deficitNorm * 0.48);
    _emissiveScratch.lerp(FEMALE_DEFICIT_SLATE, deficitNorm * 0.58);
  }
  if (arrestNorm > 0.01) {
    SCRATCH_COLOR.lerp(HPG_ARREST_SLATE, arrestNorm * 0.62);
    _emissiveScratch.lerp(HPG_ARREST_SLATE, arrestNorm * 0.72);
  }

  let tubeEmissive = lerp(
    (0.38 +
      0.24 * e2Norm +
      0.34 * ovulW * (0.65 + 0.35 * surgeWave) +
      calmWave * 0.14) *
      lerp(1.0, 0.44, deficitNorm),
    0.14,
    arrestNorm,
  );
  if (tubesSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.36);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.74);
    tubeEmissive = Math.max(tubeEmissive + 0.5, 1.42 + effectivePulse * 0.22);
  } else if (wholeSelected) {
    _emissiveScratch.lerp(SELECTION_CYAN_COLOR, 0.32);
    tubeEmissive += 0.22;
  }

  refs.tubeMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.tubeMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.tubeMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.tubeMat.emissiveIntensity, tubeEmissive, 8.5, safeDt)
      : tubeEmissive;

  // Flared Fimbriae shimmer brightly in rose-gold-cyan during ovulatory oocyte capture
  SCRATCH_COLOR.copy(FIMBRIAE_BASE_COLOR);
  _emissiveScratch.copy(FIMBRIAE_EMISSIVE_COLOR);
  if (ovulW > 0.01) {
    SCRATCH_COLOR.lerp(FIMBRIAE_OVULATORY_GOLD, ovulW * 0.52);
    _emissiveScratch.lerp(FIMBRIAE_OVULATORY_GOLD, ovulW * 0.65);
  }
  if (deficitNorm > 0.01) {
    SCRATCH_COLOR.lerp(FEMALE_DEFICIT_SLATE, deficitNorm * 0.52);
    _emissiveScratch.lerp(FEMALE_DEFICIT_SLATE, deficitNorm * 0.6);
  }
  if (arrestNorm > 0.01) {
    SCRATCH_COLOR.lerp(HPG_ARREST_SLATE, arrestNorm * 0.64);
    _emissiveScratch.lerp(HPG_ARREST_SLATE, arrestNorm * 0.74);
  }
  let fimbriaeEmissive = tubeEmissive * (1.08 + 0.32 * ovulW);
  if (tubesSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.36);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.74);
    fimbriaeEmissive = Math.max(fimbriaeEmissive + 0.45, 1.46);
  }
  refs.fimbriaeMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.fimbriaeMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.fimbriaeMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.fimbriaeMat.emissiveIntensity, fimbriaeEmissive, 8.5, safeDt)
      : fimbriaeEmissive;

  // Ovulatory Oocyte-Release Glow traveling gently along fallopian tube fimbriae
  const ovulVisibility = ovulW * (1 - arrestNorm) * lerp(1.0, 0.35, deficitNorm);
  if (ovulVisibility > 0.01) {
    refs.ovulationOrbPivot.visible = true;
    const uOocyte = refs.ovulationClock;
    const envelope = Math.sin(uOocyte * Math.PI);
    refs.ovulationPath.getPointAt(uOocyte, SCRATCH_VEC3);
    refs.ovulationOrbPivot.position.copy(SCRATCH_VEC3);
    const orbScale =
      (0.55 + 0.65 * envelope) *
      (0.92 + 0.18 * surgeWave) *
      ovulVisibility;
    refs.ovulationOrbPivot.scale.setScalar(Math.max(0.001, orbScale));
    refs.ovulationCoreMat.userData.lodBaseOpacity = 0.96 * ovulVisibility * envelope;
    refs.ovulationHaloMat.userData.lodBaseOpacity = 0.56 * ovulVisibility * envelope;
  } else {
    refs.ovulationOrbPivot.visible = false;
    refs.ovulationOrbPivot.scale.setScalar(0.001);
    refs.ovulationCoreMat.userData.lodBaseOpacity = 0.0;
    refs.ovulationHaloMat.userData.lodBaseOpacity = 0.0;
  }

  // =========================================================================
  // 4. LIVE PITUITARY–OVARIAN (HPG) AXIS MOTES (InstancedMesh, Zero GC)
  // =========================================================================
  _emissiveScratch.copy(FEMALE_HPG_ROSE).lerp(FEMALE_HPG_VIOLET, 0.45);
  if (ovulW > 0.01) {
    _emissiveScratch.lerp(FEMALE_HPG_OVULATORY_GOLD, ovulW * 0.65);
  } else if (lutealW > 0.01) {
    _emissiveScratch.lerp(FEMALE_HPG_LUTEAL_AMBER, lutealW * 0.45);
  }
  if (deficitNorm > 0.01) {
    _emissiveScratch.lerp(FEMALE_DEFICIT_SLATE, deficitNorm * 0.6);
  }
  if (ovariesSelected || wholeSelected) {
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.52);
  }
  refs.hpgGuideMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.hpgGuideMat.emissiveIntensity = lerp(
    (0.56 +
      0.28 * calmWave * hormoneActivity +
      0.42 * ovulW * surgeWave +
      (ovariesSelected ? 0.34 : 0)) *
      lerp(1.0, 0.4, deficitNorm),
    0.14,
    arrestNorm,
  );
  refs.hpgGuideMat.userData.lodBaseOpacity = lerp(
    (0.11 +
      0.05 * hormoneActivity +
      0.07 * ovulW +
      (ovariesSelected ? 0.06 : 0)) *
      lerp(1.0, 0.42, deficitNorm),
    0.05,
    arrestNorm,
  );

  refs.hpgMoteMat.userData.lodBaseOpacity = lerp(
    lerp(0.88 + 0.08 * ovulW, 0.44, deficitNorm),
    0.24,
    arrestNorm,
  );

  _dummyQuat.identity();
  for (let i = 0; i < refs.hpgMotes.length; i += 1) {
    const mote = refs.hpgMotes[i];
    const clock = mote.isFeedback ? refs.feedbackClock : refs.hpgClock;
    const u = (mote.phaseOffset + clock * mote.speedMultiplier) % 1;
    const lifeEnvelope = Math.sin(u * Math.PI);

    const curve = refs.hpgCurves[mote.curveIndex];
    curve.getPointAt(u, SCRATCH_VEC3);
    curve.getTangentAt(u, _tangentScratch).normalize();

    _radialScratch.crossVectors(_tangentScratch, _upAxis);
    if (_radialScratch.lengthSq() < 1e-5) {
      _radialScratch.set(1, 0, 0);
    } else {
      _radialScratch.normalize();
    }

    const swirlAngle = refs.elapsed * mote.swirlFreq + mote.phaseOffset * Math.PI * 2;
    const driftAmp = mote.swirlAmp * (0.35 + 0.85 * lifeEnvelope);
    SCRATCH_VEC3.addScaledVector(_radialScratch, Math.cos(swirlAngle) * driftAmp);
    SCRATCH_VEC3.z += Math.sin(swirlAngle) * driftAmp * 0.65;

    const cycleScaleBoost = 1.0 + 0.32 * ovulW * (mote.isFeedback ? 0.85 : 1.15);
    const vitalityScale = mote.isFeedback
      ? lerp(0.34, 1.08, hormoneActivity)
      : lerp(0.52, 1.06, hormoneActivity);
    const moteScale =
      mote.baseScale *
      (0.32 + 0.88 * lifeEnvelope) *
      vitalityScale *
      cycleScaleBoost *
      lerp(1.0, 0.68, arrestNorm) *
      (ovariesSelected || wholeSelected ? 1.18 : 1.0);
    _dummyScale.setScalar(moteScale);
    _dummyMatrix.compose(SCRATCH_VEC3, _dummyQuat, _dummyScale);
    refs.hpgInstancedMesh.setMatrixAt(i, _dummyMatrix);

    // Phase-responsive HPG mote color: rose-violet (follicular), radiant rose-gold surge (ovulatory), warm amber-rose (luteal)
    if (mote.isFeedback) {
      _moteColorScratch
        .copy(FEMALE_HPG_FEEDBACK_PINK)
        .lerp(FEMALE_HPG_ROSE, mote.colorMix * 0.7 + 0.3 * calmWave);
      if (ovulW > 0.01) {
        _moteColorScratch.lerp(FEMALE_HPG_OVULATORY_GOLD, ovulW * 0.55);
      }
      if (lutealW > 0.01) {
        _moteColorScratch.lerp(FEMALE_HPG_LUTEAL_AMBER, lutealW * 0.72 * p4Norm);
      }
    } else {
      _moteColorScratch
        .copy(FEMALE_HPG_ROSE)
        .lerp(FEMALE_HPG_VIOLET, 0.25 + 0.55 * mote.colorMix + 0.2 * calmWave);
      if (ovulW > 0.01) {
        _moteColorScratch.lerp(
          FEMALE_HPG_OVULATORY_GOLD,
          ovulW * (0.55 + 0.35 * surgeWave),
        );
      } else if (lutealW > 0.01) {
        _moteColorScratch.lerp(FEMALE_HPG_LUTEAL_AMBER, lutealW * 0.35);
      }
    }

    if (deficitNorm > 0.01) {
      _moteColorScratch.lerp(
        FEMALE_DEFICIT_SLATE,
        deficitNorm * (mote.isFeedback ? 0.74 : 0.58),
      );
    }
    if (arrestNorm > 0.01) {
      _moteColorScratch.lerp(HPG_ARREST_SLATE, arrestNorm * 0.78);
    }
    if (selectedAnatomyId === 'ovaries') {
      _moteColorScratch.lerp(SELECTION_TINT_COLOR, 0.32);
    }

    const lumScale =
      lerp(
        (0.68 + 0.38 * lifeEnvelope + 0.26 * ovulW) *
          lerp(1.0, mote.isFeedback ? 0.32 : 0.42, deficitNorm),
        0.24,
        arrestNorm,
      ) + (ovariesSelected ? 0.2 : 0);
    _moteColorScratch.multiplyScalar(lumScale);
    refs.hpgInstancedMesh.setColorAt(i, _moteColorScratch);
  }

  refs.hpgInstancedMesh.instanceMatrix.needsUpdate = true;
  if (refs.hpgInstancedMesh.instanceColor) {
    refs.hpgInstancedMesh.instanceColor.needsUpdate = true;
  }
}

/**
 * Per-frame zero-GC update for System 11 (Reproductive Macro).
 * Routes cleanly between Phase 48 male reproductive animation (100% intact)
 * and Phase 49 female reproductive live hormonal cycle visualization.
 */
export function updateReproductiveMacro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null,
): void {
  const refs = group.userData.reproRefs as ReproductiveRefs | undefined;
  if (!refs) return;

  if (refs.kind === 'female') {
    updateFemaleReproductiveMacro(refs, dt, pulse, selectedAnatomyId);
    return;
  }

  const safeDt = Math.min(Math.max(dt, 0), 0.1);
  const isArrest =
    physiologyEngine.status === 'arrest' ||
    physiologyEngine.ecgRhythm === 'arrest';

  if (!isArrest) {
    refs.elapsed += safeDt;
  }

  // Live endocrine coupling to physiologyEngine.testosteroneLevel (male baseline ~78, deficit ~22)
  const rawTesto = physiologyEngine.testosteroneLevel;
  const targetTestoNorm = isArrest ? 0.0 : clamp01(rawTesto / 78);
  const targetDeficitNorm = isArrest ? 0.0 : clamp01((55 - rawTesto) / 33);
  const targetArrestNorm = isArrest ? 1.0 : 0.0;

  if (safeDt > 0) {
    refs.visualTestosteroneNorm = THREE.MathUtils.damp(
      refs.visualTestosteroneNorm,
      targetTestoNorm,
      4.4,
      safeDt,
    );
    refs.visualDeficitNorm = THREE.MathUtils.damp(
      refs.visualDeficitNorm,
      targetDeficitNorm,
      4.4,
      safeDt,
    );
    refs.visualArrestNorm = THREE.MathUtils.damp(
      refs.visualArrestNorm,
      targetArrestNorm,
      3.8,
      safeDt,
    );
  } else {
    refs.visualTestosteroneNorm = targetTestoNorm;
    refs.visualDeficitNorm = targetDeficitNorm;
    refs.visualArrestNorm = targetArrestNorm;
  }

  const testoNorm = refs.visualTestosteroneNorm;
  const deficitNorm = refs.visualDeficitNorm;
  const arrestNorm = refs.visualArrestNorm;
  const colorBlend = safeDt > 0 ? 1 - Math.exp(-8.5 * safeDt) : 1;

  // Halt HPG signaling cleanly during cardiac arrest; slow visibly during low-testosterone deficit
  if (!isArrest) {
    const hpgRate = lerp(0.21, 0.068, deficitNorm) * (0.45 + 0.55 * testoNorm);
    const feedbackRate = lerp(0.18, 0.048, deficitNorm) * (0.28 + 0.72 * testoNorm);
    refs.hpgClock += safeDt * hpgRate;
    refs.feedbackClock += safeDt * feedbackRate;
  }

  const vitalityWave = 0.5 + 0.5 * Math.sin(refs.elapsed * (2.4 + testoNorm * 1.2));
  const shimmerWave = 0.5 + 0.5 * Math.sin(refs.elapsed * (3.6 + testoNorm * 1.4));
  const effectivePulse = isArrest ? 0 : pulse;

  const wholeSelected = selectedAnatomyId === 'reproductive';
  const gonadsSelected =
    selectedAnatomyId === 'male_gonads' ||
    selectedAnatomyId === 'testosterone_hormone';
  const vasSelected = selectedAnatomyId === 'vas_deferens';
  const prostateSelected = selectedAnatomyId === 'prostate_gland';

  // =========================================================================
  // 1. TESTES & EPIDIDYMIS ('male_gonads') — Live Testosterone Vitality Glow
  // =========================================================================
  const gonadScale = isArrest
    ? 0.99
    : 1.0 +
      effectivePulse * 0.016 * (0.4 + 0.6 * testoNorm) +
      vitalityWave * 0.018 * testoNorm -
      deficitNorm * 0.025 +
      (gonadsSelected ? 0.045 : 0);
  refs.leftGonadPivot.scale.setScalar(gonadScale);
  refs.rightGonadPivot.scale.setScalar(gonadScale);

  SCRATCH_COLOR.copy(TESTIS_BASE_COLOR);
  _emissiveScratch.copy(TESTIS_EMISSIVE_COLOR).lerp(TESTIS_BASE_COLOR, 0.35 * shimmerWave);
  if (deficitNorm > 0.01) {
    SCRATCH_COLOR.lerp(HPG_DEFICIT_SLATE, deficitNorm * 0.56);
    _emissiveScratch.lerp(HPG_DEFICIT_SLATE, deficitNorm * 0.64);
  }
  if (arrestNorm > 0.01) {
    SCRATCH_COLOR.lerp(HPG_ARREST_SLATE, arrestNorm * 0.65);
    _emissiveScratch.lerp(HPG_ARREST_SLATE, arrestNorm * 0.75);
  }

  let testisEmissive = lerp(
    (0.32 + 0.44 * testoNorm + vitalityWave * 0.22 * testoNorm + effectivePulse * 0.14) *
      lerp(1.0, 0.34, deficitNorm),
    0.12,
    arrestNorm,
  );

  if (gonadsSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.34);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.68);
    testisEmissive = Math.max(testisEmissive + 0.48, 1.38 + effectivePulse * 0.22);
  } else if (wholeSelected) {
    _emissiveScratch.lerp(SELECTION_CYAN_COLOR, 0.32);
    testisEmissive += 0.24;
  }

  refs.testisMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.testisMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.testisMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.testisMat.emissiveIntensity, testisEmissive, 8.5, safeDt)
      : testisEmissive;

  _secondaryColorScratch.copy(TESTIS_CORE_COLOR);
  if (deficitNorm > 0.01) {
    _secondaryColorScratch.lerp(HPG_DEFICIT_SLATE, deficitNorm * 0.58);
  }
  if (arrestNorm > 0.01) {
    _secondaryColorScratch.lerp(HPG_ARREST_SLATE, arrestNorm * 0.72);
  }
  if (gonadsSelected) {
    _secondaryColorScratch.lerp(SELECTION_TINT_COLOR, 0.38);
  }
  refs.testisCoreMat.color.lerp(_secondaryColorScratch, colorBlend);
  refs.testisCoreMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.testisCoreMat.emissiveIntensity = refs.testisMat.emissiveIntensity * 1.24;

  // Epididymis cap
  SCRATCH_COLOR.copy(EPIDIDYMIS_BASE_COLOR);
  _emissiveScratch.copy(EPIDIDYMIS_EMISSIVE_COLOR);
  if (deficitNorm > 0.01) {
    SCRATCH_COLOR.lerp(HPG_DEFICIT_SLATE, deficitNorm * 0.52);
    _emissiveScratch.lerp(HPG_DEFICIT_SLATE, deficitNorm * 0.6);
  }
  if (arrestNorm > 0.01) {
    SCRATCH_COLOR.lerp(HPG_ARREST_SLATE, arrestNorm * 0.62);
    _emissiveScratch.lerp(HPG_ARREST_SLATE, arrestNorm * 0.72);
  }
  let epiEmissive = testisEmissive * 0.96;
  if (gonadsSelected || vasSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, gonadsSelected ? 0.34 : 0.22);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, gonadsSelected ? 0.68 : 0.44);
    epiEmissive = Math.max(epiEmissive + 0.42, 1.32);
  } else if (wholeSelected) {
    _emissiveScratch.lerp(SELECTION_CYAN_COLOR, 0.3);
    epiEmissive += 0.22;
  }
  refs.epididymisMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.epididymisMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.epididymisMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.epididymisMat.emissiveIntensity, epiEmissive, 8.5, safeDt)
      : epiEmissive;

  // =========================================================================
  // 2. PROSTATE GLAND & SEMINAL VESICLES ('prostate_gland')
  // =========================================================================
  const prostateScale = isArrest
    ? 0.994
    : 1.0 +
      effectivePulse * 0.012 +
      vitalityWave * 0.012 * testoNorm +
      (prostateSelected ? 0.042 : 0);
  refs.prostatePivot.scale.setScalar(prostateScale);

  SCRATCH_COLOR.copy(PROSTATE_BASE_COLOR);
  _emissiveScratch.copy(PROSTATE_EMISSIVE_COLOR);
  if (deficitNorm > 0.01) {
    SCRATCH_COLOR.lerp(HPG_DEFICIT_SLATE, deficitNorm * 0.42);
    _emissiveScratch.lerp(HPG_DEFICIT_SLATE, deficitNorm * 0.48);
  }
  if (arrestNorm > 0.01) {
    SCRATCH_COLOR.lerp(HPG_ARREST_SLATE, arrestNorm * 0.6);
    _emissiveScratch.lerp(HPG_ARREST_SLATE, arrestNorm * 0.7);
  }

  let prostateEmissive = lerp(
    (0.36 + 0.3 * testoNorm + vitalityWave * 0.16 * testoNorm + effectivePulse * 0.1) *
      lerp(1.0, 0.48, deficitNorm),
    0.14,
    arrestNorm,
  );
  if (prostateSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.34);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.72);
    prostateEmissive = Math.max(prostateEmissive + 0.46, 1.38 + effectivePulse * 0.2);
  } else if (wholeSelected) {
    _emissiveScratch.lerp(SELECTION_CYAN_COLOR, 0.32);
    prostateEmissive += 0.22;
  }

  refs.prostateMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.prostateMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.prostateMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.prostateMat.emissiveIntensity, prostateEmissive, 8.5, safeDt)
      : prostateEmissive;

  refs.prostateCoreMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.prostateCoreMat.emissiveIntensity = refs.prostateMat.emissiveIntensity * 1.2;

  // Seminal vesicles
  SCRATCH_COLOR.copy(VESICLE_BASE_COLOR);
  _emissiveScratch.copy(VESICLE_EMISSIVE_COLOR);
  if (deficitNorm > 0.01) {
    SCRATCH_COLOR.lerp(HPG_DEFICIT_SLATE, deficitNorm * 0.45);
    _emissiveScratch.lerp(HPG_DEFICIT_SLATE, deficitNorm * 0.52);
  }
  if (arrestNorm > 0.01) {
    SCRATCH_COLOR.lerp(HPG_ARREST_SLATE, arrestNorm * 0.62);
    _emissiveScratch.lerp(HPG_ARREST_SLATE, arrestNorm * 0.72);
  }
  let vesicleEmissive = prostateEmissive * 1.04;
  if (prostateSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.34);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.7);
    vesicleEmissive = Math.max(vesicleEmissive + 0.45, 1.36 + effectivePulse * 0.2);
  } else if (wholeSelected) {
    _emissiveScratch.lerp(SELECTION_CYAN_COLOR, 0.3);
    vesicleEmissive += 0.22;
  }
  refs.vesicleMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.vesicleMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.vesicleMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.vesicleMat.emissiveIntensity, vesicleEmissive, 8.5, safeDt)
      : vesicleEmissive;

  // =========================================================================
  // 3. VAS DEFERENS & GONADAL VESSELS ('vas_deferens')
  // =========================================================================
  SCRATCH_COLOR.copy(VAS_BASE_COLOR);
  _emissiveScratch.copy(VAS_EMISSIVE_COLOR);
  if (deficitNorm > 0.01) {
    SCRATCH_COLOR.lerp(HPG_DEFICIT_SLATE, deficitNorm * 0.44);
    _emissiveScratch.lerp(HPG_DEFICIT_SLATE, deficitNorm * 0.52);
  }
  if (arrestNorm > 0.01) {
    SCRATCH_COLOR.lerp(HPG_ARREST_SLATE, arrestNorm * 0.6);
    _emissiveScratch.lerp(HPG_ARREST_SLATE, arrestNorm * 0.7);
  }

  let vasEmissive = lerp(
    (0.38 + 0.28 * testoNorm + shimmerWave * 0.14 * testoNorm) *
      lerp(1.0, 0.48, deficitNorm),
    0.14,
    arrestNorm,
  );
  if (vasSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.36);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.74);
    vasEmissive = Math.max(vasEmissive + 0.52, 1.42 + effectivePulse * 0.22);
  } else if (wholeSelected) {
    _emissiveScratch.lerp(SELECTION_CYAN_COLOR, 0.32);
    vasEmissive += 0.22;
  }

  refs.vasMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.vasMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.vasMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.vasMat.emissiveIntensity, vasEmissive, 8.5, safeDt)
      : vasEmissive;

  // Testicular arteries & veins
  SCRATCH_COLOR.copy(GONADAL_ARTERY_COLOR);
  _emissiveScratch.copy(GONADAL_ARTERY_EMISSIVE);
  if (vasSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.28);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.56);
  }
  const vesselEmissive = lerp(
    0.46 + effectivePulse * 0.22 + (vasSelected ? 0.58 : wholeSelected ? 0.22 : 0),
    0.16,
    arrestNorm,
  );
  refs.arteryMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.arteryMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.arteryMat.emissiveIntensity = vesselEmissive;

  SCRATCH_COLOR.copy(GONADAL_VEIN_COLOR);
  _emissiveScratch.copy(GONADAL_VEIN_EMISSIVE);
  if (vasSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.28);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.56);
  }
  refs.veinMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.veinMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.veinMat.emissiveIntensity = vesselEmissive * 0.92;

  // =========================================================================
  // 4. LIVE PITUITARY–GONADAL (HPG) AXIS MOTES (InstancedMesh, Zero GC)
  // =========================================================================
  _emissiveScratch.copy(HPG_LH_FSH_CYAN).lerp(HPG_LH_FSH_INDIGO, 0.45);
  if (deficitNorm > 0.01) {
    _emissiveScratch.lerp(HPG_DEFICIT_SLATE, deficitNorm * 0.58);
  }
  if (gonadsSelected || wholeSelected) {
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.55);
  }
  refs.hpgGuideMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.hpgGuideMat.emissiveIntensity = lerp(
    (0.58 + 0.24 * shimmerWave * testoNorm + (gonadsSelected ? 0.36 : 0)) *
      lerp(1.0, 0.42, deficitNorm),
    0.14,
    arrestNorm,
  );
  refs.hpgGuideMat.userData.lodBaseOpacity = lerp(
    (0.11 + 0.05 * testoNorm + (gonadsSelected ? 0.07 : 0)) *
      lerp(1.0, 0.45, deficitNorm),
    0.05,
    arrestNorm,
  );

  refs.hpgMoteMat.userData.lodBaseOpacity = lerp(
    lerp(0.88, 0.46, deficitNorm),
    0.26,
    arrestNorm,
  );

  _dummyQuat.identity();
  for (let i = 0; i < refs.hpgMotes.length; i += 1) {
    const mote = refs.hpgMotes[i];
    const clock = mote.isFeedback ? refs.feedbackClock : refs.hpgClock;
    const u = (mote.phaseOffset + clock * mote.speedMultiplier) % 1;
    const lifeEnvelope = Math.sin(u * Math.PI);

    const curve = refs.hpgCurves[mote.curveIndex];
    curve.getPointAt(u, SCRATCH_VEC3);
    curve.getTangentAt(u, _tangentScratch).normalize();

    _radialScratch.crossVectors(_tangentScratch, _upAxis);
    if (_radialScratch.lengthSq() < 1e-5) {
      _radialScratch.set(1, 0, 0);
    } else {
      _radialScratch.normalize();
    }

    const swirlAngle = refs.elapsed * mote.swirlFreq + mote.phaseOffset * Math.PI * 2;
    const driftAmp = mote.swirlAmp * (0.35 + 0.85 * lifeEnvelope);
    SCRATCH_VEC3.addScaledVector(_radialScratch, Math.cos(swirlAngle) * driftAmp);
    SCRATCH_VEC3.z += Math.sin(swirlAngle) * driftAmp * 0.65;

    const feedbackVitality = mote.isFeedback
      ? lerp(0.32, 1.08, testoNorm)
      : lerp(0.54, 1.05, testoNorm);
    const moteScale =
      mote.baseScale *
      (0.32 + 0.88 * lifeEnvelope) *
      feedbackVitality *
      lerp(1.0, 0.68, arrestNorm) *
      (gonadsSelected || wholeSelected ? 1.18 : 1.0);
    _dummyScale.setScalar(moteScale);
    _dummyMatrix.compose(SCRATCH_VEC3, _dummyQuat, _dummyScale);
    refs.hpgInstancedMesh.setMatrixAt(i, _dummyMatrix);

    if (mote.isFeedback) {
      _moteColorScratch
        .copy(HPG_TESTOSTERONE_FEEDBACK_CYAN)
        .lerp(HPG_TESTOSTERONE_FEEDBACK_GOLD, mote.colorMix * 0.75 + 0.25 * shimmerWave);
    } else {
      _moteColorScratch
        .copy(HPG_LH_FSH_INDIGO)
        .lerp(HPG_LH_FSH_CYAN, 0.3 + 0.55 * mote.colorMix + 0.15 * shimmerWave);
    }

    if (deficitNorm > 0.01) {
      _moteColorScratch.lerp(
        HPG_DEFICIT_SLATE,
        deficitNorm * (mote.isFeedback ? 0.72 : 0.55),
      );
    }
    if (arrestNorm > 0.01) {
      _moteColorScratch.lerp(HPG_ARREST_SLATE, arrestNorm * 0.78);
    }
    if (gonadsSelected) {
      _moteColorScratch.lerp(SELECTION_TINT_COLOR, 0.34);
    }

    const lumScale =
      lerp(
        (0.68 + 0.38 * lifeEnvelope) *
          lerp(1.0, mote.isFeedback ? 0.32 : 0.44, deficitNorm),
        0.26,
        arrestNorm,
      ) + (gonadsSelected ? 0.22 : 0);
    _moteColorScratch.multiplyScalar(lumScale);
    refs.hpgInstancedMesh.setColorAt(i, _moteColorScratch);
  }

  refs.hpgInstancedMesh.instanceMatrix.needsUpdate = true;
  if (refs.hpgInstancedMesh.instanceColor) {
    refs.hpgInstancedMesh.instanceColor.needsUpdate = true;
  }
}
