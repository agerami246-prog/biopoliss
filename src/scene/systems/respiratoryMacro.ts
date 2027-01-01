import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';
import {
  SCRATCH_COLOR,
  SCRATCH_VEC3,
  freezeStaticTransforms,
} from '../memoryUtils';

interface RespiratoryQualityPreset {
  tracheaRadialSegs: number;
  tracheaRingCount: number;
  ringTubularSegs: number;
  ringRadialSegs: number;
  bronchusTubularSegs: number;
  bronchusRadialSegs: number;
  lungWidthSegs: number;
  lungHeightSegs: number;
  diaphragmRadialSegs: number;
  diaphragmProfileSamples: number;
  diaphragmTextureSize: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, RespiratoryQualityPreset> = {
  low: {
    tracheaRadialSegs: 14,
    tracheaRingCount: 12,
    ringTubularSegs: 14,
    ringRadialSegs: 6,
    bronchusTubularSegs: 10,
    bronchusRadialSegs: 6,
    lungWidthSegs: 22,
    lungHeightSegs: 18,
    diaphragmRadialSegs: 24,
    diaphragmProfileSamples: 12,
    diaphragmTextureSize: 128,
  },
  medium: {
    tracheaRadialSegs: 20,
    tracheaRingCount: 16,
    ringTubularSegs: 20,
    ringRadialSegs: 8,
    bronchusTubularSegs: 16,
    bronchusRadialSegs: 8,
    lungWidthSegs: 32,
    lungHeightSegs: 24,
    diaphragmRadialSegs: 36,
    diaphragmProfileSamples: 18,
    diaphragmTextureSize: 256,
  },
  high: {
    tracheaRadialSegs: 26,
    tracheaRingCount: 20,
    ringTubularSegs: 28,
    ringRadialSegs: 10,
    bronchusTubularSegs: 22,
    bronchusRadialSegs: 10,
    lungWidthSegs: 42,
    lungHeightSegs: 32,
    diaphragmRadialSegs: 48,
    diaphragmProfileSamples: 22,
    diaphragmTextureSize: 256,
  },
};

interface RespiratorySexSpec {
  // Trachea & Larynx coordinates aligned in anterior neck & superior mediastinum
  larynxTopY: number;
  tracheaTopY: number;
  carinaY: number;
  tracheaZ: number;
  tracheaRadius: number;

  // Thoracic cavity & lung envelope aligned neatly inside skeletalAxial ribcage
  lungApexY: number;
  lungBaseY: number;
  lungCenterY: number;
  lungCenterZ: number;
  lungMedialX: number;
  lungLateralWidth: number;
  lungHalfHeight: number;
  lungDepthZ: number;

