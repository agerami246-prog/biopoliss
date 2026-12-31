import * as THREE from 'three';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';
import { SCRATCH_COLOR, SCRATCH_VEC3 } from '../memoryUtils';

interface UrinaryMicroQualityPreset {
  capillaryTubularSegs: number;
  capillaryRadialSegs: number;
  capsuleWidthSegs: number;
  capsuleHeightSegs: number;
  tubuleTubularSegs: number;
  tubuleRadialSegs: number;
  ductRadialSegs: number;
  ductRingCount: number;
  henleRingCount: number;
  rbcCount: number;
  filtrateCount: number;
  reabsorbCount: number;
  particleSphereSegs: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, UrinaryMicroQualityPreset> = {
  low: {
    capillaryTubularSegs: 64,
    capillaryRadialSegs: 7,
    capsuleWidthSegs: 18,
    capsuleHeightSegs: 14,
    tubuleTubularSegs: 78,
    tubuleRadialSegs: 8,
    ductRadialSegs: 14,
    ductRingCount: 6,
    henleRingCount: 8,
    rbcCount: 30,
    filtrateCount: 54,
    reabsorbCount: 24,
    particleSphereSegs: 7,
  },
  medium: {
    capillaryTubularSegs: 96,
    capillaryRadialSegs: 10,
    capsuleWidthSegs: 26,
    capsuleHeightSegs: 20,
    tubuleTubularSegs: 112,
    tubuleRadialSegs: 11,
    ductRadialSegs: 20,
    ductRingCount: 9,
    henleRingCount: 12,
    rbcCount: 46,
    filtrateCount: 84,
    reabsorbCount: 38,
    particleSphereSegs: 9,
  },
  high: {
    capillaryTubularSegs: 132,
    capillaryRadialSegs: 12,
    capsuleWidthSegs: 34,
    capsuleHeightSegs: 26,
    tubuleTubularSegs: 148,
    tubuleRadialSegs: 14,
    ductRadialSegs: 26,
    ductRingCount: 12,
    henleRingCount: 16,
    rbcCount: 64,
    filtrateCount: 116,
    reabsorbCount: 52,
    particleSphereSegs: 11,
  },
};

const CHEST_FOCUS_POS = new THREE.Vector3(0, 1.25, 0.02);
const CORPUSCLE_CENTER = new THREE.Vector3(-0.084, 0.044, 0.004);
const DUCT_X = 0.094;
const DUCT_TOP_Y = 0.088;
const DUCT_BOTTOM_Y = -0.104;
const DUCT_JUNCTION_Y = 0.046;

// Bioluminescent palette for Phase 38 Urinary Micro (3D Nephron)
const GLOMERULUS_CRIMSON = new THREE.Color('#ef4444');
const GLOMERULUS_EMISSIVE = new THREE.Color('#dc2626');
const ARTERIOLE_DEEP_RED = new THREE.Color('#b91c1c');
const CAPSULE_CYAN_GLASS = new THREE.Color('#38bdf8');
const CAPSULE_AMBER_SHEEN = new THREE.Color('#fbbf24');
const CAPSULE_EMISSIVE_BASE = new THREE.Color('#0284c7');
const CAPSULE_RIM_COLOR = new THREE.Color('#7dd3fc');

const TUBULE_GOLD_COLOR = new THREE.Color('#f59e0b');
const TUBULE_BRIGHT_AMBER = new THREE.Color('#fbbf24');
const TUBULE_EMISSIVE_BASE = new THREE.Color('#d97706');
const TUBULE_CORE_COLOR = new THREE.Color('#fde68a');

const DUCT_BASE_COLOR = new THREE.Color('#d97706');
const DUCT_GOLD_SHEEN = new THREE.Color('#fcd34d');
const DUCT_EMISSIVE_BASE = new THREE.Color('#b45309');
const DUCT_CORE_COLOR = new THREE.Color('#fef08a');

// Live filtration & ADH water-conservation colors
const RBC_CRIMSON_BRIGHT = new THREE.Color('#ef4444');
const RBC_CRIMSON_RICH = new THREE.Color('#dc2626');
const RBC_VISCOUS_DARK = new THREE.Color('#7f1d1d');
const RBC_VISCOUS_MAROON = new THREE.Color('#881337');
const GLOMERULUS_CONGESTED_DARK = new THREE.Color('#881337');
const CAPSULE_BACKPRESSURE_AMBER = new THREE.Color('#f59e0b');
const CAPSULE_BACKPRESSURE_ORANGE = new THREE.Color('#ea580c');
const FILTRATE_HYDRATED_CYAN = new THREE.Color('#38bdf8');
const FILTRATE_HYDRATED_GOLD = new THREE.Color('#fde047');
const FILTRATE_CONCENTRATED_AMBER = new THREE.Color('#b45309');
const FILTRATE_DARK_AMBER = new THREE.Color('#92400e');

const ADH_SHIMMER_CYAN = new THREE.Color('#22d3ee');
const ADH_SHIMMER_VIOLET = new THREE.Color('#a855f7');
const ADH_SHIMMER_INDIGO = new THREE.Color('#818cf8');

const SELECTION_GLOW_CYAN = new THREE.Color('#22d3ee');
const SELECTION_GLOW_EMERALD = new THREE.Color('#34d399');
const SELECTION_TINT_WHITE = new THREE.Color('#f0f9ff');

// Module-level scratch helpers (strictly zero per-frame allocations inside updateUrinaryMicro)
const _dummy = new THREE.Object3D();
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecC = new THREE.Vector3();
const _tangent = new THREE.Vector3();
const _emissiveScratch = new THREE.Color();
const _reabsorbColorScratch = new THREE.Color();
const _filtrateHeadColor = new THREE.Color();
const _filtrateTailColor = new THREE.Color();
const _rbcColorScratch = new THREE.Color();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _zAxis = new THREE.Vector3(0, 0, 1);

interface RbcParticleData {
  /** Normalized parameter t in [0, 1) along bloodFlowCurve (afferent -> glomerulus -> efferent) */
  phase: number;
  speed: number;
  radialOffset: number;
  radialAngle: number;
  baseScale: number;
}

interface FiltrateParticleData {
  /**
   * Normalized lifecycle in [0, 1):
   * - 0.00..0.14: plasma filtration across glomerular capillaries into Bowman's capsule funnel
   * - 0.14..0.78: streaming along proximal tubule -> U-shaped Loop of Henle -> distal tubule
   * - 0.78..1.00: draining downward along the vertical collecting duct toward renal pelvis
   */
  phase: number;
  speed: number;
  /** Starting point index along glomerular knot (t in 0.24..0.74 of bloodFlowCurve) */
  glomOriginT: number;
  radialAngle: number;
  radialJitter: number;
  baseScale: number;
  /** Per-instance cyan vs golden-urea tint mix [0..1] */
  ureaTintMix: number;
}

interface ReabsorbParticleData {
  /** 0 = Loop of Henle wall, 1 = Collecting Duct wall */
  sourceType: 0 | 1;
  /** Parameter along tubule (0.28..0.72 for Loop of Henle) or height fraction along collecting duct */
  sourceParam: number;
  phase: number;
  speed: number;
  outAngle: number;
  outDist: number;
  baseScale: number;
  shimmerMix: number;
}

interface UrinaryMicroRefs {
  elapsed: number;
  visualGfrNorm: number;
  visualHydrationNorm: number;
  visualAdhConservation: number;
  visualStoneNorm: number;
  visualViscosityNorm: number;
  microRoot: THREE.Group;
  glomerulusPivot: THREE.Group;
  bloodFlowCurve: THREE.CatmullRomCurve3;
  tubuleCurve: THREE.CatmullRomCurve3;
  ductCurve: THREE.CatmullRomCurve3;
  glomerulusMat: THREE.MeshPhysicalMaterial;
  arterioleCollarMat: THREE.MeshStandardMaterial;
  capsuleGlassMat: THREE.MeshPhysicalMaterial;
  capsuleRimMat: THREE.MeshStandardMaterial;
  tubuleOuterMat: THREE.MeshPhysicalMaterial;
  tubuleCoreMat: THREE.MeshStandardMaterial;
  henleRingMat: THREE.MeshStandardMaterial;
  ductOuterMat: THREE.MeshPhysicalMaterial;
  ductCoreMat: THREE.MeshStandardMaterial;
  ductRingMat: THREE.MeshStandardMaterial;
  rbcInstancedMesh: THREE.InstancedMesh;
  rbcMat: THREE.MeshStandardMaterial;
  rbcData: RbcParticleData[];
  filtrateInstancedMesh: THREE.InstancedMesh;
  filtrateMat: THREE.MeshStandardMaterial;
  filtrateData: FiltrateParticleData[];
  reabsorbInstancedMesh: THREE.InstancedMesh;
  reabsorbMat: THREE.MeshStandardMaterial;
  reabsorbData: ReabsorbParticleData[];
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
 * Stamps `anatomyId` and `systemId: 'urinary'` on a group and all descendants.
 */
function stampUrinaryMicroAnatomyId(
  object: THREE.Object3D,
  anatomyId: string,
  renderOrder: number,
): void {
  object.userData = {
    ...object.userData,
    anatomyId,
    systemId: 'urinary',
  };
  object.traverse((child) => {
    child.userData = {
      ...child.userData,
      anatomyId,
      systemId: 'urinary',
    };
    if (child instanceof THREE.Mesh) {
      child.renderOrder = renderOrder;
    }
  });
}

/**
 * Builds one continuous 3D vascular curve:
 * Afferent arteriole (upper-left entry) -> tightly coiled high-pressure Glomerular capillary knot
 * inside Bowman's capsule -> Efferent arteriole (lower-left exit).
 * RBCs travel exclusively along this curve and never cross into the renal tubule.
 */
function createGlomerularBloodFlowCurve(): THREE.CatmullRomCurve3 {
  const cx = CORPUSCLE_CENTER.x;
  const cy = CORPUSCLE_CENTER.y;
  const cz = CORPUSCLE_CENTER.z;
  const points: THREE.Vector3[] = [
    // Afferent arteriole entering from upper-left
    new THREE.Vector3(cx - 0.068, cy + 0.044, cz + 0.008),
    new THREE.Vector3(cx - 0.045, cy + 0.032, cz + 0.009),
    new THREE.Vector3(cx - 0.025, cy + 0.018, cz + 0.007),
  ];

  // Dense organic coiled glomerular capillary tuft (3D toroidal/spherical knot)
  const knotSteps = 22;
  for (let i = 0; i <= knotSteps; i += 1) {
    const u = i / knotSteps;
    const theta = u * Math.PI * 5.5 + 0.35;
    const phi = u * Math.PI * 2.2 - 0.4;
    const radiusEnvelope = 0.0145 + 0.0075 * Math.sin(u * Math.PI * 3.0);
    const kx = cx + Math.cos(theta) * radiusEnvelope * (0.88 + 0.16 * Math.cos(phi));
    const ky = cy + Math.sin(theta) * radiusEnvelope * 0.92;
    const kz = cz + Math.sin(phi * 1.65) * radiusEnvelope * 0.72;
    points.push(new THREE.Vector3(kx, ky, kz));
  }

  // Efferent arteriole exiting cleanly toward lower-left
  points.push(
    new THREE.Vector3(cx - 0.024, cy - 0.017, cz + 0.012),
    new THREE.Vector3(cx - 0.044, cy - 0.032, cz + 0.018),
    new THREE.Vector3(cx - 0.064, cy - 0.056, cz + 0.014),
  );

  return new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.48);
}

/**
 * Builds the continuous nephron tubular pathway:
 * Bowman's capsule urinary pole -> Proximal Convoluted Tubule -> Descending Limb ->
 * U-shaped Hairpin Loop of Henle -> Ascending Limb -> Distal Convoluted Tubule ->
 * Collecting Duct junction.
 */
function createRenalTubuleCurve(): THREE.CatmullRomCurve3 {
  const cy = CORPUSCLE_CENTER.y;
  const cz = CORPUSCLE_CENTER.z;
  return new THREE.CatmullRomCurve3(
    [
      // Urinary pole exiting right side of Bowman's capsule (t = 0)
      new THREE.Vector3(-0.052, cy - 0.002, cz),
      // Proximal Convoluted Tubule (serpentine cortical coils)
      new THREE.Vector3(-0.042, cy + 0.016, cz + 0.014),
      new THREE.Vector3(-0.031, cy + 0.025, cz - 0.008),
      new THREE.Vector3(-0.023, cy + 0.004, cz - 0.015),
      new THREE.Vector3(-0.033, cy - 0.015, cz + 0.01),
      new THREE.Vector3(-0.022, cy - 0.028, cz + 0.006),
      // Descending limb plunging cleanly into the deep renal medulla
      new THREE.Vector3(-0.02, -0.028, cz + 0.003),
      new THREE.Vector3(-0.02, -0.068, cz + 0.002),
      new THREE.Vector3(-0.017, -0.095, cz),
      // Distinct hairpin U-turn at bottom of Loop of Henle
      new THREE.Vector3(0.0, -0.105, cz - 0.001),
      new THREE.Vector3(0.017, -0.095, cz),
      // Ascending limb rising parallel to descending limb
      new THREE.Vector3(0.021, -0.066, cz - 0.002),
      new THREE.Vector3(0.021, -0.024, cz - 0.003),
      new THREE.Vector3(0.022, 0.018, cz + 0.004),
      // Distal Convoluted Tubule winding rightward into Collecting Duct
      new THREE.Vector3(0.033, cy + 0.014, cz + 0.014),
      new THREE.Vector3(0.048, cy - 0.006, cz - 0.011),
      new THREE.Vector3(0.062, cy + 0.016, cz - 0.008),
      new THREE.Vector3(0.076, cy + 0.004, cz + 0.008),
      // Connection into vertical Collecting Duct (t = 1)
      new THREE.Vector3(DUCT_X - 0.004, DUCT_JUNCTION_Y, cz * 0.5),
    ],
    false,
    'catmullrom',
    0.45,
  );
}

/**
 * Builds the vertical Collecting Duct centerline curve draining downward toward the renal pelvis.
 */
function createCollectingDuctCurve(): THREE.CatmullRomCurve3 {
  return new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(DUCT_X, DUCT_TOP_Y, 0.002),
      new THREE.Vector3(DUCT_X, DUCT_JUNCTION_Y, 0.002),
      new THREE.Vector3(DUCT_X + 0.002, 0.0, 0.001),
      new THREE.Vector3(DUCT_X, -0.052, 0.0),
      new THREE.Vector3(DUCT_X - 0.002, DUCT_BOTTOM_Y, 0.0),
    ],
    false,
    'catmullrom',
    0.4,
  );
}

