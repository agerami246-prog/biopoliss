import * as THREE from 'three';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';
import { SCRATCH_COLOR, SCRATCH_VEC3 } from '../memoryUtils';

interface DigestiveMicroQualityPreset {
  villusCount: number;
  villusLatheSegs: number;
  baseRadialSegs: number;
  capillaryTubularSegs: number;
  capillaryRadialSegs: number;
  capillaryRingCount: number;
  lactealLatheSegs: number;
  microvilliCount: number;
  glucoseCount: number;
  lipidCount: number;
  particleSphereSegs: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, DigestiveMicroQualityPreset> = {
  low: {
    villusCount: 5,
    villusLatheSegs: 16,
    baseRadialSegs: 24,
    capillaryTubularSegs: 42,
    capillaryRadialSegs: 8,
    capillaryRingCount: 8,
    lactealLatheSegs: 14,
    microvilliCount: 54,
    glucoseCount: 44,
    lipidCount: 28,
    particleSphereSegs: 7,
  },
  medium: {
    villusCount: 6,
    villusLatheSegs: 22,
    baseRadialSegs: 32,
    capillaryTubularSegs: 64,
    capillaryRadialSegs: 12,
    capillaryRingCount: 12,
    lactealLatheSegs: 18,
    microvilliCount: 92,
    glucoseCount: 72,
    lipidCount: 46,
    particleSphereSegs: 9,
  },
  high: {
    villusCount: 7,
    villusLatheSegs: 28,
    baseRadialSegs: 40,
    capillaryTubularSegs: 88,
    capillaryRadialSegs: 16,
    capillaryRingCount: 16,
    lactealLatheSegs: 24,
    microvilliCount: 136,
    glucoseCount: 100,
    lipidCount: 64,
    particleSphereSegs: 11,
  },
};

const CHEST_FOCUS_POS = new THREE.Vector3(0, 1.25, 0.02);
const MUCOSAL_BASE_Y = -0.072;

// Pre-allocated bioluminescent colors (zero per-frame allocations)
const VILLUS_CORAL_COLOR = new THREE.Color('#fb923c');
const VILLUS_AMBER_COLOR = new THREE.Color('#f59e0b');
const VILLUS_SHEEN_COLOR = new THREE.Color('#fed7aa');
const VILLUS_EMISSIVE_COLOR = new THREE.Color('#ea580c');
const COMPANION_VILLUS_COLOR = new THREE.Color('#f97316');
const COMPANION_EMISSIVE_COLOR = new THREE.Color('#c2410c');
const MUCOSAL_BASE_COLOR = new THREE.Color('#9a3412');
const MUCOSAL_BASE_EMISSIVE = new THREE.Color('#7c2d12');
const MICROVILLI_RIM_COLOR = new THREE.Color('#fde68a');
const MICROVILLI_RIM_EMISSIVE = new THREE.Color('#f59e0b');

const CAPILLARY_ARTERIAL_RED = new THREE.Color('#ef4444');
const CAPILLARY_MID_VIOLET = new THREE.Color('#8b5cf6');
const CAPILLARY_VENOUS_BLUE = new THREE.Color('#3b82f6');
const CAPILLARY_EMISSIVE_BASE = new THREE.Color('#b91c1c');
const CAPILLARY_RING_COLOR = new THREE.Color('#fca5a5');
const CAPILLARY_RING_EMISSIVE = new THREE.Color('#ef4444');

const LACTEAL_BASE_COLOR = new THREE.Color('#10b981');
const LACTEAL_LIGHT_JADE = new THREE.Color('#34d399');
const LACTEAL_EMISSIVE_BASE = new THREE.Color('#059669');
const LACTEAL_CHYLE_CORE = new THREE.Color('#a7f3d0');

const GLUCOSE_GOLD_COLOR = new THREE.Color('#fbbf24');
const GLUCOSE_BRIGHT_GOLD = new THREE.Color('#fde047');
const AMINO_CYAN_COLOR = new THREE.Color('#22d3ee');
const AMINO_SKY_COLOR = new THREE.Color('#38bdf8');

const LIPID_EMERALD_COLOR = new THREE.Color('#34d399');
const LIPID_LIME_YELLOW = new THREE.Color('#bef264');
const LIPID_BILE_GOLD = new THREE.Color('#fde047');

const SELECTION_GLOW_CYAN = new THREE.Color('#22d3ee');
const SELECTION_GLOW_EMERALD = new THREE.Color('#34d399');
const SELECTION_TINT_WHITE = new THREE.Color('#f0f9ff');
const STRESS_MUTED_AMBER = new THREE.Color('#92400e');

// Module-level scratch helpers (strictly zero allocations inside updateDigestiveMicro)
const _dummy = new THREE.Object3D();
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecC = new THREE.Vector3();
const _localPos = new THREE.Vector3();
const _swayQuat = new THREE.Quaternion();
const _swayEuler = new THREE.Euler();
const _targetEmissive = new THREE.Color();

interface VillusPlacementSpec {
  x: number;
  z: number;
  baseYOffset: number;
  height: number;
  radius: number;
  tiltX: number;
  tiltZ: number;
  phaseOffset: number;
  isHero: boolean;
}

interface VillusPivotRef {
  pivot: THREE.Group;
  basePos: THREE.Vector3;
  baseTiltX: number;
  baseTiltZ: number;
  phaseOffset: number;
  swayAmp: number;
  isHero: boolean;
}

interface GlucoseParticleData {
  /** 0 = central hero villus (enters capillary arch), >0 = companion villus brush-border uptake */
  villusIdx: number;
  /** Phase in [0, 1): 0..0.34 lumen float -> 0.34..0.60 brush-border crossing -> 0.60..1.0 capillary stream */
  phase: number;
  speed: number;
  /** Starting lumen coordinates in microRoot space */
  lumenX: number;
  lumenY: number;
  lumenZ: number;
  /** Entry parameter t along the hero capillary curve (0.18..0.68) */
  capEntryT: number;
  /** Brush border crossing offset in local villus space */
  borderAngle: number;
  borderHeightFrac: number;
  swirlPhase: number;
  baseScale: number;
  /** 0 = glucose (gold), 1 = amino acid (cyan) */
  isAmino: boolean;
}

interface LipidParticleData {
  /** Phase in [0, 1): 0..0.30 emulsified lumen -> 0.30..0.55 enterocyte chylomicron packaging -> 0.55..1.0 lacteal descent */
  phase: number;
  speed: number;
  lumenX: number;
  lumenY: number;
  lumenZ: number;
  /** Entry height fraction along the central lacteal (0.52..0.92) */
  lactealEntryY: number;
  entryAngle: number;
  swirlPhase: number;
  baseScale: number;
  /** Density activation threshold [0..1] so low bile shows sparse micelles and bileFlow > 35 surges visibly */
  activationThreshold: number;
}

interface DigestiveMicroRefs {
  elapsed: number;
  visualActivity: number;
  visualGlucoseNorm: number;
  visualBileSurge: number;
  visualStress: number;
  microRoot: THREE.Group;
  villiPivots: VillusPivotRef[];
  heroPivot: THREE.Group;
  heroHeight: number;
  heroRadius: number;
  heroOuterMat: THREE.MeshPhysicalMaterial;
  heroRimMat: THREE.MeshStandardMaterial;
  companionOuterMat: THREE.MeshPhysicalMaterial;
  mucosalBaseMat: THREE.MeshPhysicalMaterial;
  microvilliMesh: THREE.InstancedMesh;
  microvilliMat: THREE.MeshStandardMaterial;
  capillaryGroup: THREE.Group;
  capillaryCurve: THREE.CatmullRomCurve3;
  capillaryMat: THREE.MeshPhysicalMaterial;
  capillaryRungMat: THREE.MeshPhysicalMaterial;
  capillaryRingMat: THREE.MeshStandardMaterial;
  lactealGroup: THREE.Group;
  lactealOuterMat: THREE.MeshPhysicalMaterial;
  lactealCoreMat: THREE.MeshStandardMaterial;
  lactealRingMat: THREE.MeshStandardMaterial;
  lactealTopY: number;
  lactealBottomY: number;
  glucoseInstancedMesh: THREE.InstancedMesh;
  glucoseMat: THREE.MeshStandardMaterial;
  glucoseData: GlucoseParticleData[];
  lipidInstancedMesh: THREE.InstancedMesh;
  lipidMat: THREE.MeshStandardMaterial;
  lipidData: LipidParticleData[];
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Stamps `anatomyId` and `systemId: 'digestive'` on a group and all descendants.
 */
function stampDigestiveMicroAnatomyId(
  object: THREE.Object3D,
  anatomyId: string,
  renderOrder: number,
): void {
  object.userData = {
    ...object.userData,
    anatomyId,
    systemId: 'digestive',
  };
  object.traverse((child) => {
    child.userData = {
      ...child.userData,
      anatomyId,
      systemId: 'digestive',
    };
    if (child instanceof THREE.Mesh) {
      child.renderOrder = renderOrder;
    }
  });
}

/**
 * Computes the curved mucosal surface height at (x, z) so every villus sits flush
 * on the arched intestinal fold (plica circularis) with zero floating gaps.
 */
function mucosalHeightAt(x: number, z: number): number {
  const r2 = x * x + z * z;
  const gentleArch = Math.max(-0.022, 0.011 - r2 * 0.92);
  return MUCOSAL_BASE_Y + gentleArch;
}

/**
 * Creates a finger-like Intestinal Villus shell pivoted at its mucosal base (y = 0)
 * rising smoothly to a softly rounded enterocyte dome at y = height.
 */
function createVillusLatheGeometry(
  radius: number,
  height: number,
  radialSegs: number,
): THREE.LatheGeometry {
  const profile: THREE.Vector2[] = [];
  const steps = 18;

  for (let i = 0; i <= steps; i += 1) {
    const v = i / steps; // 0 = mucosal crypt base, 1 = dome apex
    let r: number;
    let y: number;

    if (v < 0.14) {
      // Subtle flared collar merging smoothly into mucosal crypts of Lieberkuhn
      const u = v / 0.14;
      r = radius * (1.26 - 0.28 * smoothstep(0, 1, u));
      y = v * height;
    } else if (v < 0.78) {
      // Columnar finger body with organic subtle cellular undulation
      const u = (v - 0.14) / 0.64;
      const bodyTaper = lerp(0.98, 0.84, u);
      const ripple = 1 + 0.032 * Math.sin(u * Math.PI * 3.0);
      r = radius * bodyTaper * ripple;
      y = v * height;
    } else {
      // Rounded dome apex
      const u = (v - 0.78) / 0.22;
      const theta = u * (Math.PI * 0.5);
      r = Math.max(0.0004, radius * 0.84 * Math.cos(theta));
      y = height * 0.78 + height * 0.22 * Math.sin(theta);
    }

    profile.push(new THREE.Vector2(r, y));
  }

  const geo = new THREE.LatheGeometry(profile, radialSegs);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates the blind-ended central lymphatic lacteal vessel rising vertically
 * inside the core of a villus.
 */
function createLactealGeometry(
  baseRadius: number,
  topRadius: number,
  bottomY: number,
  topY: number,
  radialSegs: number,
): THREE.LatheGeometry {
  const points: THREE.Vector2[] = [];
  const span = topY - bottomY;
  const steps = 14;

  for (let i = 0; i <= steps; i += 1) {
    const v = i / steps;
    if (v < 0.82) {
      const u = v / 0.82;
      const r =
        lerp(baseRadius, topRadius, u) *
        (1 + 0.06 * Math.sin(u * Math.PI * 2.5));
      points.push(new THREE.Vector2(r, bottomY + v * span));
    } else {
      // Bulbous blind-ended lymphatic dome tip
      const u = (v - 0.82) / 0.18;
      const theta = u * (Math.PI * 0.5);
      const r = Math.max(0.0003, topRadius * 1.12 * Math.cos(theta));
      const y = bottomY + span * 0.82 + span * 0.18 * Math.sin(theta);
      points.push(new THREE.Vector2(r, y));
    }
  }

  const geo = new THREE.LatheGeometry(points, radialSegs);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the 3D placement table for 5–7 Intestinal Villi (Central Hero + 4–6 companions).
 */
function createVillusClusterSpecs(villusCount: number): VillusPlacementSpec[] {
  const allSpecs: VillusPlacementSpec[] = [
    // 0: Central Hero Villus (tall, translucent, exposing full internal capillary arch + central lacteal)
    {
      x: 0.0,
      z: 0.006,
      baseYOffset: 0,
      height: 0.148,
      radius: 0.0365,
      tiltX: 0.02,
      tiltZ: -0.015,
      phaseOffset: 0.0,
      isHero: true,
    },
    // 1: Front-left flanking villus
    {
      x: -0.078,
      z: 0.038,
      baseYOffset: -0.002,
      height: 0.116,
      radius: 0.0275,
      tiltX: 0.07,
      tiltZ: 0.11,
      phaseOffset: 0.85,
      isHero: false,
    },
    // 2: Front-right flanking villus
    {
      x: 0.078,
      z: 0.034,
      baseYOffset: -0.002,
      height: 0.118,
      radius: 0.028,
      tiltX: 0.06,
      tiltZ: -0.1,
      phaseOffset: 1.65,
      isHero: false,
    },
    // 3: Back-left companion villus
    {
      x: -0.068,
      z: -0.052,
      baseYOffset: -0.001,
      height: 0.128,
      radius: 0.029,
      tiltX: -0.08,
      tiltZ: 0.09,
      phaseOffset: 2.5,
      isHero: false,
    },
    // 4: Back-right companion villus
    {
      x: 0.07,
      z: -0.05,
      baseYOffset: -0.001,
      height: 0.126,
      radius: 0.0285,
      tiltX: -0.08,
      tiltZ: -0.09,
      phaseOffset: 3.3,
      isHero: false,
    },
    // 5: Rear-center tall villus (medium & high quality)
    {
      x: 0.004,
      z: -0.078,
      baseYOffset: 0,
      height: 0.132,
      radius: 0.028,
      tiltX: -0.11,
      tiltZ: 0.02,
      phaseOffset: 4.15,
      isHero: false,
    },
    // 6: Lateral outer-left ridge villus (high quality)
    {
      x: -0.112,
      z: -0.008,
      baseYOffset: -0.004,
      height: 0.104,
      radius: 0.025,
      tiltX: 0.02,
      tiltZ: 0.16,
      phaseOffset: 5.0,
      isHero: false,
    },
  ];

  return allSpecs.slice(0, Math.min(allSpecs.length, Math.max(5, villusCount)));
}

/**
 * Builds the arterial-to-venous capillary arch weaving inside the central hero villus
 * (ascending on -X as crimson arterial capillary, looping over the dome apex,
 * and descending on +X as blue hepatic portal venule).
 */
function createHeroCapillaryCurve(
  heroRadius: number,
  heroHeight: number,
): THREE.CatmullRomCurve3 {
  const rx = heroRadius * 0.58;
  const rz = heroRadius * 0.44;
  return new THREE.CatmullRomCurve3(
    [
      // Submucosal arteriole entry (t = 0)
      new THREE.Vector3(-rx * 1.18, -0.016, 0.006),
      new THREE.Vector3(-rx * 0.96, heroHeight * 0.12, rz * 0.55),
      new THREE.Vector3(-rx * 0.92, heroHeight * 0.34, rz * 0.85),
      new THREE.Vector3(-rx * 0.84, heroHeight * 0.56, rz * 0.35),
      new THREE.Vector3(-rx * 0.68, heroHeight * 0.76, -rz * 0.25),
      // Sub-apical capillary crown looping gracefully over the central lacteal tip
      new THREE.Vector3(-rx * 0.22, heroHeight * 0.885, rz * 0.42),
      new THREE.Vector3(rx * 0.24, heroHeight * 0.88, -rz * 0.36),
      // Descending venous limb weaving gently around the right wall
      new THREE.Vector3(rx * 0.68, heroHeight * 0.74, -rz * 0.62),
      new THREE.Vector3(rx * 0.86, heroHeight * 0.52, rz * 0.28),
      new THREE.Vector3(rx * 0.92, heroHeight * 0.28, rz * 0.76),
      new THREE.Vector3(rx * 0.96, heroHeight * 0.09, rz * 0.22),
      // Hepatic portal venule outflow (t = 1)
      new THREE.Vector3(rx * 1.18, -0.016, -0.004),
    ],
    false,
    'catmullrom',
    0.45,
  );
}

/**
 * Applies a smooth per-vertex arterial-crimson (#ef4444) -> violet -> venous-blue (#3b82f6)
 * gradient along a TubeGeometry based on tubular ring index.
 */
function applyCapillaryGradientColors(
  tubeGeo: THREE.TubeGeometry,
  tubularSegs: number,
  radialSegs: number,
): void {
  const posAttr = tubeGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  const ringStride = radialSegs + 1;
  const vColor = new THREE.Color();

  for (let i = 0; i < posAttr.count; i += 1) {
    const ringIdx = Math.floor(i / ringStride);
    const u = clamp01(ringIdx / Math.max(1, tubularSegs));

    if (u < 0.52) {
      vColor
        .copy(CAPILLARY_ARTERIAL_RED)
        .lerp(CAPILLARY_MID_VIOLET, smoothstep(0.18, 0.52, u));
    } else {
      vColor
        .copy(CAPILLARY_MID_VIOLET)
        .lerp(CAPILLARY_VENOUS_BLUE, smoothstep(0.52, 0.84, u));
    }

    colors[i * 3] = vColor.r;
    colors[i * 3 + 1] = vColor.g;
    colors[i * 3 + 2] = vColor.b;
  }

  tubeGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

/**
 * Phase 36 — System 7 (Digestive Micro: 3D Intestinal Villi, Capillary & Lacteal Nutrient Absorption):
 * 1. Cluster of 5–7 translucent warm coral-amber finger-like Intestinal Villi rising from a curved
 *    mucosal base with shimmering microvilli brush-border highlights (`intestinal_villi`).
 * 2. Internal glowing crimson-to-blue capillary arch & anastomosing network (`villus_capillary`).
 * 3. Luminous emerald-jade central lymphatic vessel (`lacteal`) in the axis of the villus.
 * 4. Dual live `InstancedMesh` nutrient streams:
 *    - Glucose & Amino Acids (gold/cyan) crossing the brush border into the capillary loop.
 *    - Bile-emulsified Fat / Lipid micelles (emerald-yellow) streaming into the central lacteal.
 */
export function buildDigestiveMicro(
  quality: GraphicsQuality,
  sex: AnatomySex,
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];

  const rootGroup = new THREE.Group();
  rootGroup.name = `DigestiveMicro_${sex}`;
  rootGroup.position.copy(CHEST_FOCUS_POS);
  rootGroup.userData = { systemId: 'digestive' };

  const microRoot = new THREE.Group();
  microRoot.name = 'DigestiveVilliClusterRoot';
  microRoot.rotation.set(0.17, -0.18, 0);
  microRoot.userData = { isDynamic: true, systemId: 'digestive' };
  rootGroup.add(microRoot);

  // =========================================================================
  // 1. CURVED MUCOSAL BASE, CRYPTS & SUBMUCOSAL BED (`intestinal_villi`)
  // =========================================================================
  const mucosalBaseGroup = new THREE.Group();
  mucosalBaseGroup.name = 'IntestinalMucosalBaseGroup';
  microRoot.add(mucosalBaseGroup);

  const mucosalBaseMat = new THREE.MeshPhysicalMaterial({
    color: MUCOSAL_BASE_COLOR.clone(),
    emissive: MUCOSAL_BASE_EMISSIVE.clone(),
    emissiveIntensity: 0.42,
    roughness: 0.52,
    metalness: 0.04,
    clearcoat: 0.35,
    clearcoatRoughness: 0.42,
    sheen: 0.55,
    sheenColor: VILLUS_CORAL_COLOR.clone(),
    transparent: true,
    opacity: 0.88,
    depthWrite: true,
  });
  mucosalBaseMat.userData = { lodBaseOpacity: 0.88, lodSolidDepthWrite: true };

  // Sculpted gently-arched mucosal disc (plica circularis cross-section)
  const baseRadius = 0.165;
  const baseThickness = 0.032;
  const baseGeo = new THREE.CylinderGeometry(
    baseRadius,
    baseRadius * 0.94,
    baseThickness,
    preset.baseRadialSegs,
    3,
    false,
  );
  const basePos = baseGeo.attributes.position;
  for (let i = 0; i < basePos.count; i += 1) {
    const bx = basePos.getX(i);
    const by = basePos.getY(i);
    const bz = basePos.getZ(i);
    const r2 = bx * bx + bz * bz;
    const archOffset = Math.max(-0.022, 0.011 - r2 * 0.92);
    // Subtle organic mucosal crypt undulation on the top surface
    const cryptRipple =
      by > 0 ? 0.0024 * Math.sin(bx * 52) * Math.cos(bz * 52) : 0;
    basePos.setXYZ(i, bx, by + archOffset + cryptRipple, bz);
  }
  basePos.needsUpdate = true;
  baseGeo.computeVertexNormals();

  const mucosalSlabMesh = new THREE.Mesh(baseGeo, mucosalBaseMat);
  mucosalSlabMesh.name = 'CurvedMucosalPlicaBase';
  mucosalSlabMesh.position.set(0, MUCOSAL_BASE_Y - baseThickness * 0.5, 0);
  mucosalBaseGroup.add(mucosalSlabMesh);

  // Translucent muscularis mucosae basal rim ring
  const submucosaRimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#7c2d12'),
    emissive: new THREE.Color('#431407'),
    emissiveIntensity: 0.35,
    roughness: 0.62,
    metalness: 0.05,
    transparent: true,
    opacity: 0.72,
    depthWrite: true,
  });
  submucosaRimMat.userData = { lodBaseOpacity: 0.72, lodSolidDepthWrite: true };

  const rimRingGeo = new THREE.TorusGeometry(
    baseRadius * 0.97,
    0.0075,
    8,
    preset.baseRadialSegs,
  );
  rimRingGeo.rotateX(Math.PI / 2);
  const rimRingMesh = new THREE.Mesh(rimRingGeo, submucosaRimMat);
  rimRingMesh.name = 'MuscularisMucosaeCollar';
  rimRingMesh.position.set(0, MUCOSAL_BASE_Y - 0.024, 0);
  mucosalBaseGroup.add(rimRingMesh);

  // Submucosal horizontal vascular & lymphatic feeder trunks underneath the mucosal bed
  const feederArterioleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.145, MUCOSAL_BASE_Y - 0.014, 0.018),
    new THREE.Vector3(-0.058, MUCOSAL_BASE_Y - 0.009, 0.012),
    new THREE.Vector3(0.058, MUCOSAL_BASE_Y - 0.009, -0.004),
    new THREE.Vector3(0.145, MUCOSAL_BASE_Y - 0.014, -0.012),
  ]);
  const feederCapGeo = new THREE.TubeGeometry(
    feederArterioleCurve,
    28,
    0.0052,
    8,
    false,
  );
  applyCapillaryGradientColors(feederCapGeo, 28, 8);

  const submucosalCapMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    vertexColors: true,
    emissive: CAPILLARY_EMISSIVE_BASE.clone(),
    emissiveIntensity: 0.55,
    roughness: 0.25,
    metalness: 0.06,
    clearcoat: 0.8,
    transparent: true,
    opacity: 0.85,
    depthWrite: true,
  });
  submucosalCapMat.userData = { lodBaseOpacity: 0.85, lodSolidDepthWrite: true };

  const submucosalCapMesh = new THREE.Mesh(feederCapGeo, submucosalCapMat);
  submucosalCapMesh.name = 'SubmucosalPortalVesselTrunk';
  submucosalCapMesh.userData = {
    anatomyId: 'villus_capillary',
    systemId: 'digestive',
  };
  submucosalCapMesh.renderOrder = 2;
  microRoot.add(submucosalCapMesh);

  const feederLymphCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.02, MUCOSAL_BASE_Y - 0.022, -0.13),
    new THREE.Vector3(0.0, MUCOSAL_BASE_Y - 0.014, 0.006),
    new THREE.Vector3(0.024, MUCOSAL_BASE_Y - 0.022, 0.13),
  ]);
  const feederLymphGeo = new THREE.TubeGeometry(
    feederLymphCurve,
    20,
    0.0054,
    8,
    false,
  );
  const submucosalLymphMat = new THREE.MeshPhysicalMaterial({
    color: LACTEAL_BASE_COLOR.clone(),
    emissive: LACTEAL_EMISSIVE_BASE.clone(),
    emissiveIntensity: 0.72,
    roughness: 0.24,
    metalness: 0.05,
    clearcoat: 0.82,
    transparent: true,
    opacity: 0.86,
    depthWrite: true,
  });
  submucosalLymphMat.userData = { lodBaseOpacity: 0.86, lodSolidDepthWrite: true };

  const submucosalLymphMesh = new THREE.Mesh(feederLymphGeo, submucosalLymphMat);
  submucosalLymphMesh.name = 'SubmucosalLymphaticCollectingTrunk';
  submucosalLymphMesh.userData = {
    anatomyId: 'lacteal',
    systemId: 'digestive',
  };
  submucosalLymphMesh.renderOrder = 2;
  microRoot.add(submucosalLymphMesh);

  stampDigestiveMicroAnatomyId(mucosalBaseGroup, 'intestinal_villi', 1);

  // =========================================================================
  // 2. CLUSTER OF 5–7 FINGER-LIKE INTESTINAL VILLI (`intestinal_villi`)
  // =========================================================================
  // Hero outer dome: airy translucent warm coral-amber so internal capillary & lacteal stay crystal clear
  const heroOuterMat = new THREE.MeshPhysicalMaterial({
    color: VILLUS_CORAL_COLOR.clone(),
    emissive: VILLUS_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.36,
    roughness: 0.22,
    metalness: 0.03,
    clearcoat: 0.86,
    clearcoatRoughness: 0.18,
    sheen: 0.9,
    sheenRoughness: 0.24,
    sheenColor: VILLUS_SHEEN_COLOR.clone(),
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  heroOuterMat.userData = { lodBaseOpacity: 0.34, lodSolidDepthWrite: false };

  // Subtle shimmering brush-border inner/outer rim highlight on hero villus
  const heroRimMat = new THREE.MeshStandardMaterial({
    color: VILLUS_AMBER_COLOR.clone(),
    emissive: MICROVILLI_RIM_EMISSIVE.clone(),
    emissiveIntensity: 0.78,
    roughness: 0.3,
    metalness: 0.05,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    side: THREE.BackSide,
  });
  heroRimMat.userData = { lodBaseOpacity: 0.16, lodSolidDepthWrite: false };

  // Surrounding companion villi material (slightly richer coral-amber opacity for depth framing)
  const companionOuterMat = new THREE.MeshPhysicalMaterial({
    color: COMPANION_VILLUS_COLOR.clone(),
    emissive: COMPANION_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.34,
    roughness: 0.3,
    metalness: 0.04,
    clearcoat: 0.72,
    clearcoatRoughness: 0.24,
    sheen: 0.82,
    sheenRoughness: 0.28,
    sheenColor: VILLUS_SHEEN_COLOR.clone(),
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  companionOuterMat.userData = { lodBaseOpacity: 0.46, lodSolidDepthWrite: false };

  // Simplified internal core materials for companion villi (cohesive histological detail)
  const miniCapillaryMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f43f5e'),
    emissive: new THREE.Color('#be123c'),
    emissiveIntensity: 0.58,
    roughness: 0.28,
    metalness: 0.05,
    transparent: true,
    opacity: 0.64,
    depthWrite: false,
  });
  miniCapillaryMat.userData = { lodBaseOpacity: 0.64, lodSolidDepthWrite: false };

  const miniLactealMat = new THREE.MeshStandardMaterial({
    color: LACTEAL_BASE_COLOR.clone(),
    emissive: LACTEAL_EMISSIVE_BASE.clone(),
    emissiveIntensity: 0.68,
    roughness: 0.26,
    metalness: 0.04,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  miniLactealMat.userData = { lodBaseOpacity: 0.72, lodSolidDepthWrite: false };

  const villusSpecs = createVillusClusterSpecs(preset.villusCount);
  const villiPivots: VillusPivotRef[] = [];

  // Shared unit-normalized companion villus geometry scaled per companion for minimal geometry count
  const companionShellGeo = createVillusLatheGeometry(
    1.0,
    1.0,
    Math.max(12, preset.villusLatheSegs - 4),
  );
  const miniLactealGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.72, 8);
  const miniCapArchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.48, 0.02, 0.05),
    new THREE.Vector3(-0.44, 0.56, 0.12),
    new THREE.Vector3(0.0, 0.82, 0.0),
    new THREE.Vector3(0.44, 0.56, -0.12),
    new THREE.Vector3(0.48, 0.02, -0.05),
  ]);
  const miniCapArchGeo = new THREE.TubeGeometry(miniCapArchCurve, 18, 0.085, 6, false);

  let heroPivot!: THREE.Group;
  let heroHeight = villusSpecs[0].height;
  let heroRadius = villusSpecs[0].radius;

  for (let i = 0; i < villusSpecs.length; i += 1) {
    const spec = villusSpecs[i];
    const baseY = mucosalHeightAt(spec.x, spec.z) + spec.baseYOffset;

    const pivot = new THREE.Group();
    pivot.name = spec.isHero ? 'HeroIntestinalVillusPivot' : `CompanionVillusPivot_${i}`;
    pivot.position.set(spec.x, baseY, spec.z);
    pivot.rotation.set(spec.tiltX, 0, spec.tiltZ);
    pivot.userData = {
      isDynamic: true,
      anatomyId: 'intestinal_villi',
      systemId: 'digestive',
    };
    microRoot.add(pivot);

    if (spec.isHero) {
      heroPivot = pivot;
      heroHeight = spec.height;
      heroRadius = spec.radius;

      // Translucent hero epithelial brush-border outer dome
      const heroShellGeo = createVillusLatheGeometry(
        spec.radius,
        spec.height,
        preset.villusLatheSegs,
      );
      const heroShellMesh = new THREE.Mesh(heroShellGeo, heroOuterMat);
      heroShellMesh.name = 'HeroVillusEpithelialBrushBorder';
      heroShellMesh.userData = {
        anatomyId: 'intestinal_villi',
        systemId: 'digestive',
      };
      heroShellMesh.renderOrder = 6;
      pivot.add(heroShellMesh);

      // Soft warm golden microvilli rim glow slightly enveloping the outer silhouette
      const heroRimMesh = new THREE.Mesh(heroShellGeo, heroRimMat);
      heroRimMesh.name = 'HeroVillusMicrovilliRimHalo';
      heroRimMesh.scale.set(1.045, 1.015, 1.045);
      heroRimMesh.userData = {
        anatomyId: 'intestinal_villi',
        systemId: 'digestive',
      };
      heroRimMesh.renderOrder = 5;
      pivot.add(heroRimMesh);
    } else {
      const compShell = new THREE.Mesh(companionShellGeo, companionOuterMat);
      compShell.name = `CompanionVillusShell_${i}`;
      compShell.scale.set(spec.radius, spec.height, spec.radius);
      compShell.userData = {
        anatomyId: 'intestinal_villi',
        systemId: 'digestive',
      };
      compShell.renderOrder = 5;
      pivot.add(compShell);

      // Internal miniature capillary arch & central lacteal inside each companion villus
      const miniCap = new THREE.Mesh(miniCapArchGeo, miniCapillaryMat);
      miniCap.name = `CompanionVillusCapillary_${i}`;
      miniCap.scale.set(spec.radius, spec.height, spec.radius);
      miniCap.rotation.y = i * 1.05;
      miniCap.userData = {
        anatomyId: 'villus_capillary',
        systemId: 'digestive',
      };
      miniCap.renderOrder = 3;
      pivot.add(miniCap);

      const miniLac = new THREE.Mesh(miniLactealGeo, miniLactealMat);
      miniLac.name = `CompanionVillusLacteal_${i}`;
      miniLac.position.set(0, spec.height * 0.4, 0);
      miniLac.scale.set(spec.radius, spec.height, spec.radius);
      miniLac.userData = {
        anatomyId: 'lacteal',
        systemId: 'digestive',
      };
      miniLac.renderOrder = 3;
      pivot.add(miniLac);
    }

    villiPivots.push({
      pivot,
      basePos: new THREE.Vector3(spec.x, baseY, spec.z),
      baseTiltX: spec.tiltX,
      baseTiltZ: spec.tiltZ,
      phaseOffset: spec.phaseOffset,
      swayAmp: spec.isHero ? 0.048 : 0.068,
      isHero: spec.isHero,
    });
  }

  // Shimmering Microvilli Brush-Border Crowns (`InstancedMesh` mounted on heroPivot so they sway cleanly)
  const microvilliGeo = new THREE.CapsuleGeometry(0.0014, 0.0046, 3, 6);
  const microvilliMat = new THREE.MeshStandardMaterial({
    color: MICROVILLI_RIM_COLOR.clone(),
    emissive: MICROVILLI_RIM_EMISSIVE.clone(),
    emissiveIntensity: 1.05,
    roughness: 0.25,
    metalness: 0.05,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  microvilliMat.userData = { lodBaseOpacity: 0.72, lodSolidDepthWrite: false };

  const microvilliMesh = new THREE.InstancedMesh(
    microvilliGeo,
    microvilliMat,
    preset.microvilliCount,
  );
  microvilliMesh.name = 'EpithelialBrushBorderMicrovilli';
  microvilliMesh.userData = {
    anatomyId: 'intestinal_villi',
    systemId: 'digestive',
    isDynamic: true,
  };
  microvilliMesh.frustumCulled = false;
  microvilliMesh.renderOrder = 7;

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const upVec = new THREE.Vector3(0, 1, 0);
  const normalDir = new THREE.Vector3();
  for (let i = 0; i < preset.microvilliCount; i += 1) {
    // Distribute golden-spiral microvilli tufts along upper dome & sides of the hero villus
    const frac = (i + 0.5) / preset.microvilliCount;
    const v = 0.26 + frac * 0.72; // height fraction [0.26..0.98]
    const angle = i * goldenAngle;

    let surfaceR: number;
    let y: number;
    if (v < 0.78) {
      const u = (v - 0.14) / 0.64;
      surfaceR = heroRadius * lerp(0.98, 0.84, u);
      y = v * heroHeight;
      normalDir.set(Math.cos(angle), 0.18, Math.sin(angle)).normalize();
    } else {
      const u = (v - 0.78) / 0.22;
      const theta = u * (Math.PI * 0.5);
      surfaceR = heroRadius * 0.84 * Math.cos(theta);
      y = heroHeight * 0.78 + heroHeight * 0.22 * Math.sin(theta);
      normalDir
        .set(
          Math.cos(angle) * Math.cos(theta),
          Math.sin(theta) + 0.25,
          Math.sin(angle) * Math.cos(theta),
        )
        .normalize();
    }

    _dummy.position.set(
      Math.cos(angle) * (surfaceR + 0.0014),
      y + normalDir.y * 0.0014,
      Math.sin(angle) * (surfaceR + 0.0014),
    );
    _dummy.quaternion.setFromUnitVectors(upVec, normalDir);
    const tuftScale = 0.82 + (((i * 29) % 100) / 100) * 0.36;
    _dummy.scale.set(tuftScale, tuftScale, tuftScale);
    _dummy.updateMatrix();
    microvilliMesh.setMatrixAt(i, _dummy.matrix);
  }
  microvilliMesh.instanceMatrix.needsUpdate = true;
  microvilliMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, heroHeight * 0.55, 0),
    heroHeight * 0.75,
  );
  heroPivot.add(microvilliMesh);

  // =========================================================================
  // 3. INTERNAL CAPILLARY LOOP NETWORK (`userData.anatomyId = 'villus_capillary'`)
  // =========================================================================
  const capillaryGroup = new THREE.Group();
  capillaryGroup.name = 'HeroVillusCapillaryNetwork';
  capillaryGroup.userData = { isDynamic: true };
  heroPivot.add(capillaryGroup);

  const capillaryCurve = createHeroCapillaryCurve(heroRadius, heroHeight);
  const capillaryRadius = 0.0044;
  const capillaryTubeGeo = new THREE.TubeGeometry(
    capillaryCurve,
    preset.capillaryTubularSegs,
    capillaryRadius,
    preset.capillaryRadialSegs,
    false,
  );
  applyCapillaryGradientColors(
    capillaryTubeGeo,
    preset.capillaryTubularSegs,
    preset.capillaryRadialSegs,
  );

  const capillaryMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    vertexColors: true,
    emissive: CAPILLARY_EMISSIVE_BASE.clone(),
    emissiveIntensity: 0.78,
    roughness: 0.18,
    metalness: 0.08,
    clearcoat: 0.92,
    clearcoatRoughness: 0.12,
    transparent: true,
    opacity: 0.96,
    depthWrite: true,
  });
  capillaryMat.userData = { lodBaseOpacity: 0.96, lodSolidDepthWrite: true };

  const capillaryArchMesh = new THREE.Mesh(capillaryTubeGeo, capillaryMat);
  capillaryArchMesh.name = 'VillusCapillaryPrimaryArch';
  capillaryGroup.add(capillaryArchMesh);

  // Two delicate cross-anastomosing capillary rungs bridging arterial -> venous limbs around the lacteal
  const capillaryRungMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    vertexColors: true,
    emissive: CAPILLARY_MID_VIOLET.clone(),
    emissiveIntensity: 0.66,
    roughness: 0.22,
    metalness: 0.06,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.9,
    depthWrite: true,
  });
  capillaryRungMat.userData = { lodBaseOpacity: 0.9, lodSolidDepthWrite: true };

  const rungHeights = [0.34, 0.62];
  for (let r = 0; r < rungHeights.length; r += 1) {
    const hFrac = rungHeights[r];
    const zBow = (r === 0 ? 1 : -1) * heroRadius * 0.56;
    const rungCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-heroRadius * 0.5, heroHeight * hFrac, zBow * 0.35),
      new THREE.Vector3(-heroRadius * 0.18, heroHeight * (hFrac + 0.03), zBow),
      new THREE.Vector3(heroRadius * 0.18, heroHeight * (hFrac + 0.025), zBow),
      new THREE.Vector3(heroRadius * 0.5, heroHeight * hFrac, zBow * 0.35),
    ]);
    const rungSegs = Math.max(12, Math.floor(preset.capillaryTubularSegs * 0.35));
    const rungRadSegs = Math.max(6, preset.capillaryRadialSegs - 2);
    const rungGeo = new THREE.TubeGeometry(
      rungCurve,
      rungSegs,
      capillaryRadius * 0.66,
      rungRadSegs,
      false,
    );
    applyCapillaryGradientColors(rungGeo, rungSegs, rungRadSegs);
    const rungMesh = new THREE.Mesh(rungGeo, capillaryRungMat);
    rungMesh.name = `VillusCapillaryAnastomosisRung_${r}`;
    capillaryGroup.add(rungMesh);
  }

  // Glowing endothelial accent rings spaced along the primary capillary loop
  const capRingGeo = new THREE.TorusGeometry(
    capillaryRadius * 1.14,
    0.00085,
    6,
    18,
  );
  const capillaryRingMat = new THREE.MeshStandardMaterial({
    color: CAPILLARY_RING_COLOR.clone(),
    emissive: CAPILLARY_RING_EMISSIVE.clone(),
    emissiveIntensity: 1.05,
    roughness: 0.2,
    metalness: 0.1,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  capillaryRingMat.userData = { lodBaseOpacity: 0.78, lodSolidDepthWrite: false };

  const zAxis = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < preset.capillaryRingCount; i += 1) {
    const t = (i + 0.5) / preset.capillaryRingCount;
    capillaryCurve.getPointAt(t, _vecA);
    capillaryCurve.getTangentAt(t, _vecB).normalize();
    const ringMesh = new THREE.Mesh(capRingGeo, capillaryRingMat);
    ringMesh.position.copy(_vecA);
    ringMesh.quaternion.setFromUnitVectors(zAxis, _vecB);
    capillaryGroup.add(ringMesh);
  }

  stampDigestiveMicroAnatomyId(capillaryGroup, 'villus_capillary', 4);

  // =========================================================================
  // 4. CENTRAL LACTEAL LYMPHATIC VESSEL (`userData.anatomyId = 'lacteal'`)
  // =========================================================================
  const lactealGroup = new THREE.Group();
  lactealGroup.name = 'HeroVillusCentralLactealGroup';
  lactealGroup.userData = { isDynamic: true };
  heroPivot.add(lactealGroup);

  const lactealBottomY = -0.015;
  const lactealTopY = heroHeight * 0.79;

  const lactealOuterGeo = createLactealGeometry(
    0.0082,
    0.0068,
    lactealBottomY,
    lactealTopY,
    preset.lactealLatheSegs,
  );
  const lactealOuterMat = new THREE.MeshPhysicalMaterial({
    color: LACTEAL_BASE_COLOR.clone(),
    emissive: LACTEAL_EMISSIVE_BASE.clone(),
    emissiveIntensity: 0.88,
    roughness: 0.16,
    metalness: 0.05,
    clearcoat: 0.94,
    clearcoatRoughness: 0.12,
    sheen: 0.85,
    sheenColor: LACTEAL_LIGHT_JADE.clone(),
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  lactealOuterMat.userData = { lodBaseOpacity: 0.72, lodSolidDepthWrite: false };

  const lactealOuterMesh = new THREE.Mesh(lactealOuterGeo, lactealOuterMat);
  lactealOuterMesh.name = 'CentralLactealVesselMembrane';
  lactealGroup.add(lactealOuterMesh);

  // Inner luminous emerald-mint chyle core standing along the vertical lacteal axis
  const lactealCoreGeo = createLactealGeometry(
    0.0044,
    0.0038,
    lactealBottomY + 0.004,
    lactealTopY - 0.005,
    Math.max(10, preset.lactealLatheSegs - 4),
  );
  const lactealCoreMat = new THREE.MeshStandardMaterial({
    color: LACTEAL_CHYLE_CORE.clone(),
    emissive: LACTEAL_LIGHT_JADE.clone(),
    emissiveIntensity: 1.35,
    roughness: 0.18,
    metalness: 0.04,
    transparent: true,
    opacity: 0.88,
    depthWrite: true,
  });
  lactealCoreMat.userData = { lodBaseOpacity: 0.88, lodSolidDepthWrite: true };

  const lactealCoreMesh = new THREE.Mesh(lactealCoreGeo, lactealCoreMat);
  lactealCoreMesh.name = 'CentralLactealChyleCore';
  lactealGroup.add(lactealCoreMesh);

  // Lymphatic endothelial valve rings along the vertical lacteal shaft
  const lactealRingGeo = new THREE.TorusGeometry(0.0082, 0.0011, 6, 20);
  lactealRingGeo.rotateX(Math.PI / 2);
  const lactealRingMat = new THREE.MeshStandardMaterial({
    color: LACTEAL_LIGHT_JADE.clone(),
    emissive: LACTEAL_BASE_COLOR.clone(),
    emissiveIntensity: 1.25,
    roughness: 0.2,
    metalness: 0.08,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
  });
  lactealRingMat.userData = { lodBaseOpacity: 0.84, lodSolidDepthWrite: false };

  for (let r = 0; r < 5; r += 1) {
    const frac = 0.14 + r * 0.16;
    const lRing = new THREE.Mesh(lactealRingGeo, lactealRingMat);
    lRing.position.set(0, lerp(lactealBottomY, lactealTopY, frac), 0);
    const scaleR = lerp(1.06, 0.88, frac);
    lRing.scale.set(scaleR, 1, scaleR);
    lactealGroup.add(lRing);
  }

  stampDigestiveMicroAnatomyId(lactealGroup, 'lacteal', 3);

  // =========================================================================
  // 5. LIVE NUTRIENT ABSORPTION (`InstancedMesh` — Glucose/Amino & Lipid Micelles)
  // =========================================================================
  const nutrientSphereGeo = new THREE.SphereGeometry(
    0.0036,
    preset.particleSphereSegs,
    preset.particleSphereSegs,
  );

  // 5A. Glucose (warm gold) & Amino Acid (bright cyan) droplets -> Capillary Loop
  const glucoseMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: GLUCOSE_GOLD_COLOR.clone(),
    emissiveIntensity: 1.55,
    roughness: 0.14,
    metalness: 0.06,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
  });
  glucoseMat.userData = { lodBaseOpacity: 0.94, lodSolidDepthWrite: false };

  const glucoseInstancedMesh = new THREE.InstancedMesh(
    nutrientSphereGeo,
    glucoseMat,
    preset.glucoseCount,
  );
  glucoseInstancedMesh.name = 'GlucoseAndAminoAcidAbsorptionMesh';
  glucoseInstancedMesh.userData = {
    anatomyId: 'villus_capillary',
    systemId: 'digestive',
    isDynamic: true,
  };
  glucoseInstancedMesh.frustumCulled = false;
  glucoseInstancedMesh.renderOrder = 8;

  const glucoseData: GlucoseParticleData[] = [];
  for (let i = 0; i < preset.glucoseCount; i += 1) {
    // 72% target the central hero villus & stream directly into its glowing capillary arch;
    // 28% cross companion villi brush borders for rich cluster-wide nutrient absorption.
    const isHeroParticle = i % 10 < 7;
    const villusIdx = isHeroParticle
      ? 0
      : 1 + (i % Math.max(1, villiPivots.length - 1));
    const targetSpec = villusSpecs[villusIdx];

    const angle = (i * 2.39996) % (Math.PI * 2);
    const lumenSpread = isHeroParticle
      ? 0.018 + (((i * 31) % 100) / 100) * 0.056
      : 0.012 + (((i * 23) % 100) / 100) * 0.032;
    const lumenX = targetSpec.x + Math.cos(angle) * lumenSpread;
    const lumenZ = targetSpec.z + Math.sin(angle) * lumenSpread;
    const lumenY =
      mucosalHeightAt(targetSpec.x, targetSpec.z) +
      targetSpec.height +
      0.032 +
      (((i * 47) % 100) / 100) * 0.052;

    const isAmino = i % 3 === 0;
    const capEntryT = 0.16 + (((i * 37 + 13) % 100) / 100) * 0.56;
    const borderAngle = (i * 1.618) % (Math.PI * 2);
    const borderHeightFrac = 0.46 + (((i * 41) % 100) / 100) * 0.44;

    glucoseData.push({
      villusIdx,
      phase: (i / preset.glucoseCount) % 1,
      speed: 0.24 + (((i * 29) % 100) / 100) * 0.16,
      lumenX,
      lumenY,
      lumenZ,
      capEntryT,
      borderAngle,
      borderHeightFrac,
      swirlPhase: i * 0.92,
      baseScale: 0.78 + (((i * 19) % 100) / 100) * 0.48,
      isAmino,
    });

    // Per-instance warm gold (glucose) vs bright cyan (amino acid) tint
    if (isAmino) {
      SCRATCH_COLOR.copy(AMINO_CYAN_COLOR).lerp(
        AMINO_SKY_COLOR,
        (i % 5) * 0.15,
      );
    } else {
      SCRATCH_COLOR.copy(GLUCOSE_GOLD_COLOR).lerp(
        GLUCOSE_BRIGHT_GOLD,
        (i % 5) * 0.18,
      );
    }
    glucoseInstancedMesh.setColorAt(i, SCRATCH_COLOR);

    _dummy.position.set(lumenX, lumenY, lumenZ);
    _dummy.scale.setScalar(0.8);
    _dummy.updateMatrix();
    glucoseInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  glucoseInstancedMesh.instanceMatrix.needsUpdate = true;
  if (glucoseInstancedMesh.instanceColor) {
    glucoseInstancedMesh.instanceColor.needsUpdate = true;
  }
  glucoseInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0.02, 0),
    0.26,
  );
  microRoot.add(glucoseInstancedMesh);

  // 5B. Fat / Lipid Micelles & Chylomicrons (glowing emerald-yellow droplets) -> Central Lacteal
  const lipidMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: LIPID_EMERALD_COLOR.clone(),
    emissiveIntensity: 1.65,
    roughness: 0.14,
    metalness: 0.04,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
  });
  lipidMat.userData = { lodBaseOpacity: 0.94, lodSolidDepthWrite: false };

  const lipidInstancedMesh = new THREE.InstancedMesh(
    nutrientSphereGeo,
    lipidMat,
    preset.lipidCount,
  );
  lipidInstancedMesh.name = 'LipidMicelleLactealAbsorptionMesh';
  lipidInstancedMesh.userData = {
    anatomyId: 'lacteal',
    systemId: 'digestive',
    isDynamic: true,
  };
  lipidInstancedMesh.frustumCulled = false;
  lipidInstancedMesh.renderOrder = 8;

  const lipidData: LipidParticleData[] = [];
  for (let i = 0; i < preset.lipidCount; i += 1) {
    const angle = (i * 2.13) % (Math.PI * 2);
    const rad = 0.01 + (((i * 43) % 100) / 100) * 0.044;
    const lumenX = Math.cos(angle) * rad;
    const lumenZ = 0.006 + Math.sin(angle) * rad;
    const lumenY =
      mucosalHeightAt(0, 0.006) +
      heroHeight +
      0.036 +
      (((i * 53) % 100) / 100) * 0.056;

    const lactealEntryY = lerp(
      lactealTopY * 0.52,
      lactealTopY * 0.94,
      ((i * 31) % 100) / 100,
    );

    // Distribute activation thresholds so ~38% drift calmly at fasting bileFlow (20),
    // and all 100% visibly flood the lacteal when bileFlow > 35 (after Meal trigger!)
    const activationThreshold = ((i * 37) % 100) / 100;

    lipidData.push({
      phase: (i / preset.lipidCount) % 1,
      speed: 0.21 + (((i * 29) % 100) / 100) * 0.15,
      lumenX,
      lumenY,
      lumenZ,
      lactealEntryY,
      entryAngle: angle,
      swirlPhase: i * 1.15,
      baseScale: 0.92 + (((i * 23) % 100) / 100) * 0.52,
      activationThreshold,
    });

    // Emerald-jade -> lime-yellow -> bile-gold micelle shimmer
    const mix = (i % 7) / 6;
    if (mix < 0.55) {
      SCRATCH_COLOR.copy(LIPID_EMERALD_COLOR).lerp(
        LIPID_LIME_YELLOW,
        mix / 0.55,
      );
    } else {
      SCRATCH_COLOR.copy(LIPID_LIME_YELLOW).lerp(
        LIPID_BILE_GOLD,
        (mix - 0.55) / 0.45,
      );
    }
    lipidInstancedMesh.setColorAt(i, SCRATCH_COLOR);

    _dummy.position.set(lumenX, lumenY, lumenZ);
    _dummy.scale.setScalar(0.8);
    _dummy.updateMatrix();
    lipidInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  lipidInstancedMesh.instanceMatrix.needsUpdate = true;
  if (lipidInstancedMesh.instanceColor) {
    lipidInstancedMesh.instanceColor.needsUpdate = true;
  }
  lipidInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0.02, 0),
    0.26,
  );
  microRoot.add(lipidInstancedMesh);

  const refs: DigestiveMicroRefs = {
    elapsed: 0,
    visualActivity: 0.55,
    visualGlucoseNorm: 0.22,
    visualBileSurge: 0,
    visualStress: 0,
    microRoot,
    villiPivots,
    heroPivot,
    heroHeight,
    heroRadius,
    heroOuterMat,
    heroRimMat,
    companionOuterMat,
    mucosalBaseMat,
    microvilliMesh,
    microvilliMat,
    capillaryGroup,
    capillaryCurve,
    capillaryMat,
    capillaryRungMat,
    capillaryRingMat,
    lactealGroup,
    lactealOuterMat,
    lactealCoreMat,
    lactealRingMat,
    lactealTopY,
    lactealBottomY,
    glucoseInstancedMesh,
    glucoseMat,
    glucoseData,
    lipidInstancedMesh,
    lipidMat,
    lipidData,
  };
  rootGroup.userData.digestiveMicroRefs = refs;

  // Populate initial frame cleanly
  updateDigestiveMicro(rootGroup, 0, 0, null);

  return rootGroup;
}