  // Sculpted double-dome diaphragm parachute beneath lungs & above liver/stomach
  diaphragmBaseY: number;
  diaphragmZ: number;
  diaphragmHalfWidth: number;
  diaphragmHalfDepth: number;
  diaphragmDomeHeight: number;
  diaphragmSkirtDrop: number;
}

const MALE_RESPIRATORY_SPEC: RespiratorySexSpec = {
  larynxTopY: 1.505,
  tracheaTopY: 1.472,
  carinaY: 1.338,
  tracheaZ: 0.008,
  tracheaRadius: 0.0118,

  lungApexY: 1.394,
  lungBaseY: 1.124,
  lungCenterY: 1.259,
  lungCenterZ: 0.015,
  lungMedialX: 0.072,
  lungLateralWidth: 0.063,
  lungHalfHeight: 0.135,
  lungDepthZ: 0.068,

  diaphragmBaseY: 1.102,
  diaphragmZ: 0.012,
  diaphragmHalfWidth: 0.134,
  diaphragmHalfDepth: 0.072,
  diaphragmDomeHeight: 0.074,
  diaphragmSkirtDrop: 0.036,
};

const FEMALE_RESPIRATORY_SPEC: RespiratorySexSpec = {
  larynxTopY: 1.454,
  tracheaTopY: 1.422,
  carinaY: 1.292,
  tracheaZ: 0.007,
  tracheaRadius: 0.0102,

  lungApexY: 1.344,
  lungBaseY: 1.096,
  lungCenterY: 1.22,
  lungCenterZ: 0.012,
  lungMedialX: 0.059,
  lungLateralWidth: 0.053,
  lungHalfHeight: 0.124,
  lungDepthZ: 0.057,

  diaphragmBaseY: 1.074,
  diaphragmZ: 0.01,
  diaphragmHalfWidth: 0.112,
  diaphragmHalfDepth: 0.06,
  diaphragmDomeHeight: 0.064,
  diaphragmSkirtDrop: 0.031,
};

const BODY_GROUND_OFFSET_Y = 0.018;

// Bioluminescent high-contrast palette for Trachea, Bronchial Tree, Lungs & Dome Diaphragm
const TRACHEA_BASE_COLOR = new THREE.Color('#38bdf8');
const TRACHEA_EMISSIVE_COLOR = new THREE.Color('#22d3ee');
const TRACHEA_RING_COLOR = new THREE.Color('#ecfeff');
const TRACHEA_RING_EMISSIVE = new THREE.Color('#38bdf8');

const BRONCHI_BASE_COLOR = new THREE.Color('#22d3ee');
const BRONCHI_EMISSIVE_COLOR = new THREE.Color('#38bdf8');
const BRONCHI_TERMINAL_COLOR = new THREE.Color('#67e8f9');

// Crisp luminous sky-cyan / pearl-pink bioluminescent blend so translucent lungs frame the heart cleanly
const LUNG_SKY_CYAN_COLOR = new THREE.Color('#7dd3fc');
const LUNG_PEARL_PINK_COLOR = new THREE.Color('#fda4af');
const LUNG_BASE_COLOR = new THREE.Color()
  .copy(LUNG_SKY_CYAN_COLOR)
  .lerp(LUNG_PEARL_PINK_COLOR, 0.42);
const LUNG_EMISSIVE_COLOR = new THREE.Color('#7dd3fc').lerp(
  new THREE.Color('#fda4af'),
  0.26,
);
const LUNG_FISSURE_COLOR = new THREE.Color('#e0f2fe');
const LUNG_PLEURAL_EDGE_COLOR = new THREE.Color('#bae6fd');
const LUNG_PLEURAL_EDGE_EMISSIVE = new THREE.Color('#7dd3fc');
const LUNG_BASE_OPACITY = 0.5;
const LUNG_PLEURAL_WIRE_OPACITY = 0.14;

// Rich muscular crimson-rose diaphragm + pale-ivory trefoil central tendon (#e2e8f0)
const DIAPHRAGM_BASE_COLOR = new THREE.Color('#e11d48');
const DIAPHRAGM_EMISSIVE_COLOR = new THREE.Color('#be123c');
const DIAPHRAGM_SHEEN_COLOR = new THREE.Color('#fda4af');
const DIAPHRAGM_TENDON_COLOR = new THREE.Color('#e2e8f0');
const DIAPHRAGM_TENDON_EMISSIVE = new THREE.Color('#94a3b8');

const SELECTION_CYAN_COLOR = new THREE.Color('#22d3ee');
const SELECTION_EMERALD_COLOR = new THREE.Color('#10b981');
const SELECTION_GLOW_COLOR = new THREE.Color()
  .copy(SELECTION_CYAN_COLOR)
  .lerp(SELECTION_EMERALD_COLOR, 0.35);
const SELECTION_TINT_COLOR = new THREE.Color('#ecfeff');

// Phase 29: Smoke pollution, asthma bronchospasm & bronchodilator/O2 therapy palette
const SMOKE_LUNG_CHARCOAL_COLOR = new THREE.Color('#475569');
const SMOKE_LUNG_SLATE_COLOR = new THREE.Color('#64748b');
const SMOKE_LUNG_EMISSIVE_COLOR = new THREE.Color('#334155');
const ASTHMA_AMBER_COLOR = new THREE.Color('#f59e0b');
const ASTHMA_CRIMSON_COLOR = new THREE.Color('#e11d48');
const ASTHMA_INFLAMMATION_GLOW = new THREE.Color()
  .copy(ASTHMA_CRIMSON_COLOR)
  .lerp(ASTHMA_AMBER_COLOR, 0.38);

// Pre-allocated scratch colors for zero-GC per-frame updates
const _targetEmissiveColor = new THREE.Color();
const _targetAccentColor = new THREE.Color();
const _targetAccentEmissive = new THREE.Color();
const _targetSheenColor = new THREE.Color();

export const MAIN_BRONCHI_ANGLES_DEG = {
  rightDeg: 25, // Shorter, wider, steeper (~25° from vertical midline)
  leftDeg: 45,  // Longer, narrower, more horizontal (~45° around heart)
} as const;

type RespiratoryOrganId = 'trachea' | 'bronchi' | 'lungs' | 'diaphragm';

interface OrganMaterialSet {
  primaryMat: THREE.MeshPhysicalMaterial;
  accentMat?: THREE.MeshPhysicalMaterial;
}

interface RespiratoryMacroRefs {
  elapsed: number;
  visualExpansion: number;
  visualSmoke: number;
  visualBroncho: number;
  therapySweepTimer: number;
  wasTherapyActive: boolean;
  rightLungPivot: THREE.Group;
  leftLungPivot: THREE.Group;
  bronchiPivot: THREE.Group;
  diaphragmPivot: THREE.Group;
  tracheaGroup: THREE.Group;
  baseDiaphragmY: number;
  baseRightLungX: number;
  baseLeftLungX: number;
  baseLungY: number;
  materialsById: Record<RespiratoryOrganId, OrganMaterialSet>;
}

const RESPIRATORY_ORGAN_IDS: readonly RespiratoryOrganId[] = [
  'trachea',
  'bronchi',
  'lungs',
  'diaphragm',
];

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function gaussian(x: number, mean: number, sigma: number): number {
  const d = (x - mean) / sigma;
  return Math.exp(-0.5 * d * d);
}

function mergeNormalizedGeometries(
  geometries: THREE.BufferGeometry[],
  keepUV = false,
): THREE.BufferGeometry | null {
  if (geometries.length === 0) return null;

  const normalized: THREE.BufferGeometry[] = [];
  for (let i = 0; i < geometries.length; i += 1) {
    const src = geometries[i];
    const g = src.index ? src.toNonIndexed() : src.clone();
    if (!g.attributes.normal) {
      g.computeVertexNormals();
    }
    if (keepUV && !g.attributes.uv) {
      const count = g.attributes.position.count;
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }
    for (const key of Object.keys(g.attributes)) {
      if (key !== 'position' && key !== 'normal' && !(keepUV && key === 'uv')) {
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
 * Generates a tapered tubular bronchial branch along a CatmullRom path so primary -> secondary ->
 * tertiary -> quaternary airways narrow organically as they arborize deep into each lung lobe.
 */
function createTaperedAirwayTube(
  points: THREE.Vector3[],
  tubularSegs: number,
  startRadius: number,
  endRadius: number,
  radialSegs: number,
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const segs = Math.max(4, tubularSegs);
  const radSegs = Math.max(5, radialSegs);
  const frames = curve.computeFrenetFrames(segs, false);

  const ringStride = radSegs + 1;
  const vertexCount = (segs + 1) * ringStride;
  const positions = new Float32Array(vertexCount * 3);
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const n = new THREE.Vector3();
  const b = new THREE.Vector3();

  for (let i = 0; i <= segs; i += 1) {
    const t = i / segs;
    curve.getPointAt(t, pt);
    const r = lerp(startRadius, endRadius, Math.pow(t, 0.85));
    n.copy(frames.normals[i]);
    b.copy(frames.binormals[i]);

    for (let j = 0; j <= radSegs; j += 1) {
      const theta = (j / radSegs) * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const idx = i * ringStride + j;
      positions[idx * 3] = pt.x + (n.x * cosT + b.x * sinT) * r;
      positions[idx * 3 + 1] = pt.y + (n.y * cosT + b.y * sinT) * r;
      positions[idx * 3 + 2] = pt.z + (n.z * cosT + b.z * sinT) * r;
    }
  }

  for (let i = 0; i < segs; i += 1) {
    for (let j = 0; j < radSegs; j += 1) {
      const a = i * ringStride + j;
      const c = (i + 1) * ringStride + j;
      const d = (i + 1) * ringStride + (j + 1);
      const e = i * ringStride + (j + 1);
      indices.push(a, c, e);
      indices.push(c, d, e);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates radial muscular striations for the dome diaphragm so muscle fibers visibly radiate
 * from the pale trefoil central tendon downward to the lower costal margin.
 */
function createDiaphragmFiberTextures(size: number): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    // Radial gradient from pale central aponeurosis transition (top V=0) to rich muscular rim (bottom V=1)
    const baseGrad = cCtx.createLinearGradient(0, 0, 0, size);
    baseGrad.addColorStop(0.0, '#f1dfe4');
    baseGrad.addColorStop(0.28, '#e8bac5');
    baseGrad.addColorStop(0.55, '#dd9fb0');
    baseGrad.addColorStop(1.0, '#c77f94');
    cCtx.fillStyle = baseGrad;
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Radial muscle fascicles radiating along V around circumference U
    const bands = Math.max(28, Math.floor(size * 0.24));
    for (let i = 0; i < bands; i += 1) {
      const x = (i / bands) * size;
      const w = size / bands;
      const grad = cCtx.createLinearGradient(x, 0, x + w, 0);
      grad.addColorStop(0.0, 'rgba(95, 10, 32, 0.36)');
      grad.addColorStop(0.5, 'rgba(255, 228, 236, 0.24)');
      grad.addColorStop(1.0, 'rgba(95, 10, 32, 0.36)');
      cCtx.fillStyle = grad;
      cCtx.fillRect(x, 0, w + 0.5, size);

      const bGrad = bCtx.createLinearGradient(x, 0, x + w, 0);
      bGrad.addColorStop(0.0, 'rgb(48, 48, 48)');
      bGrad.addColorStop(0.5, 'rgb(214, 214, 214)');
      bGrad.addColorStop(1.0, 'rgb(48, 48, 48)');
      bCtx.fillStyle = bGrad;
      bCtx.fillRect(x, 0, w + 0.5, size);
    }
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.ClampToEdgeWrapping;
  colorMap.repeat.set(3, 1);
  colorMap.anisotropy = 4;
  colorMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.repeat.set(3, 1);
  bumpMap.anisotropy = 4;
  bumpMap.needsUpdate = true;

  return { colorMap, bumpMap };
}

/**
 * 1. TRACHEA & LARYNX ('trachea'):
 * Vertical glowing cyan-teal airway descending from the sculpted thyroid/cricoid larynx
 * to the carina with crisp hyaline cartilaginous C-rings (open posteriorly).
 */
function buildTracheaGroup(
  preset: RespiratoryQualityPreset,
  spec: RespiratorySexSpec,
): { group: THREE.Group; materials: OrganMaterialSet } {
  const group = new THREE.Group();
  group.name = 'RespiratoryTracheaGroup';
  group.userData.anatomyId = 'trachea';

  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: TRACHEA_BASE_COLOR.clone(),
    emissive: TRACHEA_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.62,
    roughness: 0.22,
    metalness: 0.06,
    clearcoat: 0.82,
    clearcoatRoughness: 0.18,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
  });
  primaryMat.userData = { lodBaseOpacity: 0.86, lodSolidDepthWrite: false };

  const accentMat = new THREE.MeshPhysicalMaterial({
    color: TRACHEA_RING_COLOR.clone(),
    emissive: TRACHEA_RING_EMISSIVE.clone(),
    emissiveIntensity: 0.78,
    roughness: 0.24,
    metalness: 0.08,
    clearcoat: 0.78,
    transparent: true,
    opacity: 0.96,
    depthWrite: true,
  });
  accentMat.userData = { lodBaseOpacity: 0.96, lodSolidDepthWrite: true };

  const tubeGeos: THREE.BufferGeometry[] = [];
  const ringGeos: THREE.BufferGeometry[] = [];

  const tracheaHeight = spec.tracheaTopY - spec.carinaY;
  const tracheaMidY = (spec.tracheaTopY + spec.carinaY) * 0.5;

  // Main translucent mucosal airway cylinder
  const mainTubeGeo = new THREE.CylinderGeometry(
    spec.tracheaRadius * 0.98,
    spec.tracheaRadius * 1.06,
    tracheaHeight,
    preset.tracheaRadialSegs,
    1,
    false,
  );
  mainTubeGeo.scale(1.08, 1.0, 0.9);
  mainTubeGeo.translate(0, tracheaMidY, spec.tracheaZ);
  tubeGeos.push(mainTubeGeo);

  // Larynx (sculpted Thyroid Cartilage shield with anterior laryngeal prominence + Cricoid ring)
  const larynxHeight = spec.larynxTopY - spec.tracheaTopY;
  const larynxMidY = (spec.larynxTopY + spec.tracheaTopY) * 0.5;
  const thyroidGeo = new THREE.CylinderGeometry(
    spec.tracheaRadius * 1.46,
    spec.tracheaRadius * 1.14,
    larynxHeight,
    preset.tracheaRadialSegs,
    2,
    false,
  );
  const tPos = thyroidGeo.attributes.position;
  for (let i = 0; i < tPos.count; i += 1) {
    const x = tPos.getX(i);
    const y = tPos.getY(i);
    let z = tPos.getZ(i);
    // Subtle anterior laryngeal prominence (Adam's apple ridge)
    if (z > 0) {
      const midWeight = Math.exp(-Math.pow(x / (spec.tracheaRadius * 0.65), 2));
      z += spec.tracheaRadius * 0.34 * midWeight;
    }
    tPos.setXYZ(i, x * 1.06, y, z * 1.04);
  }
  tPos.needsUpdate = true;
  thyroidGeo.computeVertexNormals();
  thyroidGeo.translate(0, larynxMidY, spec.tracheaZ + 0.0015);
  tubeGeos.push(thyroidGeo);

  // Hyoid superior arch & Cricoid complete cartilage ring
  const cricoidGeo = new THREE.TorusGeometry(
    spec.tracheaRadius * 1.14,
    spec.tracheaRadius * 0.24,
    preset.ringRadialSegs,
    preset.ringTubularSegs,
  );
  cricoidGeo.rotateX(Math.PI / 2);
  cricoidGeo.scale(1.06, 1.0, 0.94);
  cricoidGeo.translate(0, spec.tracheaTopY + 0.002, spec.tracheaZ);
  ringGeos.push(cricoidGeo);

  // Crisp C-shaped hyaline cartilaginous tracheal rings (open posteriorly at -Z)
  const ringCount = preset.tracheaRingCount;
  for (let i = 0; i < ringCount; i += 1) {
    const frac = (i + 0.5) / ringCount;
    const y = lerp(spec.tracheaTopY - 0.004, spec.carinaY + 0.007, frac);
    const radiusScale = lerp(1.04, 1.12, frac);
    const ringGeo = new THREE.TorusGeometry(
      spec.tracheaRadius * radiusScale,
      spec.tracheaRadius * 0.19,
      preset.ringRadialSegs,
      preset.ringTubularSegs,
      Math.PI * 1.56,
    );
    ringGeo.rotateZ(-Math.PI * 0.28);
    ringGeo.rotateX(Math.PI / 2);
    ringGeo.scale(1.06, 1.0, 0.9);
    ringGeo.translate(0, y, spec.tracheaZ);
    ringGeos.push(ringGeo);
  }

  const mergedTubeGeo = mergeNormalizedGeometries(tubeGeos);
  if (mergedTubeGeo) {
    const tubeMesh = new THREE.Mesh(mergedTubeGeo, primaryMat);
    tubeMesh.name = 'TracheaAirwayTube';
    tubeMesh.userData.isStatic = true;
    tubeMesh.renderOrder = 2;
    group.add(tubeMesh);
  }

  const mergedRingsGeo = mergeNormalizedGeometries(ringGeos);
  if (mergedRingsGeo) {
    const ringsMesh = new THREE.Mesh(mergedRingsGeo, accentMat);
    ringsMesh.name = 'TracheaCartilageRings';
    ringsMesh.userData.isStatic = true;
    ringsMesh.renderOrder = 2;
    group.add(ringsMesh);
  }

  return {
    group,
    materials: { primaryMat, accentMat },
  };
}

/**
 * 2. RICH MULTI-TIER BRONCHIAL TREE ('bronchi'):
 * Glowing cyan-teal carina bifurcation splitting into:
 *  - Primary (Mainstem) bronchi with cartilage rings
 *  - Secondary (Lobar) bronchi (3 right lobes, 2 left lobes + lingula)
 *  - Tertiary (Segmental) & Quaternary (Subsegmental) tapered branches filling all lung zones
 *  - Luminous terminal acinar/bronchiolar clusters glowing softly inside the translucent lungs.
 */
function buildBronchialTreeGroup(
  preset: RespiratoryQualityPreset,
  spec: RespiratorySexSpec,
): {
  group: THREE.Group;
  bronchiPivot: THREE.Group;
  materials: OrganMaterialSet;
} {
  const group = new THREE.Group();
  group.name = 'RespiratoryBronchiGroup';
  group.userData.anatomyId = 'bronchi';

  const bronchiPivot = new THREE.Group();
  bronchiPivot.name = 'BronchialTreePivot';
  bronchiPivot.userData.isDynamic = true;
  bronchiPivot.position.set(0, spec.carinaY, spec.tracheaZ);
  group.add(bronchiPivot);

  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: BRONCHI_BASE_COLOR.clone(),
    emissive: BRONCHI_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.98,
    roughness: 0.2,
    metalness: 0.08,
    clearcoat: 0.85,
    clearcoatRoughness: 0.16,
    transparent: true,
    opacity: 0.97,
    depthWrite: true,
  });
  primaryMat.userData = { lodBaseOpacity: 0.97, lodSolidDepthWrite: true };

  const accentMat = new THREE.MeshPhysicalMaterial({
    color: BRONCHI_TERMINAL_COLOR.clone(),
    emissive: TRACHEA_RING_EMISSIVE.clone(),
    emissiveIntensity: 0.88,
    roughness: 0.22,
    metalness: 0.06,
    transparent: true,
    opacity: 0.95,
    depthWrite: true,
  });
  accentMat.userData = { lodBaseOpacity: 0.95, lodSolidDepthWrite: true };

  const toLocal = (x: number, y: number, z: number) =>
    new THREE.Vector3(x, y - spec.carinaY, z - spec.tracheaZ);

  const branchGeos: THREE.BufferGeometry[] = [];
  const accentGeos: THREE.BufferGeometry[] = [];
  const terminalTips: THREE.Vector3[] = [];

  const r0 = spec.tracheaRadius;
  const rx = spec.lungMedialX;
  const lw = spec.lungLateralWidth;
  const hh = spec.lungHalfHeight;
  const cy = spec.lungCenterY;
  const cz = spec.lungCenterZ;

  const addBranch = (
    pts: THREE.Vector3[],
    rStart: number,
    rEnd: number,
    segsMult = 0.65,
    addTerminalBud = false,
  ) => {
    branchGeos.push(
      createTaperedAirwayTube(
        pts,
        Math.max(5, Math.floor(preset.bronchusTubularSegs * segsMult)),
        rStart,
        rEnd,
        preset.bronchusRadialSegs,
      ),
    );
    if (addTerminalBud && pts.length > 0) {
      terminalTips.push(pts[pts.length - 1]);
    }
  };

  // Carina saddle junction
  const carinaSphere = new THREE.SphereGeometry(
    r0 * 1.18,
    preset.bronchusRadialSegs + 4,
    preset.bronchusRadialSegs + 2,
  );
  carinaSphere.scale(1.22, 0.92, 0.94);
  branchGeos.push(carinaSphere);

  // =========================================================================
  // A. RIGHT BRONCHIAL TREE (-X: shorter, wider, steeper mainstem -> 3 Lobes)
  // =========================================================================
  const rightBronchusDrop = (rx * 0.78) / Math.tan((MAIN_BRONCHI_ANGLES_DEG.rightDeg * Math.PI) / 180);
  const rightHilum = toLocal(-rx * 0.78, spec.carinaY - Math.min(0.048, rightBronchusDrop * 0.42), cz);
  addBranch(
    [
      new THREE.Vector3(0, 0, 0),
      toLocal(-rx * 0.42, spec.carinaY - 0.015, lerp(spec.tracheaZ, cz, 0.5)),
      rightHilum,
    ],
    r0 * 0.92,
    r0 * 0.78,
    1.0,
  );

  // 1) Right Superior Lobar Bronchus (Apical, Anterior, Posterior segmental + subsegmental twigs)
  const rSupRoot = toLocal(-rx * 0.66, spec.carinaY - 0.024, cz);
  const rSupMid = toLocal(-(rx + lw * 0.16), cy + hh * 0.48, cz + 0.002);
  addBranch([rSupRoot, rSupMid], r0 * 0.62, r0 * 0.48, 0.7);

  // Apical branch + twin apex twigs
  const rApical = toLocal(-(rx + lw * 0.2), cy + hh * 0.72, cz + 0.002);
  addBranch([rSupMid, rApical], r0 * 0.44, r0 * 0.28, 0.65);
  addBranch(
    [rApical, toLocal(-(rx + lw * 0.14), cy + hh * 0.86, cz + 0.008)],
    r0 * 0.26,
    r0 * 0.14,
    0.45,
    true,
  );
  addBranch(
    [rApical, toLocal(-(rx + lw * 0.32), cy + hh * 0.8, cz - 0.01)],
    r0 * 0.26,
    r0 * 0.14,
    0.45,
    true,
  );

  // Anterior & Posterior Upper Lobe segmental branches
  const rSupAnt = toLocal(-(rx + lw * 0.42), cy + hh * 0.52, cz + 0.022);
  addBranch([rSupMid, rSupAnt], r0 * 0.4, r0 * 0.24, 0.6);
  addBranch(
    [rSupAnt, toLocal(-(rx + lw * 0.58), cy + hh * 0.44, cz + 0.032)],
    r0 * 0.22,
    r0 * 0.13,
    0.45,
    true,
  );
  addBranch(
    [rSupAnt, toLocal(-(rx + lw * 0.34), cy + hh * 0.36, cz + 0.034)],
    r0 * 0.22,
    r0 * 0.13,
    0.45,
    true,
  );

  const rSupPost = toLocal(-(rx + lw * 0.46), cy + hh * 0.44, cz - 0.018);
  addBranch([rSupMid, rSupPost], r0 * 0.4, r0 * 0.24, 0.6);
  addBranch(
    [rSupPost, toLocal(-(rx + lw * 0.6), cy + hh * 0.36, cz - 0.028)],
    r0 * 0.22,
    r0 * 0.13,
    0.45,
    true,
  );
  addBranch(
    [rSupPost, toLocal(-(rx + lw * 0.44), cy + hh * 0.6, cz - 0.026)],
    r0 * 0.22,
    r0 * 0.13,
    0.45,
    true,
  );

  // Bronchus Intermedius descending into right lung core
  const rIntermedius = toLocal(-(rx + lw * 0.12), cy + hh * 0.04, cz);
  addBranch([rightHilum, rIntermedius], r0 * 0.72, r0 * 0.6, 0.85);

  // 2) Right Middle Lobar Bronchus (Lateral & Medial segmental + twigs)
  const rMidStem = toLocal(-(rx + lw * 0.36), cy - hh * 0.12, cz + 0.02);
  addBranch([rIntermedius, rMidStem], r0 * 0.52, r0 * 0.36, 0.7);
  addBranch(
    [
      rMidStem,
      toLocal(-(rx + lw * 0.56), cy - hh * 0.2, cz + 0.028),
      toLocal(-(rx + lw * 0.7), cy - hh * 0.28, cz + 0.026),
    ],
    r0 * 0.34,
    r0 * 0.16,
    0.6,
    true,
  );
  addBranch(
    [
      rMidStem,
      toLocal(-(rx + lw * 0.26), cy - hh * 0.26, cz + 0.036),
      toLocal(-(rx + lw * 0.16), cy - hh * 0.4, cz + 0.038),
    ],
    r0 * 0.32,
    r0 * 0.15,
    0.6,
    true,
  );

  // 3) Right Inferior Lobar Bronchus (Superior + Anterior/Lateral/Posterior Basal pyramid)
  const rInfMid = toLocal(-(rx + lw * 0.28), cy - hh * 0.34, cz - 0.006);
  addBranch([rIntermedius, rInfMid], r0 * 0.58, r0 * 0.44, 0.8);

  // Superior segment of lower lobe (posterior)
  addBranch(
    [rIntermedius, toLocal(-(rx + lw * 0.46), cy - hh * 0.08, cz - 0.032)],
    r0 * 0.34,
    r0 * 0.16,
    0.55,
    true,
  );

  // Basal segmental fan hugging above right diaphragm cupola
  const rBasalLat = toLocal(-(rx + lw * 0.54), cy - hh * 0.52, cz + 0.008);
  addBranch([rInfMid, rBasalLat], r0 * 0.38, r0 * 0.24, 0.6);
  addBranch(
    [rBasalLat, toLocal(-(rx + lw * 0.72), cy - hh * 0.64, cz + 0.014)],
    r0 * 0.22,
    r0 * 0.13,
    0.45,
    true,
  );
  addBranch(
    [rBasalLat, toLocal(-(rx + lw * 0.6), cy - hh * 0.74, cz - 0.008)],
    r0 * 0.22,
    r0 * 0.13,
    0.45,
    true,
  );

  const rBasalPost = toLocal(-(rx + lw * 0.32), cy - hh * 0.58, cz - 0.022);
  addBranch([rInfMid, rBasalPost], r0 * 0.36, r0 * 0.22, 0.6);
  addBranch(
    [rBasalPost, toLocal(-(rx + lw * 0.42), cy - hh * 0.74, cz - 0.03)],
    r0 * 0.21,
    r0 * 0.13,
    0.45,
    true,
  );
  addBranch(
    [rBasalPost, toLocal(-(rx + lw * 0.16), cy - hh * 0.68, cz - 0.028)],
    r0 * 0.21,
    r0 * 0.13,
    0.45,
    true,
  );

  // =========================================================================
  // B. LEFT BRONCHIAL TREE (+X: longer, horizontal mainstem -> 2 Lobes + Lingula)
  // =========================================================================
  const leftBronchusDrop = (rx * 0.92) / Math.tan((MAIN_BRONCHI_ANGLES_DEG.leftDeg * Math.PI) / 180);
  const leftHilum = toLocal(rx * 0.92, spec.carinaY - Math.min(0.046, leftBronchusDrop * 0.85), cz - 0.002);
  addBranch(
    [
      new THREE.Vector3(0, 0, 0),
      toLocal(rx * 0.48, spec.carinaY - 0.024, lerp(spec.tracheaZ, cz, 0.5)),
      leftHilum,
    ],
    r0 * 0.84,
    r0 * 0.72,
    1.0,
  );

  // 1) Left Superior Lobar Bronchus (Apicoposterior + Anterior + Lingular division around cardiac notch)
  const lSupMid = toLocal(rx + lw * 0.2, cy + hh * 0.38, cz + 0.002);
  addBranch([leftHilum, lSupMid], r0 * 0.58, r0 * 0.44, 0.75);

  const lApical = toLocal(rx + lw * 0.24, cy + hh * 0.7, cz + 0.002);
  addBranch([lSupMid, lApical], r0 * 0.42, r0 * 0.26, 0.65);
  addBranch(
    [lApical, toLocal(rx + lw * 0.18, cy + hh * 0.84, cz + 0.008)],
    r0 * 0.24,
    r0 * 0.13,
    0.45,
    true,
  );
  addBranch(
    [lApical, toLocal(rx + lw * 0.36, cy + hh * 0.76, cz - 0.012)],
    r0 * 0.24,
    r0 * 0.13,
    0.45,
    true,
  );

  const lSupAnt = toLocal(rx + lw * 0.46, cy + hh * 0.46, cz + 0.02);
  addBranch([lSupMid, lSupAnt], r0 * 0.38, r0 * 0.22, 0.6);
  addBranch(
    [lSupAnt, toLocal(rx + lw * 0.62, cy + hh * 0.38, cz + 0.028)],
    r0 * 0.21,
    r0 * 0.13,
    0.45,
    true,
  );
  addBranch(
    [lSupMid, toLocal(rx + lw * 0.54, cy + hh * 0.4, cz - 0.024)],
    r0 * 0.34,
    r0 * 0.16,
    0.55,
    true,
  );

  // Lingular division sweeping laterally & anteriorly around the heart's cardiac notch
  const lLingula = toLocal(rx + lw * 0.48, cy + hh * 0.04, cz + 0.018);
  addBranch([lSupMid, lLingula], r0 * 0.44, r0 * 0.3, 0.7);
  addBranch(
    [
      lLingula,
      toLocal(rx + lw * 0.64, cy - hh * 0.14, cz + 0.024),
      toLocal(rx + lw * 0.72, cy - hh * 0.28, cz + 0.022),
    ],
    r0 * 0.28,
    r0 * 0.14,
    0.6,
    true,
  );
  addBranch(
    [
      lLingula,
      toLocal(rx + lw * 0.56, cy - hh * 0.26, cz + 0.032),
    ],
    r0 * 0.26,
    r0 * 0.14,
    0.5,
    true,
  );

  // 2) Left Inferior Lobar Bronchus + basal pyramid
  const lInfMid = toLocal(rx + lw * 0.32, cy - hh * 0.32, cz - 0.008);
  addBranch([leftHilum, lInfMid], r0 * 0.56, r0 * 0.42, 0.8);

  addBranch(
    [leftHilum, toLocal(rx + lw * 0.5, cy - hh * 0.06, cz - 0.032)],
    r0 * 0.34,
    r0 * 0.16,
    0.55,
    true,
  );

  const lBasalLat = toLocal(rx + lw * 0.56, cy - hh * 0.52, cz + 0.008);
  addBranch([lInfMid, lBasalLat], r0 * 0.36, r0 * 0.22, 0.6);
  addBranch(
    [lBasalLat, toLocal(rx + lw * 0.72, cy - hh * 0.64, cz + 0.014)],
    r0 * 0.21,
    r0 * 0.13,
    0.45,
    true,
  );
  addBranch(
    [lBasalLat, toLocal(rx + lw * 0.58, cy - hh * 0.76, cz - 0.008)],
    r0 * 0.21,
    r0 * 0.13,
    0.45,
    true,
  );

  const lBasalPost = toLocal(rx + lw * 0.34, cy - hh * 0.58, cz - 0.024);
  addBranch([lInfMid, lBasalPost], r0 * 0.34, r0 * 0.21, 0.6);
  addBranch(
    [lBasalPost, toLocal(rx + lw * 0.42, cy - hh * 0.76, cz - 0.03)],
    r0 * 0.2,
    r0 * 0.12,
    0.45,
    true,
  );
  addBranch(
    [lBasalPost, toLocal(rx + lw * 0.22, cy - hh * 0.7, cz - 0.028)],
    r0 * 0.2,
    r0 * 0.12,
    0.45,
    true,
  );

  // Mainstem bronchial cartilage rings along left & right primary bronchi
  for (const side of [-1, 1] as const) {
    for (let k = 1; k <= 4; k += 1) {
      const f = k / 5;
      const bx = side * rx * (side < 0 ? 0.76 : 0.88) * f;
      const by = (side < 0 ? -0.031 : -0.041) * f;
      const bz = (cz - spec.tracheaZ) * f;
      const bRing = new THREE.TorusGeometry(
        r0 * (side < 0 ? 0.88 : 0.8) * lerp(1.04, 0.88, f),
        r0 * 0.14,
        preset.ringRadialSegs,
        preset.ringTubularSegs,
      );
      bRing.rotateY(side * 0.45);
      bRing.rotateX(Math.PI * 0.32);
      bRing.translate(bx, by, bz);
      accentGeos.push(bRing);
    }
  }

  // Luminous acinar / alveolar micro-clusters glowing softly at distal tertiary/quaternary tips
  for (let i = 0; i < terminalTips.length; i += 1) {
    const tip = terminalTips[i];
    const budGeo = new THREE.SphereGeometry(r0 * 0.24, 6, 5);
    budGeo.translate(tip.x, tip.y, tip.z);
    accentGeos.push(budGeo);
  }

  const mergedBranchesGeo = mergeNormalizedGeometries(branchGeos);
  if (mergedBranchesGeo) {
    const branchMesh = new THREE.Mesh(mergedBranchesGeo, primaryMat);
    branchMesh.name = 'BronchialTreeBranches';
    branchMesh.userData.isStatic = true;
    branchMesh.renderOrder = 2;
    bronchiPivot.add(branchMesh);
  }

  const mergedAccentsGeo = mergeNormalizedGeometries(accentGeos);
  if (mergedAccentsGeo) {
    const accentMesh = new THREE.Mesh(mergedAccentsGeo, accentMat);
    accentMesh.name = 'BronchialRingsAndAcini';
    accentMesh.userData.isStatic = true;
    accentMesh.renderOrder = 2;
    bronchiPivot.add(accentMesh);
  }

  return {
    group,
    bronchiPivot,
    materials: { primaryMat, accentMat },
  };
}

/**
 * Sculpts a single Right (`side = -1`, 3 lobes) or Left (`side = +1`, 2 lobes with deep
 * concave medial-anterior Cardiac Notch & Lingula) translucent lung shell.
 * Concave diaphragmatic bases match the asymmetric double-dome diaphragm directly underneath
 * (right dome slightly higher over the liver than the left dome).
 */
function createSculptedLungGeometry(
  preset: RespiratoryQualityPreset,
  spec: RespiratorySexSpec,
  side: -1 | 1,
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(
    1,
    preset.lungWidthSegs,
    preset.lungHeightSegs,
  );
  const pos = geo.attributes.position;

  const rx = spec.lungLateralWidth;
  const ry = spec.lungHalfHeight;
  const rz = spec.lungDepthZ;
  const isLeftLung = side === 1;

  for (let i = 0; i < pos.count; i += 1) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    const vNorm = clamp01((uy + 1) * 0.5);

    // Taper gracefully toward the superior apex behind clavicle, broad costal base inferiorly
    const apexTaper =
      0.4 + 0.68 * Math.pow(Math.sin(vNorm * Math.PI * 0.8 + 0.16), 0.7);
    let x = ux * rx * apexTaper;
    let y = uy * ry;
    let z = uz * rz * (0.58 + 0.45 * Math.sin(vNorm * Math.PI * 0.85 + 0.12));

    // Flatten medial mediastinal surface facing heart & vertebral column; round lateral costal wall
    const isMedial = side * ux < 0;
    const medialWeight = isMedial ? Math.abs(ux) : 0;
    if (isMedial) {
      x *= 0.6;
    } else {
      const costalBulge = Math.sin(vNorm * Math.PI) * 0.16;
      x += side * rx * costalBulge * Math.abs(ux);
    }

    // Concave diaphragmatic base (sculpted deeper on the right lung to cradle the higher right diaphragm dome!)
    if (uy < -0.25) {
      const baseDepth = clamp01((-uy - 0.25) / 0.75);
      const radial2D = Math.min(1, Math.hypot(ux * 0.9, uz * 0.95));
      const domeArch = isLeftLung ? 0.28 : 0.35;
      const domeIndentation =
        (1 - radial2D * radial2D * 0.76) * Math.pow(baseDepth, 1.3);
      y += ry * domeArch * domeIndentation;
      // Right lung is slightly shorter inferiorly due to elevated right hemidiaphragm over liver
      if (!isLeftLung) {
        y += ry * 0.055 * baseDepth;
      }
    }

    // Crisp Anatomical Interlobar Fissure Grooves:
    // 1. Oblique Fissure on both lungs (sloping from posterior-superior to anterior-inferior)
    const obliqueFissureLine = -0.16 - 0.36 * uz;
    const obliqueGroove =
      gaussian(uy, obliqueFissureLine, 0.068) * (0.4 + 0.6 * Math.abs(ux));
    x *= 1 - 0.17 * obliqueGroove;
    z *= 1 - 0.12 * obliqueGroove;

    if (!isLeftLung) {
      // 2. Right Lung (3 lobes): Horizontal Fissure separating Superior and Middle lobes anteriorly
      if (uz > -0.15) {
        const horizGroove =
          gaussian(uy, 0.17, 0.062) *
          clamp01((uz + 0.15) / 0.85) *
          (0.45 + 0.55 * Math.abs(ux));
        x *= 1 - 0.18 * horizGroove;
        z *= 1 - 0.12 * horizGroove;
      }
    } else {
      // 3. Left Lung (2 lobes): Deep concave medial-anterior Cardiac Notch & subtle inferior Lingula
      // Allows the left-tilted heart to nestle naturally inside without clipping
      const notchHeightEnv = gaussian(uy, -0.2, 0.4);
      const notchFrontEnv = clamp01((uz + 0.42) / 1.25);
      const medialFocus = isMedial
        ? Math.pow(medialWeight, 0.65)
        : Math.max(0, 0.34 - ux) * 0.7;
      const cardiacNotch = medialFocus * notchHeightEnv * notchFrontEnv;
      x += rx * 0.86 * cardiacNotch;
      z -= rz * 0.26 * cardiacNotch;

      // Delicate anterior-inferior Lingula tongue tucking below cardiac notch
      if (uy < -0.46 && uy > -0.84 && uz > 0.2 && ux < 0.15) {
        const lingulaEnv =
          gaussian(uy, -0.64, 0.14) * clamp01((uz - 0.2) / 0.7);
        x -= rx * 0.14 * lingulaEnv;
        z += rz * 0.08 * lingulaEnv;
      }
    }

    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * 3. RIGHT & LEFT LOBED TRANSLUCENT LUNGS ('lungs'):
 * Luminous soft sky-cyan / pearl-pink bioluminescent shells with clear lobar fissures,
 * subtle pleural contour sheen, and concave cardiac notch framing the heart.
 */
function buildLungsGroup(
  preset: RespiratoryQualityPreset,
  spec: RespiratorySexSpec,
): {
  group: THREE.Group;
  rightLungPivot: THREE.Group;
  leftLungPivot: THREE.Group;
  materials: OrganMaterialSet;
} {
  const group = new THREE.Group();
  group.name = 'RespiratoryLungsGroup';
  group.userData.anatomyId = 'lungs';

  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: LUNG_BASE_COLOR.clone(),
    emissive: LUNG_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.42,
    roughness: 0.26,
    metalness: 0.03,
    clearcoat: 0.72,
    clearcoatRoughness: 0.2,
    sheen: 0.76,
    sheenRoughness: 0.28,
    sheenColor: LUNG_FISSURE_COLOR.clone(),
    transparent: true,
    opacity: LUNG_BASE_OPACITY,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  primaryMat.userData = {
    lodBaseOpacity: LUNG_BASE_OPACITY,
    lodSolidDepthWrite: false,
  };

  const pleuralWireMat = new THREE.MeshPhysicalMaterial({
    color: LUNG_PLEURAL_EDGE_COLOR.clone(),
    emissive: LUNG_PLEURAL_EDGE_EMISSIVE.clone(),
    emissiveIntensity: 0.62,
    roughness: 0.25,
    metalness: 0.05,
    wireframe: true,
    transparent: true,
    opacity: LUNG_PLEURAL_WIRE_OPACITY,
    depthWrite: false,
  });
  pleuralWireMat.userData = {
    lodBaseOpacity: LUNG_PLEURAL_WIRE_OPACITY,
    lodSolidDepthWrite: false,
  };

  const rightLungPivot = new THREE.Group();
  rightLungPivot.name = 'RightLungPivot';
  rightLungPivot.userData.isDynamic = true;
  rightLungPivot.position.set(
    -spec.lungMedialX,
    spec.lungCenterY,
    spec.lungCenterZ,
  );
  group.add(rightLungPivot);

  const leftLungPivot = new THREE.Group();
  leftLungPivot.name = 'LeftLungPivot';
  leftLungPivot.userData.isDynamic = true;
  leftLungPivot.position.set(
    spec.lungMedialX,
    spec.lungCenterY,
    spec.lungCenterZ,
  );
  group.add(leftLungPivot);

  const rightLungGeo = createSculptedLungGeometry(preset, spec, -1);
  const rightLungMesh = new THREE.Mesh(rightLungGeo, primaryMat);
  rightLungMesh.name = 'RightLungParenchyma';
  rightLungMesh.userData.anatomyId = 'lungs';
  rightLungMesh.userData.isStatic = true;
  rightLungMesh.renderOrder = 3;
  rightLungPivot.add(rightLungMesh);

  const rightPleuralContourMesh = new THREE.Mesh(rightLungGeo, pleuralWireMat);
  rightPleuralContourMesh.name = 'RightLungPleuralContour';
  rightPleuralContourMesh.userData.anatomyId = 'lungs';
  rightPleuralContourMesh.userData.isStatic = true;
  rightPleuralContourMesh.scale.setScalar(1.005);
  rightPleuralContourMesh.renderOrder = 4;
  rightLungPivot.add(rightPleuralContourMesh);

  const leftLungGeo = createSculptedLungGeometry(preset, spec, 1);
  const leftLungMesh = new THREE.Mesh(leftLungGeo, primaryMat);
  leftLungMesh.name = 'LeftLungParenchyma';
  leftLungMesh.userData.anatomyId = 'lungs';
  leftLungMesh.userData.isStatic = true;
  leftLungMesh.renderOrder = 3;
  leftLungPivot.add(leftLungMesh);

  const leftPleuralContourMesh = new THREE.Mesh(leftLungGeo, pleuralWireMat);
  leftPleuralContourMesh.name = 'LeftLungPleuralContour';
  leftPleuralContourMesh.userData.anatomyId = 'lungs';
  leftPleuralContourMesh.userData.isStatic = true;
  leftPleuralContourMesh.scale.setScalar(1.005);
  leftPleuralContourMesh.renderOrder = 4;
  leftLungPivot.add(leftPleuralContourMesh);

  return {
    group,
    rightLungPivot,
    leftLungPivot,
    materials: { primaryMat, accentMat: pleuralWireMat },
  };
}

/**
 * Computes the exact anatomical height and posterior spine-notch Z contour of the double-domed
 * thoracic diaphragm parachute at normalized polar coordinates `(nx, nz)` where `hypot(nx, nz) <= 1`.
 */
function sampleDiaphragmParachuteSurface(
  nx: number,
  nz: number,
  spec: RespiratorySexSpec,
): { x: number; y: number; z: number } {
  const hw = spec.diaphragmHalfWidth;
  const hd = spec.diaphragmHalfDepth;
  const hh = spec.diaphragmDomeHeight;
  const skirt = spec.diaphragmSkirtDrop;

  const r = Math.min(1, Math.hypot(nx, nz));
  const x = nx * hw;

  // Posterior vertebral notch (diaphragm crura wrap anteriorly around the thoracic spine at -Z)
  let z = nz * hd;
  if (nz < -0.22) {
    const spineNotch = gaussian(nx, 0, 0.25) * clamp01((-nz - 0.22) / 0.78);
    z += hd * 0.38 * spineNotch;
  }

  // Deep concave parachute dome curve: steeply curved costal flanks rising into an arched roof
  const baseDome = Math.pow(Math.max(0, 1 - Math.pow(r, 2.35)), 0.52);

  // Double-domed cupolas: Right hemidiaphragm (-X) arches distinctly higher over the liver
  // than Left hemidiaphragm (+X), separated by a gentle pericardial cardiac saddle!
  const rightCupola = gaussian(nx, -0.48, 0.34) * gaussian(nz, 0.04, 0.56) * 0.3;
  const leftCupola = gaussian(nx, 0.48, 0.34) * gaussian(nz, 0.02, 0.56) * 0.14;
  const cardiacSaddle = gaussian(nx, 0.14, 0.26) * gaussian(nz, 0.18, 0.48) * 0.19;

  // Posterior costal margin slopes significantly lower down the back than the anterior xiphoid arch!
  const posteriorSlope = nz < 0 ? -Math.abs(nz) * skirt * 0.85 * Math.pow(r, 1.3) : 0;
  const anteriorLift = nz > 0 ? nz * hh * 0.12 * Math.pow(r, 1.4) : 0;

  const y =
    -skirt * 0.35 +
    hh * baseDome * (0.96 + rightCupola + leftCupola - cardiacSaddle) +
    posteriorSlope +
    anteriorLift;

  return { x, y, z };
}

/**
 * 4. ANATOMICAL DOUBLE-DOMED PARACHUTE DIAPHRAGM ('diaphragm'):
 * True thickened, sculpted concave double-domed muscular parachute (`LatheGeometry` profile
 * deformed into asymmetric right/left cupolas with real wall thickness, posterior lumbar crura,
 * radial striated muscle fiber grain, and a crisp pale-ivory trefoil Central Tendon inlaid on top).
 */
function buildDiaphragmGroup(
  preset: RespiratoryQualityPreset,
  spec: RespiratorySexSpec,
): {
  group: THREE.Group;
  diaphragmPivot: THREE.Group;
  materials: OrganMaterialSet;
} {
  const group = new THREE.Group();
  group.name = 'RespiratoryDiaphragmGroup';
  group.userData.anatomyId = 'diaphragm';

  const diaphragmPivot = new THREE.Group();
  diaphragmPivot.name = 'DiaphragmBiomechanicsPivot';
  diaphragmPivot.userData.isDynamic = true;
  diaphragmPivot.position.set(0, spec.diaphragmBaseY, spec.diaphragmZ);
  group.add(diaphragmPivot);

  const diaphragmTextures = createDiaphragmFiberTextures(preset.diaphragmTextureSize);

  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: DIAPHRAGM_BASE_COLOR.clone(),
    map: diaphragmTextures.colorMap,
    bumpMap: diaphragmTextures.bumpMap,
    bumpScale: 0.0034,
    emissive: DIAPHRAGM_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.38,
    roughness: 0.42,
    metalness: 0.04,
    clearcoat: 0.38,
    clearcoatRoughness: 0.34,
    sheen: 0.72,
    sheenRoughness: 0.38,
    sheenColor: DIAPHRAGM_SHEEN_COLOR.clone(),
    transparent: true,
    opacity: 0.94,
    depthWrite: true,
    side: THREE.FrontSide,
  });
  primaryMat.userData = { lodBaseOpacity: 0.94, lodSolidDepthWrite: true };

  // Pale-ivory / pearl Central Tendon (Trefoil Aponeurosis) contrasting cleanly with crimson muscle fibers
  const tendonMat = new THREE.MeshPhysicalMaterial({
    color: DIAPHRAGM_TENDON_COLOR.clone(),
    emissive: DIAPHRAGM_TENDON_EMISSIVE.clone(),
    emissiveIntensity: 0.24,
    roughness: 0.64,
    metalness: 0.04,
    clearcoat: 0.26,
    clearcoatRoughness: 0.42,
    sheen: 0.78,
    sheenRoughness: 0.3,
    sheenColor: new THREE.Color('#f8fafc'),
    transparent: true,
    opacity: 0.95,
    depthWrite: true,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    side: THREE.DoubleSide,
  });
  tendonMat.userData = { lodBaseOpacity: 0.95, lodSolidDepthWrite: true };

  // A. Sculpted Thickened Parachute Dome using LatheGeometry closed double-wall profile
  // Profile parameter: outer surface (r: 0.003 -> 1.0), rolled costal rim, inner concave underside (r: 1.0 -> 0.003)
  const samples = preset.diaphragmProfileSamples;
  const lathePts: THREE.Vector2[] = [];
  const wallThickness = 0.0052;

  // Outer thoracic surface from crown (r=0) to costal margin (r=1)
  for (let i = 0; i <= samples; i += 1) {
    const r = lerp(0.003, 1.0, i / samples);
    // Encode r in x and side flag (+1 outer) in y temporarily before full 3D anatomical deformation
    lathePts.push(new THREE.Vector2(r, 1.0));
  }
  // Rounded costal margin rim edge
  lathePts.push(new THREE.Vector2(1.01, 0.0));
  // Inner concave abdominal underside from costal margin (r=1) back to crown (r=0)
  for (let i = samples; i >= 0; i -= 1) {
    const r = lerp(0.003, 1.0, i / samples);
    lathePts.push(new THREE.Vector2(r, -1.0));
  }

  const domeGeo = new THREE.LatheGeometry(lathePts, preset.diaphragmRadialSegs);
  const dPos = domeGeo.attributes.position;
  const dUv = domeGeo.attributes.uv;

  for (let i = 0; i < dPos.count; i += 1) {
    const vx = dPos.getX(i);
    const sideFlag = dPos.getY(i); // +1 outer thoracic dome, 0 rim, -1 inner concave underside
    const vz = dPos.getZ(i);

    const r = Math.hypot(vx, vz);
    const angle = Math.atan2(vz, vx);
    const clampedR = Math.min(1, r);
    const nx = Math.cos(angle) * clampedR;
    const nz = Math.sin(angle) * clampedR;

    const surf = sampleDiaphragmParachuteSurface(nx, nz, spec);

    // Offset inner underside downward & slightly inward to give genuine thick muscular shell volume
    let yOff = 0;
    let radialShrink = 1;
    if (sideFlag < -0.5) {
      yOff = -wallThickness * (0.85 + 0.35 * (1 - clampedR));
      radialShrink = 1 - 0.032 * clampedR;
    } else if (sideFlag > 0.5) {
      yOff = wallThickness * 0.25;
    } else {
      yOff = -wallThickness * 0.32;
    }

    dPos.setXYZ(i, surf.x * radialShrink, surf.y + yOff, surf.z * radialShrink);
    // Map U around angle and V radially from central tendon (0) to costal margin (1)
    dUv.setXY(i, (angle / (Math.PI * 2)) + 0.5, clampedR);
  }
  dPos.needsUpdate = true;
  dUv.needsUpdate = true;
  domeGeo.computeVertexNormals();

  // B. Twin Posterior Muscular Crura descending smoothly alongside vertebral column
  const muscleGeos: THREE.BufferGeometry[] = [domeGeo];
  const hw = spec.diaphragmHalfWidth;
  const hd = spec.diaphragmHalfDepth;
  const skirt = spec.diaphragmSkirtDrop;

  for (const side of [-1, 1] as const) {
    // Right crus (-X) extends slightly lower anatomically than left crus (+X)
    const crusDrop = side < 0 ? skirt * 1.65 : skirt * 1.35;
    const crusStart = sampleDiaphragmParachuteSurface(side * 0.16, -0.58, spec);
    const crusGeo = createTaperedAirwayTube(
      [
        new THREE.Vector3(crusStart.x, crusStart.y + 0.002, crusStart.z),
        new THREE.Vector3(side * hw * 0.15, crusStart.y - crusDrop * 0.45, -hd * 0.42),
        new THREE.Vector3(side * hw * 0.1, crusStart.y - crusDrop, -hd * 0.38),
      ],
      8,
      hw * 0.075,
      hw * 0.032,
      8,
    );
    muscleGeos.push(crusGeo);
  }

  const mergedDiaphragmMuscle = mergeNormalizedGeometries(muscleGeos, true);
  if (mergedDiaphragmMuscle) {
    const domeMesh = new THREE.Mesh(mergedDiaphragmMuscle, primaryMat);
    domeMesh.name = 'ThoracicDiaphragmDome';
    domeMesh.userData.anatomyId = 'diaphragm';
    domeMesh.userData.isStatic = true;
    domeMesh.renderOrder = 2;
    diaphragmPivot.add(domeMesh);
  }

  // C. Pale-Ivory Trefoil Central Tendon inlaid across the crown of the double-dome parachute
  // Shaped like an anatomical 3-leaflet cloverleaf (anterior, right, left leaflets) conforming strictly to the dome
  const tendonRings = Math.max(8, Math.floor(preset.diaphragmProfileSamples * 0.65));
  const tendonSegs = preset.diaphragmRadialSegs;
  const tPositions: number[] = [];
  const tIndices: number[] = [];

  for (let rIdx = 0; rIdx <= tendonRings; rIdx += 1) {
    const uR = rIdx / tendonRings;
    for (let sIdx = 0; sIdx <= tendonSegs; sIdx += 1) {
      const theta = (sIdx / tendonSegs) * Math.PI * 2;
      // 3-leaflet cloverleaf radius boundary: anterior leaflet (+Z), right leaflet (-X), left leaflet (+X)
      const antLobe = Math.max(0, Math.sin(theta));
      const sideLobes = Math.abs(Math.cos(theta));
      const postIndent = Math.max(0, -Math.sin(theta));
      const trefoilBound =
        0.48 +
        0.14 * Math.pow(sideLobes, 1.4) +
        0.1 * Math.pow(antLobe, 1.5) -
        0.2 * Math.pow(postIndent, 1.3);

      const rad = uR * trefoilBound;
      const nx = Math.cos(theta) * rad;
      const nz = Math.sin(theta) * rad + 0.06;
      const surf = sampleDiaphragmParachuteSurface(nx, nz, spec);

      // Float delicately proud of the upper dome surface (feathered flush at outer edge uR=1)
      const lift = wallThickness * 0.25 + 0.0022 * Math.cos(uR * Math.PI * 0.5);
      tPositions.push(surf.x, surf.y + lift, surf.z);
    }
  }

  const stride = tendonSegs + 1;
  for (let rIdx = 0; rIdx < tendonRings; rIdx += 1) {
    for (let sIdx = 0; sIdx < tendonSegs; sIdx += 1) {
      const a = rIdx * stride + sIdx;
      const b = (rIdx + 1) * stride + sIdx;
      const c = (rIdx + 1) * stride + (sIdx + 1);
      const d = rIdx * stride + (sIdx + 1);
      tIndices.push(a, d, b);
      tIndices.push(b, d, c);
    }
  }

  const centralTendonGeo = new THREE.BufferGeometry();
  centralTendonGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(tPositions, 3),
  );
  centralTendonGeo.setIndex(tIndices);
  centralTendonGeo.computeVertexNormals();

  const centralTendonMesh = new THREE.Mesh(centralTendonGeo, tendonMat);
  centralTendonMesh.name = 'DiaphragmCentralTendon';
  centralTendonMesh.userData.anatomyId = 'diaphragm';
  centralTendonMesh.userData.isStatic = true;
  centralTendonMesh.renderOrder = 3;
  diaphragmPivot.add(centralTendonMesh);

  return {
    group,
    diaphragmPivot,
    materials: { primaryMat, accentMat: tendonMat },
  };
}

/**
 * Phase 27 & 29–30 + Batch 3 Visual Overhaul — System 5 (Respiratory):
 * Builds the procedural trachea (with C-rings), rich multi-tier glowing bronchial tree,
 * 3-lobed right & 2-lobed left translucent lungs (with cardiac notch), and a true
 * double-domed muscular parachute diaphragm with pale trefoil central tendon.
 */
export function buildRespiratoryMacro(
  quality: GraphicsQuality,
  sex: AnatomySex,
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];
  const spec = sex === 'male' ? MALE_RESPIRATORY_SPEC : FEMALE_RESPIRATORY_SPEC;