/**
 * Creates a sculpted translucent Collecting Duct column with subtle flared cortical mouth
 * and gently tapered papillary drainage outlet toward the renal pelvis.
 */
function createCollectingDuctLatheGeometry(
  radialSegs: number,
  radiusScale = 1.0,
): THREE.LatheGeometry {
  const profile: THREE.Vector2[] = [];
  const steps = 16;
  const span = DUCT_TOP_Y - DUCT_BOTTOM_Y;

  for (let i = 0; i <= steps; i += 1) {
    const v = i / steps; // 0 = bottom papillary tip, 1 = upper cortical cap
    const y = DUCT_BOTTOM_Y + v * span;
    let r = 0.0112;
    if (v < 0.14) {
      // Gently flared papillary opening draining into minor calyx / renal pelvis
      const u = v / 0.14;
      r = lerp(0.0138, 0.0108, smoothstep(0, 1, u));
    } else if (v > 0.88) {
      // Rounded cortical top cap
      const u = (v - 0.88) / 0.12;
      r = Math.max(0.0005, 0.0104 * Math.cos(u * Math.PI * 0.48));
    } else {
      // Slight organic tubular undulation
      r = lerp(0.0118, 0.0102, v) * (1 + 0.045 * Math.sin(v * Math.PI * 5.0));
    }
    profile.push(new THREE.Vector2(r * radiusScale, y));
  }

  const geo = new THREE.LatheGeometry(profile, radialSegs);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Phase 38 — System 8 (Urinary Micro: 3D Nephron, Glomerulus, Bowman's Capsule & Loop of Henle):
 * 1. Glomerulus & Bowman's Capsule (`glomerulus`): Coiled bright-crimson capillary tuft with
 *    afferent/efferent arterioles nestled inside a translucent glass-like cyan-amber cutaway C-shell.
 * 2. Proximal Tubule, Loop of Henle & Distal Tubule (`loop_of_henle`): Continuous glowing golden-amber
 *    serpentine tube dipping down into a distinct hairpin U-shaped Loop of Henle and rising back up.
 * 3. Collecting Duct (`collecting_duct`): Vertical translucent warm-amber/gold column on the right
 *    receiving the distal tubule with ADH-responsive aquaporin channel rings.
 * 4. Live Filtration & Reabsorption (`InstancedMesh`):
 *    - Crimson RBCs flowing strictly through afferent -> glomerulus -> efferent arteriole.
 *    - Luminous cyan-gold filtrate droplets filtering into Bowman's capsule and streaming through
 *      the Loop of Henle & collecting duct at speed/color driven by GFR and hydration.
 *    - Cyan-violet ADH water-reabsorption shimmer activating under `hydrationLevel < 55`.
 */
export function buildUrinaryMicro(
  quality: GraphicsQuality,
  sex: AnatomySex,
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];

  const rootGroup = new THREE.Group();
  rootGroup.name = `UrinaryMicro_${sex}`;
  rootGroup.position.copy(CHEST_FOCUS_POS);
  rootGroup.userData = { systemId: 'urinary' };

  const microRoot = new THREE.Group();
  microRoot.name = 'UrinaryNephronHeroRoot';
  microRoot.rotation.set(0.08, -0.06, 0);
  microRoot.userData = { isDynamic: true, systemId: 'urinary' };
  rootGroup.add(microRoot);

  // =========================================================================
  // 1. GLOMERULUS & BOWMAN'S CAPSULE (`userData.anatomyId = 'glomerulus'`)
  // =========================================================================
  const glomerulusGroup = new THREE.Group();
  glomerulusGroup.name = 'GlomerulusAndBowmansCapsuleGroup';
  microRoot.add(glomerulusGroup);

  const glomerulusPivot = new THREE.Group();
  glomerulusPivot.name = 'GlomerulusPulsePivot';
  glomerulusPivot.position.copy(CORPUSCLE_CENTER);
  glomerulusPivot.userData = { isDynamic: true };
  glomerulusGroup.add(glomerulusPivot);

  const bloodFlowCurve = createGlomerularBloodFlowCurve();

  // Build capillary tuft mesh in corpuscle-local space so glomerular pulsation scales cleanly around its center
  const localBloodPoints = bloodFlowCurve
    .getPoints(preset.capillaryTubularSegs)
    .map((pt) => pt.clone().sub(CORPUSCLE_CENTER));
  const localBloodCurve = new THREE.CatmullRomCurve3(localBloodPoints);

  const glomerulusTubeGeo = new THREE.TubeGeometry(
    localBloodCurve,
    preset.capillaryTubularSegs,
    0.0046,
    preset.capillaryRadialSegs,
    false,
  );

  const glomerulusMat = new THREE.MeshPhysicalMaterial({
    color: GLOMERULUS_CRIMSON.clone(),
    emissive: GLOMERULUS_EMISSIVE.clone(),
    emissiveIntensity: 0.92,
    roughness: 0.2,
    metalness: 0.06,
    clearcoat: 0.92,
    clearcoatRoughness: 0.14,
    transparent: true,
    opacity: 0.96,
    depthWrite: true,
  });
  glomerulusMat.userData = { lodBaseOpacity: 0.96, lodSolidDepthWrite: true };

  const glomerulusTuftMesh = new THREE.Mesh(glomerulusTubeGeo, glomerulusMat);
  glomerulusTuftMesh.name = 'GlomerularCapillaryTuft';
  glomerulusPivot.add(glomerulusTuftMesh);

  // Subtle wider afferent arteriole cuff & narrower efferent cuff showing pressure gradient
  const arterioleCollarMat = new THREE.MeshStandardMaterial({
    color: ARTERIOLE_DEEP_RED.clone(),
    emissive: GLOMERULUS_EMISSIVE.clone(),
    emissiveIntensity: 0.88,
    roughness: 0.28,
    metalness: 0.08,
    transparent: true,
    opacity: 0.92,
    depthWrite: true,
  });
  arterioleCollarMat.userData = { lodBaseOpacity: 0.92, lodSolidDepthWrite: true };

  const afferentCollarGeo = new THREE.TorusGeometry(0.0062, 0.0014, 7, 18);
  const efferentCollarGeo = new THREE.TorusGeometry(0.005, 0.0012, 7, 18);

  localBloodCurve.getPointAt(0.04, _vecA);
  localBloodCurve.getTangentAt(0.04, _tangent).normalize();
  const afferentCollar = new THREE.Mesh(afferentCollarGeo, arterioleCollarMat);
  afferentCollar.name = 'AfferentArterioleCollar';
  afferentCollar.position.copy(_vecA);
  afferentCollar.quaternion.setFromUnitVectors(_zAxis, _tangent);
  glomerulusPivot.add(afferentCollar);

  localBloodCurve.getPointAt(0.95, _vecA);
  localBloodCurve.getTangentAt(0.95, _tangent).normalize();
  const efferentCollar = new THREE.Mesh(efferentCollarGeo, arterioleCollarMat);
  efferentCollar.name = 'EfferentArterioleCollar';
  efferentCollar.position.copy(_vecA);
  efferentCollar.quaternion.setFromUnitVectors(_zAxis, _tangent);
  glomerulusPivot.add(efferentCollar);

  // Translucent glass-like cyan-amber C-shaped Bowman's Capsule cutaway shell cradling the glomerulus
  const capsuleGlassMat = new THREE.MeshPhysicalMaterial({
    color: CAPSULE_CYAN_GLASS.clone(),
    emissive: CAPSULE_EMISSIVE_BASE.clone(),
    emissiveIntensity: 0.52,
    roughness: 0.14,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    sheen: 0.85,
    sheenRoughness: 0.22,
    sheenColor: CAPSULE_AMBER_SHEEN.clone(),
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  capsuleGlassMat.userData = { lodBaseOpacity: 0.34, lodSolidDepthWrite: false };

  // Cutaway C-shell sphere (open on front-left so the crimson glomerulus and entering arterioles are clearly framed)
  const capsuleRadius = 0.0355;
  const bowmanShellGeo = new THREE.SphereGeometry(
    capsuleRadius,
    preset.capsuleWidthSegs,
    preset.capsuleHeightSegs,
    Math.PI * 0.28, // phiStart: opens front-facing viewing window
    Math.PI * 1.44, // phiLength: 260-degree C-cup cradling back, right, top & bottom
    0.16, // thetaStart
    Math.PI - 0.32, // thetaLength
  );
  const bowmanShellMesh = new THREE.Mesh(bowmanShellGeo, capsuleGlassMat);
  bowmanShellMesh.name = 'BowmansCapsuleCutawayShell';
  bowmanShellMesh.position.copy(CORPUSCLE_CENTER);
  bowmanShellMesh.rotation.set(0.08, -0.45, 0.04);
  glomerulusGroup.add(bowmanShellMesh);

  // Luminous glass rim ring accenting Bowman's capsule silhouette + urinary pole funnel collar
  const capsuleRimMat = new THREE.MeshStandardMaterial({
    color: CAPSULE_RIM_COLOR.clone(),
    emissive: CAPSULE_CYAN_GLASS.clone(),
    emissiveIntensity: 1.15,
    roughness: 0.18,
    metalness: 0.08,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  capsuleRimMat.userData = { lodBaseOpacity: 0.72, lodSolidDepthWrite: false };

  const capsuleHaloGeo = new THREE.TorusGeometry(
    capsuleRadius * 0.985,
    0.0014,
    8,
    preset.capsuleWidthSegs,
    Math.PI * 1.55,
  );
  const capsuleHaloMesh = new THREE.Mesh(capsuleHaloGeo, capsuleRimMat);
  capsuleHaloMesh.name = 'BowmansCapsuleGlassRim';
  capsuleHaloMesh.position.copy(CORPUSCLE_CENTER);
  capsuleHaloMesh.rotation.set(0.12, 0.24, -Math.PI * 0.76);
  glomerulusGroup.add(capsuleHaloMesh);

  // Urinary pole funnel smoothly joining Bowman's capsule into the Proximal Tubule
  const funnelPoints = [
    new THREE.Vector2(0.0135, -0.008),
    new THREE.Vector2(0.0095, 0.0),
    new THREE.Vector2(0.0072, 0.01),
  ];
  const urinaryFunnelGeo = new THREE.LatheGeometry(
    funnelPoints,
    Math.max(12, Math.floor(preset.capsuleWidthSegs * 0.7)),
  );
  urinaryFunnelGeo.rotateZ(-Math.PI / 2);
  const urinaryFunnelMesh = new THREE.Mesh(urinaryFunnelGeo, capsuleGlassMat);
  urinaryFunnelMesh.name = 'BowmansUrinaryPoleFunnel';
  urinaryFunnelMesh.position.set(
    CORPUSCLE_CENTER.x + capsuleRadius * 0.92,
    CORPUSCLE_CENTER.y - 0.002,
    CORPUSCLE_CENTER.z,
  );
  glomerulusGroup.add(urinaryFunnelMesh);

  stampUrinaryMicroAnatomyId(glomerulusGroup, 'glomerulus', 5);
  // Ensure capillary tuft renders cleanly behind the front cutaway glass shell
  glomerulusTuftMesh.renderOrder = 3;
  afferentCollar.renderOrder = 3;
  efferentCollar.renderOrder = 3;
  bowmanShellMesh.renderOrder = 6;
  capsuleHaloMesh.renderOrder = 7;

  // =========================================================================
  // 2. PROXIMAL TUBULE, LOOP OF HENLE & DISTAL TUBULE (`loop_of_henle`)
  // =========================================================================
  const tubuleGroup = new THREE.Group();
  tubuleGroup.name = 'LoopOfHenleAndRenalTubulesGroup';
  microRoot.add(tubuleGroup);

  const tubuleCurve = createRenalTubuleCurve();

  // Translucent glowing golden-amber outer tubular membrane so internal filtrate droplets stay crisp
  const tubuleOuterGeo = new THREE.TubeGeometry(
    tubuleCurve,
    preset.tubuleTubularSegs,
    0.0076,
    preset.tubuleRadialSegs,
    false,
  );
  const tubuleOuterMat = new THREE.MeshPhysicalMaterial({
    color: TUBULE_GOLD_COLOR.clone(),
    emissive: TUBULE_EMISSIVE_BASE.clone(),
    emissiveIntensity: 0.62,
    roughness: 0.2,
    metalness: 0.05,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14,
    sheen: 0.75,
    sheenRoughness: 0.25,
    sheenColor: TUBULE_BRIGHT_AMBER.clone(),
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  tubuleOuterMat.userData = { lodBaseOpacity: 0.44, lodSolidDepthWrite: false };

  const tubuleOuterMesh = new THREE.Mesh(tubuleOuterGeo, tubuleOuterMat);
  tubuleOuterMesh.name = 'RenalTubuleOuterMembrane';
  tubuleGroup.add(tubuleOuterMesh);

  // Slender bioluminescent inner lumen ribbon tracing the exact serpentine Loop of Henle path
  const tubuleCoreGeo = new THREE.TubeGeometry(
    tubuleCurve,
    Math.max(48, Math.floor(preset.tubuleTubularSegs * 0.75)),
    0.0024,
    Math.max(6, preset.tubuleRadialSegs - 3),
    false,
  );
  const tubuleCoreMat = new THREE.MeshStandardMaterial({
    color: TUBULE_CORE_COLOR.clone(),
    emissive: TUBULE_BRIGHT_AMBER.clone(),
    emissiveIntensity: 0.95,
    roughness: 0.22,
    metalness: 0.04,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
  });
  tubuleCoreMat.userData = { lodBaseOpacity: 0.56, lodSolidDepthWrite: false };

  const tubuleCoreMesh = new THREE.Mesh(tubuleCoreGeo, tubuleCoreMat);
  tubuleCoreMesh.name = 'RenalTubuleInnerLumenCore';
  tubuleGroup.add(tubuleCoreMesh);

  // Medullary reabsorption aquaporin/transporter rings wrapped around the U-shaped Loop of Henle
  const henleRingGeo = new THREE.TorusGeometry(0.0088, 0.0011, 6, 18);
  const henleRingMat = new THREE.MeshStandardMaterial({
    color: TUBULE_BRIGHT_AMBER.clone(),
    emissive: TUBULE_EMISSIVE_BASE.clone(),
    emissiveIntensity: 0.85,
    roughness: 0.22,
    metalness: 0.08,
    transparent: true,
    opacity: 0.64,
    depthWrite: false,
  });
  henleRingMat.userData = { lodBaseOpacity: 0.64, lodSolidDepthWrite: false };

  for (let i = 0; i < preset.henleRingCount; i += 1) {
    // Span primarily across descending limb, hairpin bend, and ascending limb (t in [0.28..0.72])
    const frac = i / Math.max(1, preset.henleRingCount - 1);
    const t = lerp(0.28, 0.72, frac);
    tubuleCurve.getPointAt(t, _vecA);
    tubuleCurve.getTangentAt(t, _tangent).normalize();

    const ring = new THREE.Mesh(henleRingGeo, henleRingMat);
    ring.name = `HenleReabsorptionRing_${i}`;
    ring.position.copy(_vecA);
    ring.quaternion.setFromUnitVectors(_zAxis, _tangent);
    tubuleGroup.add(ring);
  }

  stampUrinaryMicroAnatomyId(tubuleGroup, 'loop_of_henle', 5);
  tubuleCoreMesh.renderOrder = 3;
  tubuleOuterMesh.renderOrder = 5;

  // =========================================================================
  // 3. COLLECTING DUCT (`userData.anatomyId = 'collecting_duct'`)
  // =========================================================================
  const ductGroup = new THREE.Group();
  ductGroup.name = 'CollectingDuctGroup';
  microRoot.add(ductGroup);

  const ductCurve = createCollectingDuctCurve();

  const ductOuterGeo = createCollectingDuctLatheGeometry(preset.ductRadialSegs, 1.0);
  const ductOuterMat = new THREE.MeshPhysicalMaterial({
    color: DUCT_BASE_COLOR.clone(),
    emissive: DUCT_EMISSIVE_BASE.clone(),
    emissiveIntensity: 0.64,
    roughness: 0.18,
    metalness: 0.05,
    clearcoat: 0.92,
    clearcoatRoughness: 0.14,
    sheen: 0.8,
    sheenRoughness: 0.24,
    sheenColor: DUCT_GOLD_SHEEN.clone(),
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  ductOuterMat.userData = { lodBaseOpacity: 0.46, lodSolidDepthWrite: false };

  const ductOuterMesh = new THREE.Mesh(ductOuterGeo, ductOuterMat);
  ductOuterMesh.name = 'CollectingDuctColumnWall';
  ductOuterMesh.position.set(DUCT_X, 0, 0.002);
  ductGroup.add(ductOuterMesh);

  // Inner luminous urine column core
  const ductCoreGeo = createCollectingDuctLatheGeometry(
    Math.max(10, preset.ductRadialSegs - 4),
    0.42,
  );
  const ductCoreMat = new THREE.MeshStandardMaterial({
    color: DUCT_CORE_COLOR.clone(),
    emissive: DUCT_GOLD_SHEEN.clone(),
    emissiveIntensity: 0.95,
    roughness: 0.2,
    metalness: 0.04,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  ductCoreMat.userData = { lodBaseOpacity: 0.62, lodSolidDepthWrite: false };

  const ductCoreMesh = new THREE.Mesh(ductCoreGeo, ductCoreMat);
  ductCoreMesh.name = 'CollectingDuctLumenCore';
  ductCoreMesh.position.set(DUCT_X, 0, 0.002);
  ductGroup.add(ductCoreMesh);

  // Short side tributary stubs showing neighboring nephrons draining into the same Collecting Duct
  const tributarySpecs: Array<{ y: number; side: 1 | -1; zOff: number }> = [
    { y: 0.072, side: 1, zOff: -0.004 },
    { y: 0.018, side: 1, zOff: 0.005 },
    { y: -0.028, side: 1, zOff: -0.003 },
  ];
  for (let i = 0; i < tributarySpecs.length; i += 1) {
    const spec = tributarySpecs[i];
    const stubCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(DUCT_X + spec.side * 0.007, spec.y, 0.002),
      new THREE.Vector3(DUCT_X + spec.side * 0.018, spec.y + 0.005, 0.002 + spec.zOff),
      new THREE.Vector3(DUCT_X + spec.side * 0.028, spec.y + 0.012, 0.002 + spec.zOff * 1.4),
    ]);
    const stubGeo = new THREE.TubeGeometry(stubCurve, 10, 0.0046, 8, false);
    const stubMesh = new THREE.Mesh(stubGeo, ductOuterMat);
    stubMesh.name = `CollectingDuctTributaryStub_${i}`;
    ductGroup.add(stubMesh);
  }

  // ADH-sensitive aquaporin-2 water-channel rings along the vertical Collecting Duct
  const ductRingGeo = new THREE.TorusGeometry(0.0124, 0.00125, 6, 20);
  ductRingGeo.rotateX(Math.PI / 2);
  const ductRingMat = new THREE.MeshStandardMaterial({
    color: DUCT_GOLD_SHEEN.clone(),
    emissive: DUCT_BASE_COLOR.clone(),
    emissiveIntensity: 0.9,
    roughness: 0.2,
    metalness: 0.08,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  ductRingMat.userData = { lodBaseOpacity: 0.68, lodSolidDepthWrite: false };

  for (let i = 0; i < preset.ductRingCount; i += 1) {
    const frac = (i + 0.5) / preset.ductRingCount;
    const y = lerp(DUCT_BOTTOM_Y + 0.016, DUCT_TOP_Y - 0.014, frac);
    const ring = new THREE.Mesh(ductRingGeo, ductRingMat);
    ring.name = `CollectingDuctAquaporinRing_${i}`;
    ring.position.set(DUCT_X, y, 0.002);
    const scaleR = lerp(1.06, 0.92, frac);
    ring.scale.set(scaleR, 1, scaleR);
    ductGroup.add(ring);
  }

  stampUrinaryMicroAnatomyId(ductGroup, 'collecting_duct', 5);
  ductCoreMesh.renderOrder = 3;
  ductOuterMesh.renderOrder = 5;

  // =========================================================================
  // 4. LIVE FILTRATION & REABSORPTION (`InstancedMesh`)
  // =========================================================================
  const particleSphereGeo = new THREE.SphereGeometry(
    0.0032,
    preset.particleSphereSegs,
    preset.particleSphereSegs,
  );

  // 4A. Red Blood Cells (bright crimson spheres flowing strictly inside afferent -> glomerulus -> efferent)
  const rbcMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: RBC_CRIMSON_BRIGHT.clone(),
    emissiveIntensity: 1.35,
    roughness: 0.18,
    metalness: 0.05,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
  });
  rbcMat.userData = { lodBaseOpacity: 0.95, lodSolidDepthWrite: false };

  const rbcInstancedMesh = new THREE.InstancedMesh(
    particleSphereGeo,
    rbcMat,
    preset.rbcCount,
  );
  rbcInstancedMesh.name = 'GlomerularRedBloodCellsMesh';
  rbcInstancedMesh.userData = {
    anatomyId: 'glomerulus',
    systemId: 'urinary',
    isDynamic: true,
  };
  rbcInstancedMesh.frustumCulled = false;
  rbcInstancedMesh.renderOrder = 4;

  const rbcData: RbcParticleData[] = [];
  for (let i = 0; i < preset.rbcCount; i += 1) {
    rbcData.push({
      phase: (i / preset.rbcCount) % 1,
      speed: 0.24 + (((i * 29) % 100) / 100) * 0.09,
      radialOffset: (((i * 37) % 100) / 100) * 0.0018,
      radialAngle: (i * 2.39996) % (Math.PI * 2),
      baseScale: 0.85 + (((i * 19) % 100) / 100) * 0.34,
    });

    SCRATCH_COLOR.copy(RBC_CRIMSON_BRIGHT).lerp(
      RBC_CRIMSON_RICH,
      (i % 4) * 0.22,
    );
    rbcInstancedMesh.setColorAt(i, SCRATCH_COLOR);

    _dummy.position.copy(CORPUSCLE_CENTER);
    _dummy.scale.setScalar(0.8);
    _dummy.updateMatrix();
    rbcInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  rbcInstancedMesh.instanceMatrix.needsUpdate = true;
  if (rbcInstancedMesh.instanceColor) {
    rbcInstancedMesh.instanceColor.needsUpdate = true;
  }
  rbcInstancedMesh.boundingSphere = new THREE.Sphere(CORPUSCLE_CENTER.clone(), 0.12);
  microRoot.add(rbcInstancedMesh);

  // 4B. Filtrate / Water & Urea Droplets (luminous cyan-gold spheres filtering out of glomerulus -> Loop of Henle -> Collecting Duct)
  const filtrateMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: FILTRATE_HYDRATED_CYAN.clone(),
    emissiveIntensity: 1.55,
    roughness: 0.14,
    metalness: 0.04,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
  });
  filtrateMat.userData = { lodBaseOpacity: 0.94, lodSolidDepthWrite: false };

  const filtrateInstancedMesh = new THREE.InstancedMesh(
    particleSphereGeo,
    filtrateMat,
    preset.filtrateCount,
  );
  filtrateInstancedMesh.name = 'NephronFiltrateStreamMesh';
  filtrateInstancedMesh.userData = {
    anatomyId: 'loop_of_henle',
    systemId: 'urinary',
    isDynamic: true,
  };
  filtrateInstancedMesh.frustumCulled = false;
  filtrateInstancedMesh.renderOrder = 4;

  const filtrateData: FiltrateParticleData[] = [];
  for (let i = 0; i < preset.filtrateCount; i += 1) {
    filtrateData.push({
      phase: (i / preset.filtrateCount) % 1,
      speed: 0.15 + (((i * 31) % 100) / 100) * 0.07,
      glomOriginT: 0.22 + (((i * 43) % 100) / 100) * 0.56,
      radialAngle: (i * 1.91) % (Math.PI * 2),
      radialJitter: (((i * 23) % 100) / 100) * 0.0024,
      baseScale: 0.72 + (((i * 17) % 100) / 100) * 0.42,
      ureaTintMix: ((i * 53) % 100) / 100,
    });

    SCRATCH_COLOR.copy(FILTRATE_HYDRATED_CYAN).lerp(
      FILTRATE_HYDRATED_GOLD,
      ((i * 53) % 100) / 100,
    );
    filtrateInstancedMesh.setColorAt(i, SCRATCH_COLOR);

    _dummy.position.set(0, 0, 0);
    _dummy.scale.setScalar(0.8);
    _dummy.updateMatrix();
    filtrateInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  filtrateInstancedMesh.instanceMatrix.needsUpdate = true;
  if (filtrateInstancedMesh.instanceColor) {
    filtrateInstancedMesh.instanceColor.needsUpdate = true;
  }
  filtrateInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, -0.01, 0),
    0.22,
  );
  microRoot.add(filtrateInstancedMesh);

  // 4C. ADH Water Conservation Reabsorption Shimmer Droplets (activate when hydrationLevel < 55)
  const reabsorbMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: ADH_SHIMMER_CYAN.clone(),
    emissiveIntensity: 1.75,
    roughness: 0.12,
    metalness: 0.04,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  reabsorbMat.userData = { lodBaseOpacity: 0.88, lodSolidDepthWrite: false };

  const reabsorbInstancedMesh = new THREE.InstancedMesh(
    particleSphereGeo,
    reabsorbMat,
    preset.reabsorbCount,
  );
  reabsorbInstancedMesh.name = 'AdhWaterReabsorptionShimmerMesh';
  reabsorbInstancedMesh.userData = {
    anatomyId: 'collecting_duct',
    systemId: 'urinary',
    isDynamic: true,
  };
  reabsorbInstancedMesh.frustumCulled = false;
  reabsorbInstancedMesh.renderOrder = 7;

  const reabsorbData: ReabsorbParticleData[] = [];
  for (let i = 0; i < preset.reabsorbCount; i += 1) {
    const sourceType: 0 | 1 = i % 2 === 0 ? 0 : 1;
    const sourceParam =
      sourceType === 0
        ? lerp(0.28, 0.72, ((i * 29) % 100) / 100)
        : lerp(0.14, 0.88, ((i * 37) % 100) / 100);
    const shimmerMix = ((i * 41) % 100) / 100;

    reabsorbData.push({
      sourceType,
      sourceParam,
      phase: (i / preset.reabsorbCount) % 1,
      speed: 0.42 + (((i * 23) % 100) / 100) * 0.24,
      outAngle: (i * 2.39996) % (Math.PI * 2),
      outDist: 0.018 + (((i * 19) % 100) / 100) * 0.018,
      baseScale: 0.58 + (((i * 13) % 100) / 100) * 0.36,
      shimmerMix,
    });

    SCRATCH_COLOR.copy(ADH_SHIMMER_CYAN).lerp(ADH_SHIMMER_VIOLET, shimmerMix);
    reabsorbInstancedMesh.setColorAt(i, SCRATCH_COLOR);

    _dummy.position.set(0, 0, 0);
    _dummy.scale.setScalar(0.0001);
    _dummy.updateMatrix();
    reabsorbInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  reabsorbInstancedMesh.instanceMatrix.needsUpdate = true;
  if (reabsorbInstancedMesh.instanceColor) {
    reabsorbInstancedMesh.instanceColor.needsUpdate = true;
  }
  reabsorbInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0.04, -0.02, 0),
    0.22,
  );
  microRoot.add(reabsorbInstancedMesh);

  const refs: UrinaryMicroRefs = {
    elapsed: 0,
    visualGfrNorm: 0.74,
    visualHydrationNorm: 0.75,
    visualAdhConservation: 0,
    visualStoneNorm: 0,
    visualViscosityNorm: 0,
    microRoot,
    glomerulusPivot,
    bloodFlowCurve,
    tubuleCurve,
    ductCurve,
    glomerulusMat,
    arterioleCollarMat,
    capsuleGlassMat,
    capsuleRimMat,
    tubuleOuterMat,
    tubuleCoreMat,
    henleRingMat,
    ductOuterMat,
    ductCoreMat,
    ductRingMat,
    rbcInstancedMesh,
    rbcMat,
    rbcData,
    filtrateInstancedMesh,
    filtrateMat,
    filtrateData,
    reabsorbInstancedMesh,
    reabsorbMat,
    reabsorbData,
  };

  rootGroup.userData.urinaryMicroRefs = refs;

  // Populate initial frame cleanly
  updateUrinaryMicro(rootGroup, 0, 0, null);

  return rootGroup;
}

/**
 * Per-frame update for Phase 38 Urinary Micro (strictly zero per-frame allocations):
 * 1. GFR Flow Speed & Glomerular Pulse: Scales filtrate speed, droplet hue, and glomerular
 *    pulsation directly with `physiologyEngine.renalFiltrationRate` (fast cyan-gold when hydrated,
 *    slow concentrated dark-amber when `hydrationLevel < 50`, halting cleanly on `arrest`).
 * 2. Dehydration Water Conservation (ADH): When `hydrationLevel < 55`, visibly shimmers the
 *    Loop of Henle and Collecting Duct with an active cyan-violet water-reabsorption glow.
 * 3. Selection Highlight: Crisply highlights `glomerulus`, `loop_of_henle`, or `collecting_duct`.
 */
export function updateUrinaryMicro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null = null,
): void {
  const refs = group.userData.urinaryMicroRefs as UrinaryMicroRefs | undefined;
  if (!refs) return;

  const safeDt = dt > 0 ? Math.min(dt, 0.1) : 0;

  const isArrest =
    physiologyEngine.ecgRhythm === 'arrest' ||
    physiologyEngine.status === 'arrest' ||
    physiologyEngine.bpm <= 0;

  const effectivePulse = isArrest ? 0 : pulse;
  const rawHydration = physiologyEngine.hydrationLevel;
  const rawGfr = physiologyEngine.renalFiltrationRate;
  const rawStoneSeverity = physiologyEngine.kidneyStoneSeverity;
  const rawBloodViscosity = physiologyEngine.bloodViscosity;

  const targetGfrNorm = isArrest ? 0 : clamp01((rawGfr - 25) / (120 - 25));
  const targetHydrationNorm = clamp01((rawHydration - 20) / (100 - 20));
  // ADH water conservation ramps smoothly whenever hydrationLevel < 55
  const targetAdhConservation =
    rawHydration < 55 ? clamp01((55 - rawHydration) / 23) : 0;
  // Phase 39: Kidney stone back-pressure (> 30) & elevated blood viscosity (> 50)
  const targetStoneNorm = clamp01((rawStoneSeverity - 15) / 70);
  const targetViscosityNorm = clamp01((rawBloodViscosity - 40) / 36);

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
    refs.visualAdhConservation = THREE.MathUtils.damp(
      refs.visualAdhConservation,
      targetAdhConservation,
      5.2,
      safeDt,
    );
    refs.visualStoneNorm = THREE.MathUtils.damp(
      refs.visualStoneNorm,
      targetStoneNorm,
      5.2,
      safeDt,
    );
    refs.visualViscosityNorm = THREE.MathUtils.damp(
      refs.visualViscosityNorm,
      targetViscosityNorm,
      5.2,
      safeDt,
    );
  } else {
    refs.visualGfrNorm = targetGfrNorm;
    refs.visualHydrationNorm = targetHydrationNorm;
    refs.visualAdhConservation = targetAdhConservation;
    refs.visualStoneNorm = targetStoneNorm;
    refs.visualViscosityNorm = targetViscosityNorm;
  }

  const gfrNorm = refs.visualGfrNorm;
  const hydrationNorm = refs.visualHydrationNorm;
  const adhConservation = refs.visualAdhConservation;
  const stoneStrain = refs.visualStoneNorm;
  const viscosityStrain = refs.visualViscosityNorm;
  const microObstructionStrain = Math.max(stoneStrain, viscosityStrain);
  const concentratedFactor = Math.max(
    clamp01((52 - rawHydration) / 22),
    stoneStrain * 0.82,
  );
  const wellHydratedFactor =
    stoneStrain < 0.1 && viscosityStrain < 0.1
      ? clamp01((rawHydration - 72) / 23)
      : 0;

  if (!isArrest) {
    refs.elapsed += safeDt;
  }

  // Subtle living micro-stage float
  refs.microRoot.position.y = Math.sin(refs.elapsed * 0.9) * 0.002;
  refs.microRoot.rotation.y = -0.06 + Math.sin(refs.elapsed * 0.26) * 0.055;

  // Selection states (exact match on micro parts, plus gentle context match on macro urinary organs)
  const isGlomerulusSelected =
    selectedAnatomyId === 'glomerulus' ||
    selectedAnatomyId === 'kidneys' ||
    selectedAnatomyId === 'kidney_stone' ||
    selectedAnatomyId === 'urinary';
  const isHenleSelected =
    selectedAnatomyId === 'loop_of_henle' ||
    selectedAnatomyId === 'renal_hydration_therapy';
  const isDuctSelected =
    selectedAnatomyId === 'collecting_duct' ||
    selectedAnatomyId === 'ureters' ||
    selectedAnatomyId === 'urinary_bladder';

  // =========================================================================
  // 1. GLOMERULUS PULSATION, HEMOCONCENTRATION & BOWMAN'S CAPSULE BACK-PRESSURE
  // =========================================================================
  const backPressurePulse = 0.5 + 0.5 * Math.sin(refs.elapsed * 4.6);
  const glomScale = isArrest
    ? 0.985
    : 1.0 +
      effectivePulse * (0.022 + gfrNorm * 0.036) +
      Math.sin(refs.elapsed * (3.0 + gfrNorm * 2.5)) * 0.008 * gfrNorm +
      microObstructionStrain * 0.018 * backPressurePulse;
  refs.glomerulusPivot.scale.setScalar(glomScale);

  SCRATCH_COLOR.copy(GLOMERULUS_CRIMSON);
  _emissiveScratch.copy(GLOMERULUS_EMISSIVE);
  if (microObstructionStrain > 0.02) {
    SCRATCH_COLOR.lerp(GLOMERULUS_CONGESTED_DARK, microObstructionStrain * 0.65);
    _emissiveScratch.lerp(RBC_VISCOUS_DARK, microObstructionStrain * 0.58);
  }
  if (isGlomerulusSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_WHITE, 0.22);
    _emissiveScratch.lerp(SELECTION_GLOW_CYAN, 0.42);
  }
  refs.glomerulusMat.color.copy(SCRATCH_COLOR);
  refs.glomerulusMat.emissive.copy(_emissiveScratch);
  refs.glomerulusMat.emissiveIntensity = isArrest
    ? 0.26
    : (isGlomerulusSelected ? 1.48 : 0.72) +
      gfrNorm * 0.48 +
      effectivePulse * 0.34 -
      viscosityStrain * 0.14;

  refs.arterioleCollarMat.emissiveIntensity = isArrest
    ? 0.22
    : (isGlomerulusSelected ? 1.35 : 0.75) + effectivePulse * 0.26;

  // Bowman's Capsule: crisp cyan glass when healthy; pulsing warm amber-orange back-pressure glow under stone/viscosity strain
  const backPressureFactor = Math.max(
    stoneStrain,
    viscosityStrain * 0.85,
  );
  SCRATCH_COLOR.copy(CAPSULE_CYAN_GLASS).lerp(
    CAPSULE_AMBER_SHEEN,
    Math.max(concentratedFactor * 0.55, backPressureFactor * 0.82),
  );
  _emissiveScratch
    .copy(CAPSULE_EMISSIVE_BASE)
    .lerp(FILTRATE_CONCENTRATED_AMBER, concentratedFactor * 0.45);
  if (backPressureFactor > 0.02) {
    _emissiveScratch.lerp(
      CAPSULE_BACKPRESSURE_AMBER,
      backPressureFactor * (0.58 + 0.36 * backPressurePulse),
    );
    SCRATCH_COLOR.lerp(
      CAPSULE_BACKPRESSURE_ORANGE,
      backPressureFactor * (0.35 + 0.35 * backPressurePulse),
    );
  }
  if (isGlomerulusSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_WHITE, 0.26);
    _emissiveScratch.lerp(
      selectedAnatomyId === 'kidney_stone'
        ? CAPSULE_BACKPRESSURE_AMBER
        : SELECTION_GLOW_CYAN,
      0.62,
    );
  }
  refs.capsuleGlassMat.color.copy(SCRATCH_COLOR);
  refs.capsuleGlassMat.emissive.copy(_emissiveScratch);
  refs.capsuleGlassMat.emissiveIntensity = isArrest
    ? 0.24
    : (isGlomerulusSelected ? 1.15 : 0.48) +
      gfrNorm * 0.28 +
      wellHydratedFactor * 0.22 +
      backPressureFactor * (0.68 + 0.52 * backPressurePulse);
  refs.capsuleGlassMat.userData.lodBaseOpacity = clamp01(
    (isGlomerulusSelected ? 0.44 : 0.34) +
      backPressureFactor * (0.12 + 0.08 * backPressurePulse),
  );

  refs.capsuleRimMat.emissive
    .copy(CAPSULE_CYAN_GLASS)
    .lerp(
      CAPSULE_BACKPRESSURE_AMBER,
      backPressureFactor * (0.72 + 0.24 * backPressurePulse),
    )
    .lerp(
      SELECTION_GLOW_CYAN,
      isGlomerulusSelected && selectedAnatomyId !== 'kidney_stone' ? 0.72 : 0,
    );
  refs.capsuleRimMat.emissiveIntensity = isArrest
    ? 0.32
    : (isGlomerulusSelected ? 1.95 : 1.08) +
      gfrNorm * 0.36 +
      backPressureFactor * (0.85 + 0.55 * backPressurePulse);

  // =========================================================================
  // 2. LOOP OF HENLE & COLLECTING DUCT (ADH CYAN-VIOLET REABSORPTION SHIMMER)
  // =========================================================================
  const adhWaveA = 0.5 + 0.5 * Math.sin(refs.elapsed * 4.4);
  const adhWaveB = 0.5 + 0.5 * Math.sin(refs.elapsed * 5.2 + 1.4);
  _reabsorbColorScratch
    .copy(ADH_SHIMMER_CYAN)
    .lerp(ADH_SHIMMER_VIOLET, 0.35 + 0.65 * adhWaveA);

  // 2A. Loop of Henle & Renal Tubules
  SCRATCH_COLOR.copy(TUBULE_GOLD_COLOR);
  _emissiveScratch.copy(TUBULE_EMISSIVE_BASE);
  if (adhConservation > 0.01) {
    SCRATCH_COLOR.lerp(ADH_SHIMMER_INDIGO, adhConservation * 0.48);
    _emissiveScratch.lerp(
      _reabsorbColorScratch,
      adhConservation * (0.62 + 0.32 * adhWaveA),
    );
  } else if (wellHydratedFactor > 0.05) {
    _emissiveScratch.lerp(FILTRATE_HYDRATED_CYAN, wellHydratedFactor * 0.22);
  }
  if (isHenleSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_WHITE, 0.26);
    _emissiveScratch.lerp(SELECTION_GLOW_CYAN, 0.72);
  }
  refs.tubuleOuterMat.color.copy(SCRATCH_COLOR);
  refs.tubuleOuterMat.emissive.copy(_emissiveScratch);
  refs.tubuleOuterMat.emissiveIntensity = isArrest
    ? 0.24
    : (isHenleSelected ? 1.32 : 0.56) +
      gfrNorm * 0.24 +
      adhConservation * (0.68 + 0.42 * adhWaveA);
  refs.tubuleOuterMat.userData.lodBaseOpacity =
    (isHenleSelected ? 0.56 : 0.44) + adhConservation * 0.1;

  refs.tubuleCoreMat.color
    .copy(TUBULE_CORE_COLOR)
    .lerp(_reabsorbColorScratch, adhConservation * 0.55)
    .lerp(SELECTION_TINT_WHITE, isHenleSelected ? 0.35 : 0);
  refs.tubuleCoreMat.emissive
    .copy(TUBULE_BRIGHT_AMBER)
    .lerp(FILTRATE_CONCENTRATED_AMBER, concentratedFactor * 0.4)
    .lerp(_reabsorbColorScratch, adhConservation * 0.72)
    .lerp(SELECTION_GLOW_CYAN, isHenleSelected ? 0.68 : 0);
  refs.tubuleCoreMat.emissiveIntensity = isArrest
    ? 0.24
    : (isHenleSelected ? 1.65 : 0.88) +
      adhConservation * (0.75 + 0.45 * adhWaveB);

  refs.henleRingMat.color
    .copy(TUBULE_BRIGHT_AMBER)
    .lerp(_reabsorbColorScratch, adhConservation * 0.88)
    .lerp(SELECTION_GLOW_CYAN, isHenleSelected ? 0.6 : 0);
  refs.henleRingMat.emissive
    .copy(TUBULE_EMISSIVE_BASE)
    .lerp(_reabsorbColorScratch, adhConservation * 0.95)
    .lerp(SELECTION_GLOW_CYAN, isHenleSelected ? 0.78 : 0);
  refs.henleRingMat.emissiveIntensity = isArrest
    ? 0.26
    : (isHenleSelected ? 1.85 : 0.82) +
      adhConservation * (1.25 + 0.65 * adhWaveA);

  // 2B. Collecting Duct
  SCRATCH_COLOR.copy(DUCT_BASE_COLOR);
  _emissiveScratch.copy(DUCT_EMISSIVE_BASE);
  if (adhConservation > 0.01) {
    SCRATCH_COLOR.lerp(ADH_SHIMMER_VIOLET, adhConservation * 0.46);
    _emissiveScratch.lerp(
      _reabsorbColorScratch,
      adhConservation * (0.68 + 0.3 * adhWaveB),
    );
  }
  if (isDuctSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_WHITE, 0.28);
    _emissiveScratch.lerp(SELECTION_GLOW_EMERALD, 0.72);
  }
  refs.ductOuterMat.color.copy(SCRATCH_COLOR);
  refs.ductOuterMat.emissive.copy(_emissiveScratch);
  refs.ductOuterMat.emissiveIntensity = isArrest
    ? 0.24
    : (isDuctSelected ? 1.38 : 0.6) +
      adhConservation * (0.78 + 0.46 * adhWaveB);
  refs.ductOuterMat.userData.lodBaseOpacity =
    (isDuctSelected ? 0.58 : 0.46) + adhConservation * 0.12;

  refs.ductCoreMat.color
    .copy(DUCT_CORE_COLOR)
    .lerp(FILTRATE_CONCENTRATED_AMBER, concentratedFactor * 0.65)
    .lerp(_reabsorbColorScratch, adhConservation * 0.38);
  refs.ductCoreMat.emissive
    .copy(DUCT_GOLD_SHEEN)
    .lerp(FILTRATE_DARK_AMBER, concentratedFactor * 0.55)
    .lerp(_reabsorbColorScratch, adhConservation * 0.68)
    .lerp(SELECTION_GLOW_CYAN, isDuctSelected ? 0.68 : 0);
  refs.ductCoreMat.emissiveIntensity = isArrest
    ? 0.24
    : (isDuctSelected ? 1.72 : 0.92) +
      adhConservation * (0.72 + 0.48 * adhWaveA);

  refs.ductRingMat.color
    .copy(DUCT_GOLD_SHEEN)
    .lerp(_reabsorbColorScratch, adhConservation * 0.92)
    .lerp(SELECTION_GLOW_CYAN, isDuctSelected ? 0.65 : 0);
  refs.ductRingMat.emissive
    .copy(DUCT_BASE_COLOR)
    .lerp(_reabsorbColorScratch, adhConservation * 0.96)
    .lerp(SELECTION_GLOW_EMERALD, isDuctSelected ? 0.78 : 0);
  refs.ductRingMat.emissiveIntensity = isArrest
    ? 0.26
    : (isDuctSelected ? 1.9 : 0.88) +
      adhConservation * (1.38 + 0.72 * adhWaveB);

  // =========================================================================
  // 3. LIVE RED BLOOD CELLS (Afferent -> Glomerulus -> Efferent ONLY)
  //    Phase 39: Elevated bloodViscosity (> 50) or kidneyStoneSeverity (> 30)
  //    visibly slows, thickens, and darkens the crimson RBC stream.
  // =========================================================================
  const bpmSpeedFactor = isArrest
    ? 0
    : Math.max(0.45, Math.min(2.1, physiologyEngine.bpm / 72));
  const viscosityDragFactor = 1 - microObstructionStrain * 0.62;
  const rbcSpeedMult =
    bpmSpeedFactor * (0.72 + gfrNorm * 0.58) * Math.max(0.28, viscosityDragFactor);

  refs.rbcMat.emissive
    .copy(RBC_CRIMSON_BRIGHT)
    .lerp(RBC_VISCOUS_DARK, microObstructionStrain * 0.82);
  refs.rbcMat.emissiveIntensity = isArrest
    ? 0.42
    : (isGlomerulusSelected ? 1.78 : 1.32) +
      effectivePulse * 0.36 -
      microObstructionStrain * 0.38;

  const rbcThicknessRatio = lerp(0.68, 0.94, microObstructionStrain);
  const rbcVolumeBoost = 1 + microObstructionStrain * 0.24;

  for (let i = 0; i < refs.rbcData.length; i += 1) {
    const p = refs.rbcData[i];
    if (safeDt > 0 && !isArrest) {
      p.phase = (p.phase + p.speed * rbcSpeedMult * safeDt) % 1;
    }

    const t = p.phase;
    refs.bloodFlowCurve.getPointAt(t, SCRATCH_VEC3);
    refs.bloodFlowCurve.getTangentAt(t, _tangent).normalize();

    // Scale displacement around corpuscle center to stay tightly synced with glomerular pulsation
    SCRATCH_VEC3.sub(CORPUSCLE_CENTER)
      .multiplyScalar(glomScale)
      .add(CORPUSCLE_CENTER);

    // Subtle laminar radial jitter inside the capillary lumen
    SCRATCH_VEC3.x += Math.cos(p.radialAngle + t * 8.0) * p.radialOffset;
    SCRATCH_VEC3.y += Math.sin(p.radialAngle + t * 8.0) * p.radialOffset;

    const edgeEnvelope = Math.sin(t * Math.PI);
    const scale =
      p.baseScale *
      rbcVolumeBoost *
      (0.55 + 0.55 * edgeEnvelope) *
      (isGlomerulusSelected ? 1.15 : 1.0);

    _dummy.position.copy(SCRATCH_VEC3);
    _dummy.quaternion.setFromUnitVectors(_upAxis, _tangent);
    // Slightly oblate crimson disc-sphere profile; thickens visibly during hemoconcentration
    _dummy.scale.set(scale, scale * rbcThicknessRatio, scale);
    _dummy.updateMatrix();
    refs.rbcInstancedMesh.setMatrixAt(i, _dummy.matrix);

    _rbcColorScratch
      .copy(RBC_CRIMSON_BRIGHT)
      .lerp(RBC_CRIMSON_RICH, (i % 4) * 0.22);
    if (microObstructionStrain > 0.02) {
      _rbcColorScratch.lerp(
        i % 2 === 0 ? RBC_VISCOUS_DARK : RBC_VISCOUS_MAROON,
        microObstructionStrain * 0.85,
      );
    }
    refs.rbcInstancedMesh.setColorAt(i, _rbcColorScratch);
  }
  refs.rbcInstancedMesh.instanceMatrix.needsUpdate = true;
  if (refs.rbcInstancedMesh.instanceColor) {
    refs.rbcInstancedMesh.instanceColor.needsUpdate = true;
  }

  // =========================================================================
  // 4. LIVE FILTRATE / WATER & UREA DROPLETS (GFR-DRIVEN SPEED & CONCENTRATION)
  // =========================================================================
  // Fast, crisp bright-cyan stream when well-hydrated/treated; slow concentrated dark-amber under obstruction/dehydration; halts on arrest
  const stoneFiltrateDrag = 1 - stoneStrain * 0.44;
  const gfrSpeedMult = isArrest
    ? 0
    : (0.22 + gfrNorm * 1.48 + wellHydratedFactor * 0.36) *
      Math.max(0.35, stoneFiltrateDrag);

  _filtrateHeadColor
    .copy(FILTRATE_HYDRATED_CYAN)
    .lerp(FILTRATE_CONCENTRATED_AMBER, concentratedFactor * 0.85);
  _filtrateTailColor
    .copy(FILTRATE_HYDRATED_GOLD)
    .lerp(FILTRATE_HYDRATED_CYAN, wellHydratedFactor * 0.55)
    .lerp(FILTRATE_DARK_AMBER, concentratedFactor * 0.9);

  refs.filtrateMat.emissive
    .copy(_filtrateHeadColor)
    .lerp(FILTRATE_CONCENTRATED_AMBER, concentratedFactor * 0.55)
    .lerp(SELECTION_GLOW_CYAN, isHenleSelected || isDuctSelected ? 0.35 : 0);
  refs.filtrateMat.emissiveIntensity = isArrest
    ? 0.42
    : lerp(0.95, 1.85, hydrationNorm) *
      (isHenleSelected || isDuctSelected ? 1.22 : 1.0);

  // Entry point of proximal tubule (urinary pole of Bowman's capsule)
  refs.tubuleCurve.getPointAt(0, _vecA);

  for (let i = 0; i < refs.filtrateData.length; i += 1) {
    const p = refs.filtrateData[i];
    if (safeDt > 0 && !isArrest) {
      p.phase = (p.phase + p.speed * gfrSpeedMult * safeDt) % 1;
    }

    const ph = p.phase;
    let concentrationAlongNephron = 0;

    if (ph < 0.14) {
      // Stage 1: Filtration across glomerular capillary wall into Bowman's capsule funnel
      const u = ph / 0.14;
      refs.bloodFlowCurve.getPointAt(p.glomOriginT, _vecB);
      // Slight radial burst outward into Bowman's urinary space before converging into proximal pole
      SCRATCH_VEC3.copy(_vecB).lerp(_vecA, smoothstep(0, 1, u));
      const arcOut = Math.sin(u * Math.PI) * 0.008;
      SCRATCH_VEC3.x += Math.cos(p.radialAngle) * arcOut * 0.4;
      SCRATCH_VEC3.y += Math.sin(p.radialAngle) * arcOut;
      SCRATCH_VEC3.z += Math.cos(p.radialAngle * 1.3) * arcOut * 0.6;
      concentrationAlongNephron = 0;
    } else if (ph < 0.78) {
      // Stage 2: Continuous flow through Proximal Tubule -> Loop of Henle -> Distal Tubule
      const u = (ph - 0.14) / 0.64;
      refs.tubuleCurve.getPointAt(u, SCRATCH_VEC3);
      SCRATCH_VEC3.x += Math.cos(p.radialAngle + u * 12) * p.radialJitter;
      SCRATCH_VEC3.z += Math.sin(p.radialAngle + u * 12) * p.radialJitter;
      concentrationAlongNephron = u * 0.7;
    } else {
      // Stage 3: Draining downward through the Collecting Duct toward the renal pelvis
      const u = (ph - 0.78) / 0.22;
      // Map u in [0..1] from DUCT_JUNCTION_Y down to DUCT_BOTTOM_Y along ductCurve (t in [0.22..1.0])
      const ductT = lerp(0.22, 0.99, u);
      refs.ductCurve.getPointAt(ductT, SCRATCH_VEC3);
      SCRATCH_VEC3.x += Math.cos(p.radialAngle + u * 8) * p.radialJitter * 1.25;
      SCRATCH_VEC3.z += Math.sin(p.radialAngle + u * 8) * p.radialJitter * 1.25;
      concentrationAlongNephron = 0.7 + u * 0.3;
    }

    // Per-instance hue shift: bright cyan-gold when hydrated, deepening to dark concentrated amber under dehydration
    SCRATCH_COLOR.copy(_filtrateHeadColor).lerp(
      _filtrateTailColor,
      clamp01(p.ureaTintMix * 0.65 + concentrationAlongNephron * 0.45),
    );
    if (concentratedFactor > 0.05) {
      SCRATCH_COLOR.lerp(
        FILTRATE_DARK_AMBER,
        concentratedFactor * (0.45 + concentrationAlongNephron * 0.48),
      );
    }
    refs.filtrateInstancedMesh.setColorAt(i, SCRATCH_COLOR);

    const envelope = Math.sin(ph * Math.PI);
    // Slightly smaller droplets in dehydrated concentrated low-volume urine; fuller luminous droplets when hydrated
    const hydrationSize = lerp(0.76, 1.12, hydrationNorm);
    const scale =
      p.baseScale *
      hydrationSize *
      (0.45 + 0.68 * envelope) *
      (isHenleSelected || isDuctSelected ? 1.14 : 1.0);

    _dummy.position.copy(SCRATCH_VEC3);
    _dummy.quaternion.identity();
    _dummy.scale.setScalar(Math.max(0.01, scale));
    _dummy.updateMatrix();
    refs.filtrateInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.filtrateInstancedMesh.instanceMatrix.needsUpdate = true;
  if (refs.filtrateInstancedMesh.instanceColor) {
    refs.filtrateInstancedMesh.instanceColor.needsUpdate = true;
  }

  // =========================================================================
  // 5. ADH WATER CONSERVATION REABSORPTION SHIMMER (`hydrationLevel < 55`)
  // =========================================================================
  const showAdhShimmer = adhConservation > 0.02;
  refs.reabsorbInstancedMesh.visible = showAdhShimmer;

  if (showAdhShimmer) {
    refs.reabsorbMat.emissive.copy(_reabsorbColorScratch);
    refs.reabsorbMat.emissiveIntensity = isArrest
      ? 0.45
      : 1.45 + adhConservation * 1.05 + 0.35 * adhWaveA;
    refs.reabsorbMat.userData.lodBaseOpacity = clamp01(
      0.25 + adhConservation * 0.72,
    );

    const reabsorbSpeedMult = isArrest ? 0 : 0.65 + adhConservation * 0.95;

    for (let i = 0; i < refs.reabsorbData.length; i += 1) {
      const p = refs.reabsorbData[i];
      if (safeDt > 0 && !isArrest) {
        p.phase = (p.phase + p.speed * reabsorbSpeedMult * safeDt) % 1;
      }

      if (p.sourceType === 0) {
        refs.tubuleCurve.getPointAt(p.sourceParam, _vecC);
      } else {
        refs.ductCurve.getPointAt(p.sourceParam, _vecC);
      }

      // Water droplets diffuse outward from the tubule/collecting duct wall back toward interstitial capillaries
      const outR = 0.008 + smoothstep(0, 1, p.phase) * p.outDist;
      SCRATCH_VEC3.set(
        _vecC.x + Math.cos(p.outAngle) * outR,
        _vecC.y + p.phase * 0.008,
        _vecC.z + Math.sin(p.outAngle) * outR,
      );

      const env = Math.sin(p.phase * Math.PI);
      const scale = p.baseScale * env * (0.45 + adhConservation * 0.85);

      _dummy.position.copy(SCRATCH_VEC3);
      _dummy.quaternion.identity();
      _dummy.scale.setScalar(Math.max(0.0001, scale));
      _dummy.updateMatrix();
      refs.reabsorbInstancedMesh.setMatrixAt(i, _dummy.matrix);
    }
    refs.reabsorbInstancedMesh.instanceMatrix.needsUpdate = true;
  }
}