/**
 * Per-frame update for Phase 36 Digestive Micro (zero per-frame allocations):
 * 1. Gentle organic villus swaying synced to `physiologyEngine.peristalsisPhase`,
 *    slowing under high `stressLevel` and halting cleanly on `arrest`.
 * 2. Live Glucose & Amino Acid droplet transport from lumen -> brush border -> capillary arch,
 *    dynamically boosted by `digestiveActivity` and `bloodGlucose`.
 * 3. Live Fat / Lipid micelle absorption specifically into the central `lacteal`,
 *    visibly surging whenever `bileFlow > 35` (e.g., after triggering Meal).
 * 4. Crisp cyan/emerald selection highlight matching `selectedAnatomyId`.
 */
export function updateDigestiveMicro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null = null,
): void {
  const refs = group.userData.digestiveMicroRefs as
    | DigestiveMicroRefs
    | undefined;
  if (!refs) return;

  const phys = physiologyEngine.getSnapshot();
  const isArrest = phys.ecgRhythm === 'arrest' || phys.status === 'arrest';
  const effectivePulse = isArrest ? 0 : pulse;

  const targetActivity = isArrest ? 0 : clamp01(phys.digestiveActivity / 100);
  const targetGlucoseNorm = clamp01((phys.bloodGlucose - 80) / 145);
  const targetBileSurge =
    phys.bileFlow > 35 ? clamp01((phys.bileFlow - 35) / 50) : 0;
  const targetStress = clamp01((phys.stressLevel - 20) / 70);

  if (dt > 0) {
    refs.visualActivity = THREE.MathUtils.damp(
      refs.visualActivity,
      targetActivity,
      5.5,
      dt,
    );
    refs.visualGlucoseNorm = THREE.MathUtils.damp(
      refs.visualGlucoseNorm,
      targetGlucoseNorm,
      5.0,
      dt,
    );
    refs.visualBileSurge = THREE.MathUtils.damp(
      refs.visualBileSurge,
      targetBileSurge,
      6.0,
      dt,
    );
    refs.visualStress = THREE.MathUtils.damp(
      refs.visualStress,
      targetStress,
      5.0,
      dt,
    );
  } else {
    refs.visualActivity = targetActivity;
    refs.visualGlucoseNorm = targetGlucoseNorm;
    refs.visualBileSurge = targetBileSurge;
    refs.visualStress = targetStress;
  }

  const activity = refs.visualActivity;
  const glucoseNorm = refs.visualGlucoseNorm;
  const bileSurge = refs.visualBileSurge;
  const stressNorm = refs.visualStress;

  // Sympathetic stress slows gut motility; cardiac arrest halts it
  const motilityFactor = isArrest
    ? 0
    : Math.max(0.18, (0.42 + activity * 0.78) * (1 - stressNorm * 0.62));

  refs.elapsed += dt * motilityFactor;

  // Selection states
  const isVilliSelected =
    selectedAnatomyId === 'intestinal_villi' ||
    selectedAnatomyId === 'small_intestine' ||
    selectedAnatomyId === 'stomach' ||
    selectedAnatomyId === 'esophagus' ||
    selectedAnatomyId === 'large_intestine' ||
    selectedAnatomyId === 'digestive';
  const isCapillarySelected =
    selectedAnatomyId === 'villus_capillary' ||
    selectedAnatomyId === 'pancreas';
  const isLactealSelected =
    selectedAnatomyId === 'lacteal' ||
    selectedAnatomyId === 'gallbladder' ||
    selectedAnatomyId === 'liver';

  // Subtle floating micro-stage breathing
  refs.microRoot.position.y = Math.sin(refs.elapsed * 0.85) * 0.0022;
  refs.microRoot.rotation.y = -0.18 + Math.sin(refs.elapsed * 0.28) * 0.065;

  // =========================================================================
  // 1. ORGANIC VILLUS SWAYING SYNCED TO `physiologyEngine.peristalsisPhase`
  // =========================================================================
  const peristalsisRad = phys.peristalsisPhase * Math.PI * 2;
  const swayEnvelope = isArrest
    ? 0
    : (0.45 + activity * 0.68) * (1 - stressNorm * 0.58);

  for (let i = 0; i < refs.villiPivots.length; i += 1) {
    const vRef = refs.villiPivots[i];
    const waveA = Math.sin(peristalsisRad + vRef.phaseOffset);
    const waveB = Math.cos(peristalsisRad * 0.5 + vRef.phaseOffset * 1.35);

    vRef.pivot.rotation.x = vRef.baseTiltX + waveB * vRef.swayAmp * swayEnvelope;
    vRef.pivot.rotation.z = vRef.baseTiltZ + waveA * vRef.swayAmp * 1.15 * swayEnvelope;

    // Gentle longitudinal villus pumping (shortening/lengthening aids lacteal drainage!)
    const pumpY =
      1 +
      Math.sin(peristalsisRad + vRef.phaseOffset * 0.7) *
        0.022 *
        swayEnvelope *
        (1 + bileSurge * 0.55);
    vRef.pivot.scale.set(1 / Math.sqrt(pumpY), pumpY, 1 / Math.sqrt(pumpY));
  }

  // Capture central hero villus transform once for locking nutrient trajectories onto its swaying vessels
  const heroRef = refs.villiPivots[0];
  _swayEuler.set(
    heroRef.pivot.rotation.x,
    heroRef.pivot.rotation.y,
    heroRef.pivot.rotation.z,
  );
  _swayQuat.setFromEuler(_swayEuler);
  const heroScaleY = heroRef.pivot.scale.y;
  const heroScaleXZ = heroRef.pivot.scale.x;

  // =========================================================================
  // 2. EPITHELIAL BRUSH BORDER, CAPILLARY & LACTEAL SELECTION HIGHLIGHTS
  // =========================================================================
  // 2A. Intestinal Villi & Brush Border
  SCRATCH_COLOR.copy(VILLUS_CORAL_COLOR).lerp(
    STRESS_MUTED_AMBER,
    stressNorm * 0.35,
  );
  _targetEmissive.copy(VILLUS_EMISSIVE_COLOR);
  if (isVilliSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_WHITE, 0.22);
    _targetEmissive.lerp(SELECTION_GLOW_CYAN, 0.65);
  }
  refs.heroOuterMat.color.copy(SCRATCH_COLOR);
  refs.heroOuterMat.emissive.copy(_targetEmissive);
  refs.heroOuterMat.emissiveIntensity =
    (isVilliSelected ? 0.85 : 0.36) + activity * 0.16 + effectivePulse * 0.08;
  refs.heroOuterMat.userData.lodBaseOpacity = isVilliSelected ? 0.42 : 0.34;

  refs.heroRimMat.emissive
    .copy(MICROVILLI_RIM_EMISSIVE)
    .lerp(SELECTION_GLOW_CYAN, isVilliSelected ? 0.72 : 0);
  refs.heroRimMat.emissiveIntensity =
    (isVilliSelected ? 1.45 : 0.78) +
    activity * 0.28 +
    0.16 * Math.sin(refs.elapsed * 3.4);

  refs.companionOuterMat.color
    .copy(COMPANION_VILLUS_COLOR)
    .lerp(STRESS_MUTED_AMBER, stressNorm * 0.35);
  if (isVilliSelected) {
    refs.companionOuterMat.color.lerp(SELECTION_TINT_WHITE, 0.18);
  }
  refs.companionOuterMat.emissive
    .copy(COMPANION_EMISSIVE_COLOR)
    .lerp(SELECTION_GLOW_CYAN, isVilliSelected ? 0.58 : 0);
  refs.companionOuterMat.emissiveIntensity =
    (isVilliSelected ? 0.82 : 0.34) + activity * 0.14;

  refs.microvilliMat.color
    .copy(MICROVILLI_RIM_COLOR)
    .lerp(SELECTION_GLOW_CYAN, isVilliSelected ? 0.45 : 0);
  refs.microvilliMat.emissive
    .copy(MICROVILLI_RIM_EMISSIVE)
    .lerp(SELECTION_GLOW_CYAN, isVilliSelected ? 0.75 : 0);
  refs.microvilliMat.emissiveIntensity =
    (isVilliSelected ? 1.75 : 1.05) +
    0.25 * Math.sin(refs.elapsed * 4.2) +
    glucoseNorm * 0.35;

  refs.mucosalBaseMat.emissive
    .copy(MUCOSAL_BASE_EMISSIVE)
    .lerp(SELECTION_GLOW_CYAN, isVilliSelected ? 0.35 : 0);
  refs.mucosalBaseMat.emissiveIntensity = isVilliSelected ? 0.65 : 0.42;

  // 2B. Internal Capillary Loop Network
  _targetEmissive
    .copy(CAPILLARY_EMISSIVE_BASE)
    .lerp(GLUCOSE_GOLD_COLOR, glucoseNorm * 0.28);
  if (isCapillarySelected) {
    _targetEmissive.lerp(SELECTION_GLOW_CYAN, 0.72);
  }
  refs.capillaryMat.emissive.copy(_targetEmissive);
  refs.capillaryMat.emissiveIntensity =
    (isCapillarySelected ? 1.55 : 0.78) +
    effectivePulse * 0.38 +
    glucoseNorm * 0.42;

  refs.capillaryRungMat.emissive
    .copy(CAPILLARY_MID_VIOLET)
    .lerp(SELECTION_GLOW_CYAN, isCapillarySelected ? 0.72 : 0);
  refs.capillaryRungMat.emissiveIntensity =
    (isCapillarySelected ? 1.45 : 0.66) + effectivePulse * 0.32;

  refs.capillaryRingMat.emissive
    .copy(CAPILLARY_RING_EMISSIVE)
    .lerp(SELECTION_GLOW_CYAN, isCapillarySelected ? 0.82 : 0);
  refs.capillaryRingMat.emissiveIntensity =
    (isCapillarySelected ? 1.85 : 1.05) +
    effectivePulse * 0.48 +
    glucoseNorm * 0.45;

  // Subtle cardiac-pulse vasomotion on the capillary loop
  const capPulseScale = 1 + effectivePulse * 0.032 + glucoseNorm * 0.025;
  refs.capillaryGroup.scale.set(capPulseScale, 1, capPulseScale);

  // 2C. Central Lacteal
  _targetEmissive
    .copy(LACTEAL_EMISSIVE_BASE)
    .lerp(LIPID_LIME_YELLOW, bileSurge * 0.48);
  if (isLactealSelected) {
    _targetEmissive.lerp(SELECTION_GLOW_EMERALD, 0.78);
  }
  refs.lactealOuterMat.color
    .copy(LACTEAL_BASE_COLOR)
    .lerp(LACTEAL_LIGHT_JADE, bileSurge * 0.45 + (isLactealSelected ? 0.35 : 0));
  refs.lactealOuterMat.emissive.copy(_targetEmissive);
  refs.lactealOuterMat.emissiveIntensity =
    (isLactealSelected ? 1.65 : 0.88) +
    bileSurge * 0.72 +
    0.15 * Math.sin(peristalsisRad);
  refs.lactealOuterMat.userData.lodBaseOpacity =
    (isLactealSelected ? 0.86 : 0.72) + bileSurge * 0.1;

  refs.lactealCoreMat.emissive
    .copy(LACTEAL_LIGHT_JADE)
    .lerp(LIPID_BILE_GOLD, bileSurge * 0.42)
    .lerp(SELECTION_GLOW_CYAN, isLactealSelected ? 0.38 : 0);
  refs.lactealCoreMat.emissiveIntensity =
    (isLactealSelected ? 2.15 : 1.35) + bileSurge * 0.95;

  refs.lactealRingMat.emissive
    .copy(LACTEAL_BASE_COLOR)
    .lerp(SELECTION_GLOW_EMERALD, isLactealSelected ? 0.85 : bileSurge * 0.55);
  refs.lactealRingMat.emissiveIntensity =
    (isLactealSelected ? 1.95 : 1.25) + bileSurge * 0.75;

  // Lacteal gently distends with chyle when bileFlow > 35
  const lactealSwell =
    1 + bileSurge * 0.16 + 0.025 * Math.sin(peristalsisRad + 0.8);
  refs.lactealGroup.scale.set(lactealSwell, 1, lactealSwell);

  // =========================================================================
  // 3. LIVE GLUCOSE & AMINO ACID TRANSPORT -> CAPILLARY LOOP (`InstancedMesh`)
  // =========================================================================
  // Speed and visible density scale dynamically with `digestiveActivity` and `bloodGlucose`
  const glucoseSpeedMult = isArrest
    ? 0
    : (0.42 + activity * 0.85 + glucoseNorm * 1.15) * (1 - stressNorm * 0.45);
  const glucoseDensityCutoff = clamp01(0.45 + activity * 0.3 + glucoseNorm * 0.42);

  refs.glucoseMat.emissive
    .copy(GLUCOSE_GOLD_COLOR)
    .lerp(SELECTION_GLOW_CYAN, isCapillarySelected ? 0.45 : 0);
  refs.glucoseMat.emissiveIntensity =
    (1.35 + glucoseNorm * 1.15 + activity * 0.45) *
    (isCapillarySelected ? 1.28 : 1.0);
  refs.glucoseMat.userData.lodBaseOpacity = clamp01(
    0.76 + activity * 0.15 + glucoseNorm * 0.14,
  );

  for (let i = 0; i < refs.glucoseData.length; i += 1) {
    const p = refs.glucoseData[i];
    if (dt > 0 && !isArrest) {
      p.phase = (p.phase + p.speed * glucoseSpeedMult * dt) % 1;
    }

    const activeRatio = (i + 0.5) / refs.glucoseData.length;
    const isVisibleAtCurrentDensity = activeRatio <= glucoseDensityCutoff;

    if (!isVisibleAtCurrentDensity) {
      _dummy.position.set(p.lumenX, p.lumenY, p.lumenZ);
      _dummy.scale.setScalar(0.0001);
      _dummy.updateMatrix();
      refs.glucoseInstancedMesh.setMatrixAt(i, _dummy.matrix);
      continue;
    }

    const ph = p.phase;
    if (p.villusIdx === 0) {
      // Hero villus particle:
      // Stage 1 (0.00..0.34): Drift downward in lumen toward brush border
      // Stage 2 (0.34..0.60): Cross translucent epithelial brush border into the capillary loop
      // Stage 3 (0.60..1.00): Stream smoothly along the glowing crimson-blue capillary arch to portal outflow
      refs.capillaryCurve.getPointAt(p.capEntryT, _vecB);
      // Border entry point just outside the brush border near capillary entry height
      const bY = lerp(
        refs.heroHeight * 0.38,
        refs.heroHeight * 0.92,
        p.borderHeightFrac,
      );
      const bR = refs.heroRadius * 1.02;
      _vecA.set(Math.cos(p.borderAngle) * bR, bY, Math.sin(p.borderAngle) * bR);
      // Transform local hero-villus border point into microRoot space
      _vecA.x *= heroScaleXZ;
      _vecA.y *= heroScaleY;
      _vecA.z *= heroScaleXZ;
      _vecA.applyQuaternion(_swayQuat).add(heroRef.basePos);

      // Transform local capillary entry point into microRoot space
      _vecB.x *= heroScaleXZ * capPulseScale;
      _vecB.y *= heroScaleY;
      _vecB.z *= heroScaleXZ * capPulseScale;
      _vecB.applyQuaternion(_swayQuat).add(heroRef.basePos);

      if (ph < 0.34) {
        const u = ph / 0.34;
        SCRATCH_VEC3.set(p.lumenX, p.lumenY, p.lumenZ).lerp(_vecA, smoothstep(0, 1, u));
        const swirl = (1 - u) * 0.0065;
        SCRATCH_VEC3.x += Math.cos(refs.elapsed * 2.2 + p.swirlPhase) * swirl;
        SCRATCH_VEC3.z += Math.sin(refs.elapsed * 1.9 + p.swirlPhase) * swirl;
      } else if (ph < 0.6) {
        const u = (ph - 0.34) / 0.26;
        SCRATCH_VEC3.copy(_vecA).lerp(_vecB, smoothstep(0, 1, u));
      } else {
        const u = (ph - 0.6) / 0.4;
        const streamT = lerp(p.capEntryT, 0.985, u);
        refs.capillaryCurve.getPointAt(streamT, _localPos);
        _localPos.x *= heroScaleXZ * capPulseScale;
        _localPos.y *= heroScaleY;
        _localPos.z *= heroScaleXZ * capPulseScale;
        SCRATCH_VEC3.copy(_localPos).applyQuaternion(_swayQuat).add(heroRef.basePos);
      }
    } else {
      // Companion villus particle: drift from lumen onto companion brush border and absorb inward
      const compRef = refs.villiPivots[p.villusIdx];
      _vecC.set(
        Math.cos(p.borderAngle) * 0.028,
        0.075 + p.borderHeightFrac * 0.032,
        Math.sin(p.borderAngle) * 0.028,
      );
      _vecC.add(compRef.basePos);

      _vecB.set(0, 0.015, 0).add(compRef.basePos);

      if (ph < 0.45) {
        const u = ph / 0.45;
        SCRATCH_VEC3.set(p.lumenX, p.lumenY, p.lumenZ).lerp(_vecC, smoothstep(0, 1, u));
      } else {
        const u = (ph - 0.45) / 0.55;
        SCRATCH_VEC3.copy(_vecC).lerp(_vecB, smoothstep(0, 1, u));
      }
    }

    const envelope = Math.sin(ph * Math.PI);
    const scale =
      p.baseScale *
      (0.45 + 0.72 * envelope) *
      (0.84 + glucoseNorm * 0.42 + activity * 0.16) *
      (isCapillarySelected ? 1.18 : 1.0);

    _dummy.position.copy(SCRATCH_VEC3);
    _dummy.scale.setScalar(Math.max(0.01, scale));
    _dummy.updateMatrix();
    refs.glucoseInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.glucoseInstancedMesh.instanceMatrix.needsUpdate = true;

  // =========================================================================
  // 4. LIVE FAT / LIPID MICELLE ABSORPTION -> CENTRAL LACTEAL (`InstancedMesh`)
  // =========================================================================
  // Visibly surges whenever `physiologyEngine.bileFlow > 35` (e.g. Meal triggered!)
  const lipidSpeedMult = isArrest
    ? 0
    : (0.28 + activity * 0.45 + bileSurge * 1.45) * (1 - stressNorm * 0.42);
  // Sparse calm drift (~34%) when fasting; floods to 100% dense surge when bileFlow > 35
  const lipidDensityCutoff = clamp01(0.34 + bileSurge * 0.72);

  refs.lipidMat.emissive
    .copy(LIPID_EMERALD_COLOR)
    .lerp(LIPID_BILE_GOLD, bileSurge * 0.45)
    .lerp(SELECTION_GLOW_EMERALD, isLactealSelected ? 0.5 : 0);
  refs.lipidMat.emissiveIntensity =
    (1.25 + bileSurge * 1.45) * (isLactealSelected ? 1.28 : 1.0);
  refs.lipidMat.userData.lodBaseOpacity = clamp01(0.68 + bileSurge * 0.3);

  for (let i = 0; i < refs.lipidData.length; i += 1) {
    const p = refs.lipidData[i];
    if (dt > 0 && !isArrest) {
      p.phase = (p.phase + p.speed * lipidSpeedMult * dt) % 1;
    }

    if (p.activationThreshold > lipidDensityCutoff) {
      _dummy.position.set(p.lumenX, p.lumenY, p.lumenZ);
      _dummy.scale.setScalar(0.0001);
      _dummy.updateMatrix();
      refs.lipidInstancedMesh.setMatrixAt(i, _dummy.matrix);
      continue;
    }

    const ph = p.phase;
    // Brush border entry point near the apical dome of the hero villus
    const domeR = refs.heroRadius * 0.72;
    _vecA.set(
      Math.cos(p.entryAngle) * domeR,
      Math.min(refs.heroHeight * 0.94, p.lactealEntryY + 0.018),
      Math.sin(p.entryAngle) * domeR,
    );
    _vecA.x *= heroScaleXZ;
    _vecA.y *= heroScaleY;
    _vecA.z *= heroScaleXZ;
    _vecA.applyQuaternion(_swayQuat).add(heroRef.basePos);

    // Lacteal core entry point
    _vecB.set(
      Math.cos(p.entryAngle) * 0.0022,
      p.lactealEntryY,
      Math.sin(p.entryAngle) * 0.0022,
    );
    _vecB.x *= heroScaleXZ * lactealSwell;
    _vecB.y *= heroScaleY;
    _vecB.z *= heroScaleXZ * lactealSwell;
    _vecB.applyQuaternion(_swayQuat).add(heroRef.basePos);

    // Lacteal lymphatic outflow at submucosal base
    _vecC.set(
      Math.cos(p.entryAngle) * 0.0028,
      refs.lactealBottomY,
      Math.sin(p.entryAngle) * 0.0028,
    );
    _vecC.x *= heroScaleXZ * lactealSwell;
    _vecC.y *= heroScaleY;
    _vecC.z *= heroScaleXZ * lactealSwell;
    _vecC.applyQuaternion(_swayQuat).add(heroRef.basePos);

    if (ph < 0.3) {
      // Stage 1: Bile-emulsified lipid micelle floating above villus dome
      const u = ph / 0.3;
      SCRATCH_VEC3.set(p.lumenX, p.lumenY, p.lumenZ).lerp(_vecA, smoothstep(0, 1, u));
      const swirl = (1 - u) * 0.0075;
      SCRATCH_VEC3.x += Math.cos(refs.elapsed * 2.5 + p.swirlPhase) * swirl;
      SCRATCH_VEC3.z += Math.sin(refs.elapsed * 2.2 + p.swirlPhase) * swirl;
    } else if (ph < 0.54) {
      // Stage 2: Crossing enterocyte brush border & packaging into chylomicrons entering the lacteal
      const u = (ph - 0.3) / 0.24;
      SCRATCH_VEC3.copy(_vecA).lerp(_vecB, smoothstep(0, 1, u));
    } else {
      // Stage 3: Streaming downward through the luminous central lacteal toward lymphatic collecting trunk
      const u = (ph - 0.54) / 0.46;
      SCRATCH_VEC3.copy(_vecB).lerp(_vecC, u);
      const helix = 0.0018 * (1 + bileSurge * 0.6);
      SCRATCH_VEC3.x += Math.cos(u * Math.PI * 4 + p.swirlPhase) * helix;
      SCRATCH_VEC3.z += Math.sin(u * Math.PI * 4 + p.swirlPhase) * helix;
    }

    const envelope = Math.sin(ph * Math.PI);
    const scale =
      p.baseScale *
      (0.48 + 0.72 * envelope) *
      (0.76 + bileSurge * 0.56) *
      (isLactealSelected ? 1.2 : 1.0);

    _dummy.position.copy(SCRATCH_VEC3);
    _dummy.scale.setScalar(Math.max(0.01, scale));
    _dummy.updateMatrix();
    refs.lipidInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.lipidInstancedMesh.instanceMatrix.needsUpdate = true;
}