  const rootGroup = new THREE.Group();
  rootGroup.name = `RespiratoryMacro_${sex}`;
  rootGroup.userData.systemId = 'respiratory';

  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'RespiratoryMacroBody';
  bodyGroup.position.y = BODY_GROUND_OFFSET_Y;
  rootGroup.add(bodyGroup);

  const tracheaBuilt = buildTracheaGroup(preset, spec);
  const bronchiBuilt = buildBronchialTreeGroup(preset, spec);
  const lungsBuilt = buildLungsGroup(preset, spec);
  const diaphragmBuilt = buildDiaphragmGroup(preset, spec);

  bodyGroup.add(
    tracheaBuilt.group,
    bronchiBuilt.group,
    lungsBuilt.group,
    diaphragmBuilt.group,
  );

  const refs: RespiratoryMacroRefs = {
    elapsed: 0,
    visualExpansion: 0,
    visualSmoke: 0,
    visualBroncho: 0,
    therapySweepTimer: 0,
    wasTherapyActive: false,
    rightLungPivot: lungsBuilt.rightLungPivot,
    leftLungPivot: lungsBuilt.leftLungPivot,
    bronchiPivot: bronchiBuilt.bronchiPivot,
    diaphragmPivot: diaphragmBuilt.diaphragmPivot,
    tracheaGroup: tracheaBuilt.group,
    baseDiaphragmY: spec.diaphragmBaseY,
    baseRightLungX: -spec.lungMedialX,
    baseLeftLungX: spec.lungMedialX,
    baseLungY: spec.lungCenterY,
    materialsById: {
      trachea: tracheaBuilt.materials,
      bronchi: bronchiBuilt.materials,
      lungs: lungsBuilt.materials,
      diaphragm: diaphragmBuilt.materials,
    },
  };
  rootGroup.userData.respiratoryMacroRefs = refs;

  freezeStaticTransforms(rootGroup);

  return rootGroup;
}

/**
 * Drives live inhale/exhale biomechanics synced to `physiologyEngine.lungExpansion` and
 * `physiologyEngine.respiratoryRate`, flexing the double-dome diaphragm smoothly downward on
 * inhale and doming upward on exhale, while preserving Phase 29–30 smoke darkening, asthma
 * bronchoconstriction narrowing/inflammation, and bronchodilator/O₂ fresh-air relief.
 * Zero per-frame GC allocations.
 */
export function updateRespiratoryMacro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null,
): void {
  const refs = group.userData.respiratoryMacroRefs as
    | RespiratoryMacroRefs
    | undefined;
  if (!refs) return;

  const safeDt = dt > 0 ? Math.min(dt, 0.1) : 0;
  refs.elapsed += safeDt;

  const targetExpansion = clamp01(physiologyEngine.lungExpansion);
  const respRateNorm = clamp01((physiologyEngine.respiratoryRate - 10) / 24);
  const targetSmoke = clamp01(physiologyEngine.smokeExposure / 100);
  const targetBroncho = clamp01(physiologyEngine.bronchoconstriction / 100);
  const isTherapyActive = physiologyEngine.oxygenTherapyActive;

  if (isTherapyActive && !refs.wasTherapyActive) {
    refs.therapySweepTimer = 1.0;
  } else if (!isTherapyActive) {
    refs.therapySweepTimer = 0;
  }
  refs.wasTherapyActive = isTherapyActive;

  if (safeDt > 0) {
    // Tracking speed scales smoothly with respiratoryRate so rapid panting stays crisp
    const expLambda = 9.0 + respRateNorm * 6.5;
    refs.visualExpansion = THREE.MathUtils.damp(
      refs.visualExpansion,
      targetExpansion,
      expLambda,
      safeDt,
    );
    refs.visualSmoke = THREE.MathUtils.damp(
      refs.visualSmoke,
      targetSmoke,
      5.5,
      safeDt,
    );
    refs.visualBroncho = THREE.MathUtils.damp(
      refs.visualBroncho,
      targetBroncho,
      6.5,
      safeDt,
    );
    if (refs.therapySweepTimer > 0) {
      refs.therapySweepTimer = Math.max(0, refs.therapySweepTimer - safeDt * 0.32);
    }
  } else {
    refs.visualExpansion = targetExpansion;
    refs.visualSmoke = targetSmoke;
    refs.visualBroncho = targetBroncho;
  }

  const exp = refs.visualExpansion;
  const smokeNorm = refs.visualSmoke;
  const bronchoNorm = refs.visualBroncho;
  const isTherapySelected = selectedAnatomyId === 'bronchodilator_o2';
  const therapyHighlight = Math.max(
    refs.therapySweepTimer,
    isTherapyActive && isTherapySelected ? 0.65 : 0,
  );

  // 1. Inhale/Exhale Lung Biomechanics (depth modulated slightly by respiratoryRate demand)
  const depthBoost = 1 + respRateNorm * 0.14;
  const lungScaleX = 1 + exp * 0.082 * depthBoost;
  const lungScaleY = 1 + exp * 0.064 * depthBoost;
  const lungScaleZ = 1 + exp * 0.105 * depthBoost;
  const lateralShift = exp * 0.0045;
  const downwardShift = exp * 0.0068;

  SCRATCH_VEC3.set(lungScaleX, lungScaleY, lungScaleZ);
  refs.rightLungPivot.scale.copy(SCRATCH_VEC3);
  refs.rightLungPivot.position.x = refs.baseRightLungX - lateralShift;
  refs.rightLungPivot.position.y = refs.baseLungY - downwardShift;

  refs.leftLungPivot.scale.copy(SCRATCH_VEC3);
  refs.leftLungPivot.position.x = refs.baseLeftLungX + lateralShift;
  refs.leftLungPivot.position.y = refs.baseLungY - downwardShift;

  // 2. Bronchial Tree Dilation vs. Asthma Bronchospasm Narrowing
  const bronchoNarrowXZ = 1 - bronchoNorm * 0.34 + therapyHighlight * 0.05;
  const bronchoNarrowY = 1 - bronchoNorm * 0.12 + therapyHighlight * 0.025;
  SCRATCH_VEC3.set(
    (1 + exp * 0.045) * bronchoNarrowXZ,
    (1 + exp * 0.035) * bronchoNarrowY,
    (1 + exp * 0.05) * bronchoNarrowXZ,
  );
  refs.bronchiPivot.scale.copy(SCRATCH_VEC3);

  // 3. Double-Dome Parachute Diaphragm Flexion synced to respiratoryRate & lungExpansion:
  // On inhale (exp -> 1): muscular dome descends smoothly (-Y) and flattens crown (scale.y < 1)
  // while flaring lower costal margin slightly (+XZ). On exhale (exp -> 0): relaxes & domes upward!
  const descent = exp * (0.019 + respRateNorm * 0.005);
  const domeFlatten = 1 - exp * (0.28 + respRateNorm * 0.06);
  const costalFlare = 1 + exp * 0.042;
  refs.diaphragmPivot.position.y = refs.baseDiaphragmY - descent;
  SCRATCH_VEC3.set(costalFlare, domeFlatten, 1 + exp * 0.055);
  refs.diaphragmPivot.scale.copy(SCRATCH_VEC3);

  // 4. Selection Highlight, Pathology Tinting & Bioluminescent Breathing Glow
  const blend = safeDt > 0 ? 1 - Math.exp(-9.0 * safeDt) : 1;
  const wholeSystemSelected = selectedAnatomyId === 'respiratory';
  const isSmokeSelected = selectedAnatomyId === 'smoke_tar';
  const isAsthmaSelected = selectedAnatomyId === 'asthma_bronchospasm';

  for (let i = 0; i < RESPIRATORY_ORGAN_IDS.length; i += 1) {
    const id = RESPIRATORY_ORGAN_IDS[i];
    const matSet = refs.materialsById[id];
    const isDirectSelected =
      selectedAnatomyId === id ||
      (id === 'lungs' && isSmokeSelected) ||
      (id === 'bronchi' && (isAsthmaSelected || isTherapySelected)) ||
      (id === 'trachea' && isTherapySelected);

    let baseColor = LUNG_BASE_COLOR;
    let baseEmissive = LUNG_EMISSIVE_COLOR;
    let restIntensity = 0.42 + exp * 0.18;

    if (id === 'trachea') {
      baseColor = TRACHEA_BASE_COLOR;
      baseEmissive = TRACHEA_EMISSIVE_COLOR;
      restIntensity = 0.62 + exp * 0.18;
    } else if (id === 'bronchi') {
      baseColor = BRONCHI_BASE_COLOR;
      baseEmissive = BRONCHI_EMISSIVE_COLOR;
      restIntensity = 0.94 + exp * 0.28;
    } else if (id === 'diaphragm') {
      baseColor = DIAPHRAGM_BASE_COLOR;
      baseEmissive = DIAPHRAGM_EMISSIVE_COLOR;
      restIntensity = 0.36 + exp * (0.24 + respRateNorm * 0.1);
    }

    SCRATCH_COLOR.copy(baseColor);
    _targetEmissiveColor.copy(baseEmissive);

    // Phase 29A: Smoke Exposure — darken & desaturate translucent lung lobes
    if (id === 'lungs' && smokeNorm > 0.005) {
      const smokeTint = clamp01(smokeNorm * 1.08);
      SCRATCH_COLOR.lerp(SMOKE_LUNG_SLATE_COLOR, smokeTint * 0.45).lerp(
        SMOKE_LUNG_CHARCOAL_COLOR,
        smokeTint * 0.78,
      );
      _targetEmissiveColor.lerp(SMOKE_LUNG_EMISSIVE_COLOR, smokeTint * 0.88);
      restIntensity = lerp(restIntensity, 0.18 + exp * 0.06, smokeTint);

      if (matSet.primaryMat.sheenColor) {
        _targetSheenColor
          .copy(LUNG_FISSURE_COLOR)
          .lerp(SMOKE_LUNG_SLATE_COLOR, smokeTint * 0.85);
        matSet.primaryMat.sheenColor.lerp(_targetSheenColor, blend);
      }
      matSet.primaryMat.userData.lodBaseOpacity =
        LUNG_BASE_OPACITY + smokeTint * 0.14;
    } else if (id === 'lungs') {
      if (matSet.primaryMat.sheenColor) {
        matSet.primaryMat.sheenColor.lerp(LUNG_FISSURE_COLOR, blend);
      }
      matSet.primaryMat.userData.lodBaseOpacity = LUNG_BASE_OPACITY;
    }

    // Phase 29B: Asthma Bronchospasm — glowing amber-crimson bronchial inflammation
    if (id === 'bronchi' && bronchoNorm > 0.005) {
      const inflame = clamp01(bronchoNorm * 1.05);
      SCRATCH_COLOR.lerp(ASTHMA_AMBER_COLOR, inflame * 0.76);
      _targetEmissiveColor.lerp(ASTHMA_INFLAMMATION_GLOW, inflame * 0.92);
      restIntensity += inflame * (0.85 + pulse * 0.28);
    }

    // Phase 29C: Bronchodilator & O₂ Therapy — fresh-air cyan-emerald sweep along airways
    if ((id === 'trachea' || id === 'bronchi') && therapyHighlight > 0.01) {
      const sweepWave =
        0.5 +
        0.5 *
          Math.sin(
            physiologyEngine.elapsedTime * 6.5 + (id === 'trachea' ? 1.2 : 0),
          );
      const sweepStrength = clamp01(
        therapyHighlight * (0.65 + 0.35 * sweepWave),
      );
      SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, sweepStrength * 0.45);
      _targetEmissiveColor.lerp(SELECTION_GLOW_COLOR, sweepStrength * 0.92);
      restIntensity += sweepStrength * 0.95;
    }

    if (isDirectSelected) {
      SCRATCH_COLOR.lerp(
        id === 'bronchi' && bronchoNorm > 0.25
          ? ASTHMA_AMBER_COLOR
          : id === 'lungs' && smokeNorm > 0.25
            ? SMOKE_LUNG_SLATE_COLOR
            : SELECTION_TINT_COLOR,
        0.35,
      );
      _targetEmissiveColor.lerp(
        id === 'bronchi' && bronchoNorm > 0.25
          ? ASTHMA_INFLAMMATION_GLOW
          : id === 'lungs' && smokeNorm > 0.25
            ? SMOKE_LUNG_SLATE_COLOR
            : SELECTION_GLOW_COLOR,
        0.72,
      );
    } else if (wholeSystemSelected) {
      _targetEmissiveColor.lerp(SELECTION_CYAN_COLOR, 0.36);
    }

    const targetIntensity = isDirectSelected
      ? Math.max(restIntensity + 0.35, 1.08 + pulse * 0.26 + exp * 0.16)
      : wholeSystemSelected
        ? restIntensity + 0.28 + pulse * 0.12
        : restIntensity;

    matSet.primaryMat.color.lerp(SCRATCH_COLOR, blend);
    matSet.primaryMat.emissive.lerp(_targetEmissiveColor, blend);
    matSet.primaryMat.emissiveIntensity =
      safeDt > 0
        ? THREE.MathUtils.damp(
            matSet.primaryMat.emissiveIntensity,
            targetIntensity,
            10.0,
            safeDt,
          )
        : targetIntensity;

    if (matSet.accentMat) {
      if (id === 'lungs') {
        _targetAccentColor.copy(LUNG_PLEURAL_EDGE_COLOR);
        _targetAccentEmissive.copy(LUNG_PLEURAL_EDGE_EMISSIVE);
        if (smokeNorm > 0.005) {
          const smokeTint = clamp01(smokeNorm * 1.08);
          _targetAccentColor.lerp(SMOKE_LUNG_SLATE_COLOR, smokeTint * 0.65);
          _targetAccentEmissive.lerp(SMOKE_LUNG_EMISSIVE_COLOR, smokeTint * 0.75);
        }
        if (isDirectSelected || wholeSystemSelected) {
          _targetAccentColor.lerp(SELECTION_TINT_COLOR, 0.45);
          _targetAccentEmissive.lerp(SELECTION_GLOW_COLOR, 0.72);
        }
        const pleuralIntensity = isDirectSelected
          ? 1.15 + pulse * 0.22
          : wholeSystemSelected
            ? 0.85 + exp * 0.18
            : 0.62 + exp * 0.14;
        matSet.accentMat.color.lerp(_targetAccentColor, blend);
        matSet.accentMat.emissive.lerp(_targetAccentEmissive, blend);
        matSet.accentMat.emissiveIntensity =
          safeDt > 0
            ? THREE.MathUtils.damp(
                matSet.accentMat.emissiveIntensity,
                pleuralIntensity,
                10.0,
                safeDt,
              )
            : pleuralIntensity;
      } else if (id === 'diaphragm') {
        // Pale trefoil Central Tendon accent on top of the muscular dome
        _targetAccentColor.copy(DIAPHRAGM_TENDON_COLOR);
        _targetAccentEmissive.copy(DIAPHRAGM_TENDON_EMISSIVE);
        if (isDirectSelected || wholeSystemSelected) {
          _targetAccentColor.lerp(SELECTION_TINT_COLOR, 0.45);
          _targetAccentEmissive.lerp(SELECTION_GLOW_COLOR, 0.75);
        }
        const tendonIntensity = isDirectSelected
          ? 0.92 + pulse * 0.22
          : wholeSystemSelected
            ? 0.56 + exp * 0.16
            : 0.24 + exp * 0.14;
        matSet.accentMat.color.lerp(_targetAccentColor, blend);
        matSet.accentMat.emissive.lerp(_targetAccentEmissive, blend);
        matSet.accentMat.emissiveIntensity =
          safeDt > 0
            ? THREE.MathUtils.damp(
                matSet.accentMat.emissiveIntensity,
                tendonIntensity,
                10.0,
                safeDt,
              )
            : tendonIntensity;
      } else {
        _targetAccentColor.copy(
          id === 'bronchi' ? BRONCHI_TERMINAL_COLOR : TRACHEA_RING_COLOR,
        );
        _targetAccentEmissive.copy(TRACHEA_RING_EMISSIVE);

        if (id === 'bronchi' && bronchoNorm > 0.005) {
          const inflame = clamp01(bronchoNorm * 1.05);
          _targetAccentColor.lerp(ASTHMA_AMBER_COLOR, inflame * 0.65);
          _targetAccentEmissive.lerp(ASTHMA_INFLAMMATION_GLOW, inflame * 0.88);
        }

        if ((id === 'trachea' || id === 'bronchi') && therapyHighlight > 0.01) {
          _targetAccentColor.lerp(SELECTION_TINT_COLOR, therapyHighlight * 0.55);
          _targetAccentEmissive.lerp(
            SELECTION_GLOW_COLOR,
            therapyHighlight * 0.9,
          );
        }

        if (isDirectSelected) {
          _targetAccentColor.lerp(SELECTION_TINT_COLOR, 0.45);
          if (!(id === 'bronchi' && bronchoNorm > 0.25)) {
            _targetAccentEmissive.lerp(SELECTION_GLOW_COLOR, 0.78);
          }
        }

        const accentTargetIntensity = isDirectSelected
          ? 1.28 + pulse * 0.26 + therapyHighlight * 0.35
          : wholeSystemSelected
            ? 0.94 + exp * 0.18
            : (id === 'bronchi' ? 0.86 : 0.76) +
              exp * 0.18 +
              (id === 'bronchi' ? bronchoNorm * 0.55 : 0) +
              therapyHighlight * 0.65;

        matSet.accentMat.color.lerp(_targetAccentColor, blend);
        matSet.accentMat.emissive.lerp(_targetAccentEmissive, blend);
        matSet.accentMat.emissiveIntensity =
          safeDt > 0
            ? THREE.MathUtils.damp(
                matSet.accentMat.emissiveIntensity,
                accentTargetIntensity,
                10.0,
                safeDt,
              )
            : accentTargetIntensity;
      }
    }
  }
}
