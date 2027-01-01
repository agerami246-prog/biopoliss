import * as THREE from 'three';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';

interface HeartQualityPreset {
  latheSegments: number;
  sphereWidthSegs: number;
  sphereHeightSegs: number;
  tubeTubularSegs: number;
  tubeRadialSegs: number;
  torusRadialSegs: number;
  torusTubularSegs: number;
  cylinderRadialSegs: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, HeartQualityPreset> = {
  low: {
    latheSegments: 18,
    sphereWidthSegs: 14,
    sphereHeightSegs: 12,
    tubeTubularSegs: 14,
    tubeRadialSegs: 6,
    torusRadialSegs: 6,
    torusTubularSegs: 18,
    cylinderRadialSegs: 12,
  },
  medium: {
    latheSegments: 28,
    sphereWidthSegs: 22,
    sphereHeightSegs: 18,
    tubeTubularSegs: 24,
    tubeRadialSegs: 9,
    torusRadialSegs: 9,
    torusTubularSegs: 28,
    cylinderRadialSegs: 18,
  },
  high: {
    latheSegments: 40,
    sphereWidthSegs: 32,
    sphereHeightSegs: 24,
    tubeTubularSegs: 34,
    tubeRadialSegs: 12,
    torusRadialSegs: 12,
    torusTubularSegs: 40,
    cylinderRadialSegs: 24,
  },
};

const MALE_HEART_POS = new THREE.Vector3(0.022, 1.262, 0.024);
const FEMALE_HEART_POS = new THREE.Vector3(0.019, 1.222, 0.02);
// Scale 4-chambered heart down by ~38% so it fits realistically inside the thoracic cavity (closed-fist size)
const ANATOMICAL_HEART_BASE_SCALE = 0.62;
// Natural anatomical cardiac axis tilt so ventricular apex points downward and to anatomical left (+X) into the cardiac notch
const ANATOMICAL_APEX_TILT_Z = 0.19;
const ANATOMICAL_APEX_PITCH_X = 0.05;

// Base & highlight colors (pre-allocated for zero-GC updates)
const SELECTION_CYAN_COLOR = new THREE.Color('#22d3ee');
const SELECTION_EMERALD_COLOR = new THREE.Color('#10b981');
const SELECTION_GLOW_COLOR = new THREE.Color()
  .copy(SELECTION_CYAN_COLOR)
  .lerp(SELECTION_EMERALD_COLOR, 0.35);
const LUB_CLOSURE_FLASH_COLOR = new THREE.Color('#38bdf8');
const DUB_CLOSURE_FLASH_COLOR = new THREE.Color('#34d399');
const HYPOXIC_CHAMBER_BASE_COLOR = new THREE.Color('#6b184b');
const HYPOXIC_CHAMBER_EMISSIVE_COLOR = new THREE.Color('#4a0e3b');

const ANTERIOR_WALL_TARGET_OPACITY = 0.84;

type HighlightKey =
  | 'right_atrium'
  | 'right_ventricle'
  | 'left_atrium'
  | 'left_ventricle'
  | 'heart_valves'
  | 'aortic_arch'
  | 'vena_cava_veins'
  | 'heart';

interface HighlightMaterialEntry {
  material: THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial;
  baseColor: THREE.Color;
  baseEmissive: THREE.Color;
  baseEmissiveIntensity: number;
  pulseBoost: number;
}

interface ValveLeafletRef {
  mesh: THREE.Mesh;
  angle: number;
  baseOffset: number;
  baseY: number;
}

interface ValveUnitRefs {
  group: THREE.Group;
  ringMesh: THREE.Mesh;
  leaflets: ValveLeafletRef[];
  ringRadius: number;
}

interface HeartMesoRefs {
  elapsed: number;
  initialized: boolean;
  cutawayOpacity: number;
  visualHypoxia: number;
  avFlash: number;
  semilunarFlash: number;
  heartPulseGroup: THREE.Group;
  posteriorHullMesh: THREE.Mesh;
  septumGroup: THREE.Group;
  rightAtriumGroup: THREE.Group;
  leftAtriumGroup: THREE.Group;
  rightVentricleGroup: THREE.Group;
  leftVentricleGroup: THREE.Group;
  pulmonaryTrunkGroup: THREE.Group;
  anteriorWallGroup: THREE.Group;
  anteriorMaterials: THREE.Material[];
  valvesGroup: THREE.Group;
  avValves: ValveUnitRefs[];
  semilunarValves: ValveUnitRefs[];
  avRingMat: THREE.MeshPhysicalMaterial;
  avLeafletMat: THREE.MeshPhysicalMaterial;
  semilunarRingMat: THREE.MeshPhysicalMaterial;
  semilunarLeafletMat: THREE.MeshPhysicalMaterial;
  aorticArchGroup: THREE.Group;
  venaCavaGroup: THREE.Group;
  highlightGroups: Record<HighlightKey, HighlightMaterialEntry[]>;
}

const _scratchColor = new THREE.Color();
const _scratchBaseEmissive = new THREE.Color();
const _scratchEmissive = new THREE.Color();

function createHeartHullPoints(): THREE.Vector2[] {
  // Profile in XY where X = radius, Y = vertical coordinate around heart center
  // Rounded atrial/ventricular base at top, muscular bulge in middle, tapered apex at bottom
  return [
    new THREE.Vector2(0.0, -0.118),
    new THREE.Vector2(0.024, -0.112),
    new THREE.Vector2(0.052, -0.094),
    new THREE.Vector2(0.078, -0.064),
    new THREE.Vector2(0.096, -0.024),
    new THREE.Vector2(0.104, 0.018),
    new THREE.Vector2(0.098, 0.056),
    new THREE.Vector2(0.082, 0.084),
    new THREE.Vector2(0.052, 0.098),
    new THREE.Vector2(0.0, 0.102),
  ];
}

function shearHeartApex(geometry: THREE.BufferGeometry): void {
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Shift apex naturally toward anatomical left (+X) while keeping upper base centered
    const apexFactor = Math.max(0, 0.045 - y);
    pos.setX(i, x + apexFactor * 0.22);
  }
  pos.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
}

function createChamberMaterial(options: {
  color: string;
  emissive: string;
  emissiveIntensity: number;
  roughness: number;
  clearcoat?: number;
  sheenColor?: string;
  opacity?: number;
  side?: THREE.Side;
}): THREE.MeshPhysicalMaterial {
  const opacity = options.opacity ?? 0.96;
  const mat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(options.color),
    emissive: new THREE.Color(options.emissive),
    emissiveIntensity: options.emissiveIntensity,
    roughness: options.roughness,
    metalness: 0.06,
    clearcoat: options.clearcoat ?? 0.72,
    clearcoatRoughness: 0.22,
    sheen: 0.45,
    sheenRoughness: 0.4,
    sheenColor: new THREE.Color(options.sheenColor ?? '#fda4af'),
    transparent: true,
    opacity,
    depthWrite: true,
    side: options.side ?? THREE.FrontSide,
  });
  mat.userData = { lodBaseOpacity: opacity, lodSolidDepthWrite: true };
  return mat;
}

function registerHighlightEntry(
  map: Record<HighlightKey, HighlightMaterialEntry[]>,
  key: HighlightKey,
  material: THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial,
  pulseBoost: number,
): void {
  map[key].push({
    material,
    baseColor: material.color.clone(),
    baseEmissive: material.emissive.clone(),
    baseEmissiveIntensity: material.emissiveIntensity,
    pulseBoost,
  });
}

function createTube(
  points: THREE.Vector3[],
  tubularSegments: number,
  radius: number,
  radialSegments: number,
): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
}

function buildValveUnit(
  preset: HeartQualityPreset,
  name: string,
  ringRadius: number,
  tubeRadius: number,
  leafletCount: 2 | 3,
  ringMat: THREE.MeshPhysicalMaterial,
  leafletMat: THREE.MeshPhysicalMaterial,
): ValveUnitRefs {
  const valve = new THREE.Group();
  valve.name = name;
  valve.userData.anatomyId = 'heart_valves';

  const annulusGeo = new THREE.TorusGeometry(
    ringRadius,
    tubeRadius,
    preset.torusRadialSegs,
    preset.torusTubularSegs,
  );
  const annulusMesh = new THREE.Mesh(annulusGeo, ringMat);
  annulusMesh.name = `${name}_Ring`;
  annulusMesh.userData.anatomyId = 'heart_valves';
  annulusMesh.rotation.x = Math.PI / 2;
  valve.add(annulusMesh);

  const leafletGeo = new THREE.SphereGeometry(
    ringRadius * 0.62,
    Math.max(8, Math.floor(preset.sphereWidthSegs * 0.5)),
    Math.max(6, Math.floor(preset.sphereHeightSegs * 0.5)),
  );
  leafletGeo.scale(1.0, 0.24, 0.78);

  const leaflets: ValveLeafletRef[] = [];
  for (let i = 0; i < leafletCount; i += 1) {
    const angle = (i / leafletCount) * Math.PI * 2 + 0.35;
    const cusp = new THREE.Mesh(leafletGeo, leafletMat);
    cusp.name = `${name}_Leaflet_${i + 1}`;
    cusp.userData.anatomyId = 'heart_valves';
    const baseOffset = ringRadius * 0.42;
    const baseY = -tubeRadius * 0.55;
    cusp.position.set(
      Math.cos(angle) * baseOffset,
      baseY,
      Math.sin(angle) * baseOffset,
    );
    cusp.rotation.y = -angle;
    cusp.rotation.z = -0.34;
    valve.add(cusp);

    leaflets.push({
      mesh: cusp,
      angle,
      baseOffset,
      baseY,
    });
  }

  return {
    group: valve,
    ringMesh: annulusMesh,
    leaflets,
    ringRadius,
  };
}

/**
 * Phase 22 & 23 — System 4 (Circulatory — Meso Scale 3D 4-Chambered Heart with Cutaway & Lub-Dub Cardiac Cycle):
 * Builds a stylized, anatomically legible 4-chambered human heart centered at chest level
 * using pure Vanilla Three.js primitives. Includes removable anterior cutaway wall,
 * 4 clickable chambers (right/left atria & ventricles), central septum, 4 cardiac valves
 * tagged into AV (Tricuspid/Mitral) and Semilunar (Pulmonary/Aortic) valve groups,
 * aortic arch with 3 branches, vena cava, and pulmonary trunk.
 */
export function buildHeartMeso(
  quality: GraphicsQuality,
  sex: AnatomySex,
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];

  const rootGroup = new THREE.Group();
  rootGroup.name = `HeartMeso_${sex}`;
  rootGroup.position.copy(sex === 'female' ? FEMALE_HEART_POS : MALE_HEART_POS);

  const sexScaleGroup = new THREE.Group();
  sexScaleGroup.name = 'HeartMesoSexScale';
  // Scale down by ~38% to closed-fist size inside ribcage + subtle anatomical sex dimorphism
  const scaleFactor =
    (sex === 'female' ? 0.91 : 1.0) * ANATOMICAL_HEART_BASE_SCALE;
  sexScaleGroup.scale.setScalar(scaleFactor);
  // Natural slight cardiac tilt so ventricular apex points downward and toward anatomical left (+X) into the cardiac notch
  sexScaleGroup.rotation.z = ANATOMICAL_APEX_TILT_Z;
  sexScaleGroup.rotation.x = ANATOMICAL_APEX_PITCH_X;
  rootGroup.add(sexScaleGroup);

  const heartPulseGroup = new THREE.Group();
  heartPulseGroup.name = 'HeartPulseGroup';
  heartPulseGroup.userData.anatomyId = 'heart';
  sexScaleGroup.add(heartPulseGroup);

  const highlightGroups: Record<HighlightKey, HighlightMaterialEntry[]> = {
    right_atrium: [],
    right_ventricle: [],
    left_atrium: [],
    left_ventricle: [],
    heart_valves: [],
    aortic_arch: [],
    vena_cava_veins: [],
    heart: [],
  };

  // =========================================================================
  // 1. POSTERIOR OUTER MYOCARDIUM CRADLE & CENTRAL SEPTUM ('heart')
  // =========================================================================
  const posteriorShellMat = createChamberMaterial({
    color: '#7f1d1d',
    emissive: '#450a0a',
    emissiveIntensity: 0.35,
    roughness: 0.42,
    clearcoat: 0.52,
    sheenColor: '#fca5a5',
    opacity: 0.96,
    side: THREE.DoubleSide,
  });
  registerHighlightEntry(highlightGroups, 'heart', posteriorShellMat, 0.25);

  const hullPoints = createHeartHullPoints();
  // Posterior half: phiStart = PI/2, phiLength = PI -> Z <= 0
  const posteriorHullGeo = new THREE.LatheGeometry(
    hullPoints,
    preset.latheSegments,
    Math.PI * 0.5,
    Math.PI,
  );
  posteriorHullGeo.scale(1.06, 1.0, 0.86);
  shearHeartApex(posteriorHullGeo);

  const posteriorHullMesh = new THREE.Mesh(posteriorHullGeo, posteriorShellMat);
  posteriorHullMesh.name = 'PosteriorMyocardiumCradle';
  posteriorHullMesh.userData.anatomyId = 'heart';
  heartPulseGroup.add(posteriorHullMesh);

  // Sculpted cutaway rim along coronal section edge for visible myocardial depth
  const cutRimMat = createChamberMaterial({
    color: '#b91c1c',
    emissive: '#7f1d1d',
    emissiveIntensity: 0.42,
    roughness: 0.36,
    clearcoat: 0.65,
    opacity: 0.96,
  });
  registerHighlightEntry(highlightGroups, 'heart', cutRimMat, 0.28);

  const cutRimCurvePoints = [
    new THREE.Vector3(-0.088, 0.072, -0.004),
    new THREE.Vector3(-0.106, 0.015, -0.002),
    new THREE.Vector3(-0.082, -0.056, 0.002),
    new THREE.Vector3(-0.015, -0.104, 0.005),
    new THREE.Vector3(0.036, -0.116, 0.006),
    new THREE.Vector3(0.086, -0.078, 0.003),
    new THREE.Vector3(0.108, -0.014, -0.001),
    new THREE.Vector3(0.094, 0.056, -0.004),
  ];
  const cutRimGeo = createTube(
    cutRimCurvePoints,
    preset.tubeTubularSegs + 6,
    0.0085,
    preset.tubeRadialSegs,
  );
  const cutRimMesh = new THREE.Mesh(cutRimGeo, cutRimMat);
  cutRimMesh.name = 'CoronalCutRim';
  cutRimMesh.userData.anatomyId = 'heart';
  heartPulseGroup.add(cutRimMesh);

  // Central Interventricular & Interatrial Muscular Septum dividing Right (-X) & Left (+X)
  const septumMat = createChamberMaterial({
    color: '#991b1b',
    emissive: '#7f1d1d',
    emissiveIntensity: 0.48,
    roughness: 0.34,
    clearcoat: 0.68,
    opacity: 0.98,
  });
  registerHighlightEntry(highlightGroups, 'heart', septumMat, 0.32);

  const septumGroup = new THREE.Group();
  septumGroup.name = 'CardiacSeptum';
  septumGroup.userData.anatomyId = 'heart';
  heartPulseGroup.add(septumGroup);

  const interventricularSeptumGeo = new THREE.CylinderGeometry(
    0.014,
    0.011,
    0.118,
    preset.cylinderRadialSegs,
  );
  interventricularSeptumGeo.scale(0.85, 1.0, 2.35);
  const interventricularSeptum = new THREE.Mesh(
    interventricularSeptumGeo,
    septumMat,
  );
  interventricularSeptum.position.set(0.005, -0.034, -0.004);
  interventricularSeptum.rotation.z = 0.16;
  septumGroup.add(interventricularSeptum);

  const interatrialSeptumGeo = new THREE.CylinderGeometry(
    0.009,
    0.011,
    0.068,
    preset.cylinderRadialSegs,
  );
  interatrialSeptumGeo.scale(0.8, 1.0, 2.1);
  const interatrialSeptum = new THREE.Mesh(interatrialSeptumGeo, septumMat);
  interatrialSeptum.position.set(-0.002, 0.052, -0.006);
  interatrialSeptum.rotation.z = -0.04;
  septumGroup.add(interatrialSeptum);

  // =========================================================================
  // 2. FOUR DISTINCT INTERNAL CHAMBERS (All clickable via userData.anatomyId)
  // =========================================================================

  // A. RIGHT ATRIUM ('right_atrium') — Anatomical Right (-X), Upper, Venous Blue-Crimson
  const rightAtriumGroup = new THREE.Group();
  rightAtriumGroup.name = 'RightAtriumGroup';
  rightAtriumGroup.userData.anatomyId = 'right_atrium';
  rightAtriumGroup.userData.chamberRole = 'atrium';
  heartPulseGroup.add(rightAtriumGroup);

  const raOuterMat = createChamberMaterial({
    color: '#312e81',
    emissive: '#4c1d95',
    emissiveIntensity: 0.52,
    roughness: 0.32,
    clearcoat: 0.72,
    sheenColor: '#93c5fd',
  });
  const raCavityMat = createChamberMaterial({
    color: '#1e3a8a',
    emissive: '#3b82f6',
    emissiveIntensity: 0.68,
    roughness: 0.25,
    clearcoat: 0.82,
    sheenColor: '#bfdbfe',
    side: THREE.DoubleSide,
  });
  registerHighlightEntry(highlightGroups, 'right_atrium', raOuterMat, 0.25);
  registerHighlightEntry(highlightGroups, 'right_atrium', raCavityMat, 0.42);

  // Outer venous atrial cup + auricle appendage
  const raShellGeo = new THREE.SphereGeometry(
    0.044,
    preset.sphereWidthSegs,
    preset.sphereHeightSegs,
    Math.PI * 0.45,
    Math.PI * 1.1,
  );
  raShellGeo.scale(1.06, 1.08, 0.88);
  const raShellMesh = new THREE.Mesh(raShellGeo, raOuterMat);
  raShellMesh.position.set(-0.052, 0.054, 0.002);
  rightAtriumGroup.add(raShellMesh);

  // Exposed cutaway venous lumen (clickable interior face)
  const raLumenGeo = new THREE.SphereGeometry(
    0.036,
    preset.sphereWidthSegs,
    preset.sphereHeightSegs,
  );
  raLumenGeo.scale(0.95, 0.98, 0.52);
  const raLumenMesh = new THREE.Mesh(raLumenGeo, raCavityMat);
  raLumenMesh.position.set(-0.049, 0.054, 0.005);
  rightAtriumGroup.add(raLumenMesh);

  // Right Auricle (pectinate appendage)
  const raAuricleGeo = new THREE.SphereGeometry(
    0.022,
    Math.max(10, Math.floor(preset.sphereWidthSegs * 0.65)),
    Math.max(8, Math.floor(preset.sphereHeightSegs * 0.65)),
  );
  raAuricleGeo.scale(1.15, 0.78, 0.75);
  const raAuricle = new THREE.Mesh(raAuricleGeo, raOuterMat);
  raAuricle.position.set(-0.072, 0.076, 0.016);
  raAuricle.rotation.z = -0.35;
  rightAtriumGroup.add(raAuricle);

  // B. RIGHT VENTRICLE ('right_ventricle') — Anatomical Right (-X), Lower, Thinner Wall
  const rightVentricleGroup = new THREE.Group();
  rightVentricleGroup.name = 'RightVentricleGroup';
  rightVentricleGroup.userData.anatomyId = 'right_ventricle';
  rightVentricleGroup.userData.chamberRole = 'ventricle';
  heartPulseGroup.add(rightVentricleGroup);

  const rvWallMat = createChamberMaterial({
    color: '#6b214f',
    emissive: '#4c1d57',
    emissiveIntensity: 0.45,
    roughness: 0.34,
    clearcoat: 0.68,
    sheenColor: '#c4b5fd',
  });
  const rvCavityMat = createChamberMaterial({
    color: '#1d4ed8',
    emissive: '#4338ca',
    emissiveIntensity: 0.72,
    roughness: 0.26,
    clearcoat: 0.8,
    sheenColor: '#93c5fd',
    side: THREE.DoubleSide,
  });
  registerHighlightEntry(highlightGroups, 'right_ventricle', rvWallMat, 0.34);
  registerHighlightEntry(highlightGroups, 'right_ventricle', rvCavityMat, 0.52);

  // Thinner right ventricular myocardial wall profile (Lathe posterior cup)
  const rvWallPoints = [
    new THREE.Vector2(0.0, -0.052),
    new THREE.Vector2(0.026, -0.044),
    new THREE.Vector2(0.043, -0.015),
    new THREE.Vector2(0.046, 0.022),
    new THREE.Vector2(0.038, 0.048),
  ];
  const rvWallGeo = new THREE.LatheGeometry(
    rvWallPoints,
    Math.max(12, Math.floor(preset.latheSegments * 0.75)),
    Math.PI * 0.5,
    Math.PI,
  );
  rvWallGeo.scale(1.04, 1.0, 0.85);
  const rvWallMesh = new THREE.Mesh(rvWallGeo, rvWallMat);
  rvWallMesh.position.set(-0.043, -0.032, 0.008);
  rvWallMesh.rotation.z = 0.24;
  rightVentricleGroup.add(rvWallMesh);

  // Inner venous blood lumen of Right Ventricle (crescent cavity)
  const rvCavityGeo = new THREE.CylinderGeometry(
    0.034,
    0.016,
    0.078,
    preset.cylinderRadialSegs,
  );
  rvCavityGeo.scale(0.95, 1.0, 0.52);
  const rvCavityMesh = new THREE.Mesh(rvCavityGeo, rvCavityMat);
  rvCavityMesh.position.set(-0.038, -0.03, 0.01);
  rvCavityMesh.rotation.z = 0.26;
  rightVentricleGroup.add(rvCavityMesh);

  // Thin cut-wall myocardial crescent rim around Right Ventricle (0.0042 vs LV 0.0126 = exact 3:1 LV:RV ratio)
  const rvMyoRimGeo = createTube(
    [
      new THREE.Vector3(-0.018, 0.004, 0.01),
      new THREE.Vector3(-0.026, -0.036, 0.012),
      new THREE.Vector3(-0.044, -0.068, 0.011),
      new THREE.Vector3(-0.068, -0.048, 0.009),
      new THREE.Vector3(-0.072, -0.008, 0.006),
    ],
    Math.max(10, Math.floor(preset.tubeTubularSegs * 0.85)),
    0.0042,
    preset.tubeRadialSegs,
  );
  const rvMyoRimMesh = new THREE.Mesh(rvMyoRimGeo, rvWallMat);
  rvMyoRimMesh.name = 'RightVentricleThinWallRim';
  rvMyoRimMesh.userData.wallThicknessRatioToLv = 1 / 3;
  rightVentricleGroup.add(rvMyoRimMesh);

  // Pulmonary Trunk emerging from Right Ventricle outflow tract & bifurcating
  const pulmonaryTrunkGroup = new THREE.Group();
  pulmonaryTrunkGroup.name = 'PulmonaryTrunkGroup';
  pulmonaryTrunkGroup.userData.anatomyId = 'right_ventricle';
  rightVentricleGroup.add(pulmonaryTrunkGroup);

  const pulmTrunkMat = createChamberMaterial({
    color: '#2563eb',
    emissive: '#1e40af',
    emissiveIntensity: 0.58,
    roughness: 0.28,
    clearcoat: 0.76,
    sheenColor: '#93c5fd',
  });
  registerHighlightEntry(highlightGroups, 'right_ventricle', pulmTrunkMat, 0.4);

  const pulmMainGeo = createTube(
    [
      new THREE.Vector3(-0.022, 0.024, 0.022),
      new THREE.Vector3(-0.016, 0.056, 0.03),
      new THREE.Vector3(-0.004, 0.095, 0.022),
      new THREE.Vector3(0.006, 0.106, -0.004),
    ],
    preset.tubeTubularSegs,
    0.0165,
    preset.tubeRadialSegs,
  );
  const pulmMainMesh = new THREE.Mesh(pulmMainGeo, pulmTrunkMat);
  pulmMainMesh.name = 'PulmonaryTrunk';
  pulmonaryTrunkGroup.add(pulmMainMesh);

  // Left & Right Pulmonary Artery bifurcation branches under the aortic arch
  const leftPulmArtGeo = createTube(
    [
      new THREE.Vector3(0.005, 0.105, -0.004),
      new THREE.Vector3(0.038, 0.106, -0.014),
      new THREE.Vector3(0.078, 0.102, -0.022),
    ],
    Math.max(8, Math.floor(preset.tubeTubularSegs * 0.7)),
    0.0115,
    preset.tubeRadialSegs,
  );
  const rightPulmArtGeo = createTube(
    [
      new THREE.Vector3(0.004, 0.104, -0.005),
      new THREE.Vector3(-0.036, 0.101, -0.018),
      new THREE.Vector3(-0.082, 0.096, -0.026),
    ],
    Math.max(8, Math.floor(preset.tubeTubularSegs * 0.7)),
    0.0115,
    preset.tubeRadialSegs,
  );
  pulmonaryTrunkGroup.add(
    new THREE.Mesh(leftPulmArtGeo, pulmTrunkMat),
    new THREE.Mesh(rightPulmArtGeo, pulmTrunkMat),
  );

  // C. LEFT ATRIUM ('left_atrium') — Anatomical Left (+X), Upper, Oxygenated Crimson
  const leftAtriumGroup = new THREE.Group();
  leftAtriumGroup.name = 'LeftAtriumGroup';
  leftAtriumGroup.userData.anatomyId = 'left_atrium';
  leftAtriumGroup.userData.chamberRole = 'atrium';
  heartPulseGroup.add(leftAtriumGroup);

  const laOuterMat = createChamberMaterial({
    color: '#be123c',
    emissive: '#9f1239',
    emissiveIntensity: 0.56,
    roughness: 0.3,
    clearcoat: 0.74,
    sheenColor: '#fda4af',
  });
  const laCavityMat = createChamberMaterial({
    color: '#ef4444',
    emissive: '#dc2626',
    emissiveIntensity: 0.78,
    roughness: 0.24,
    clearcoat: 0.85,
    sheenColor: '#fecdd3',
    side: THREE.DoubleSide,
  });
  registerHighlightEntry(highlightGroups, 'left_atrium', laOuterMat, 0.28);
  registerHighlightEntry(highlightGroups, 'left_atrium', laCavityMat, 0.44);

  const laShellGeo = new THREE.SphereGeometry(
    0.041,
    preset.sphereWidthSegs,
    preset.sphereHeightSegs,
    Math.PI * 0.45,
    Math.PI * 1.1,
  );
  laShellGeo.scale(1.04, 1.02, 0.86);
  const laShellMesh = new THREE.Mesh(laShellGeo, laOuterMat);
  laShellMesh.position.set(0.048, 0.056, -0.008);
  leftAtriumGroup.add(laShellMesh);

  const laLumenGeo = new THREE.SphereGeometry(
    0.033,
    preset.sphereWidthSegs,
    preset.sphereHeightSegs,
  );
  laLumenGeo.scale(0.95, 0.94, 0.52);
  const laLumenMesh = new THREE.Mesh(laLumenGeo, laCavityMat);
  laLumenMesh.position.set(0.046, 0.056, -0.004);
  leftAtriumGroup.add(laLumenMesh);

  // 4 Pulmonary Veins entering Left Atrium with oxygenated blood
  const pvPositions: Array<[THREE.Vector3, THREE.Vector3]> = [
    [new THREE.Vector3(0.072, 0.074, -0.016), new THREE.Vector3(0.106, 0.084, -0.024)],
    [new THREE.Vector3(0.072, 0.048, -0.018), new THREE.Vector3(0.104, 0.048, -0.028)],
    [new THREE.Vector3(0.022, 0.074, -0.026), new THREE.Vector3(-0.016, 0.078, -0.046)],
    [new THREE.Vector3(0.022, 0.05, -0.026), new THREE.Vector3(-0.014, 0.052, -0.046)],
  ];
  for (let i = 0; i < pvPositions.length; i += 1) {
    const [pStart, pEnd] = pvPositions[i];
    const pvGeo = createTube(
      [pStart, pEnd],
      Math.max(6, Math.floor(preset.tubeTubularSegs * 0.45)),
      0.0075,
      preset.tubeRadialSegs,
    );
    const pvMesh = new THREE.Mesh(pvGeo, laOuterMat);
    pvMesh.name = `PulmonaryVein_${i}`;
    leftAtriumGroup.add(pvMesh);
  }

  // D. LEFT VENTRICLE ('left_ventricle') — Thickest Muscular Chamber & Cardiac Apex
  const leftVentricleGroup = new THREE.Group();
  leftVentricleGroup.name = 'LeftVentricleGroup';
  leftVentricleGroup.userData.anatomyId = 'left_ventricle';
  leftVentricleGroup.userData.chamberRole = 'ventricle';
  heartPulseGroup.add(leftVentricleGroup);

  const lvThickWallMat = createChamberMaterial({
    color: '#991b1b',
    emissive: '#7f1d1d',
    emissiveIntensity: 0.52,
    roughness: 0.34,
    clearcoat: 0.68,
    sheenColor: '#fca5a5',
  });
  const lvCavityMat = createChamberMaterial({
    color: '#f43f5e',
    emissive: '#e11d48',
    emissiveIntensity: 0.88,
    roughness: 0.22,
    clearcoat: 0.88,
    sheenColor: '#ffe4e6',
    side: THREE.DoubleSide,
  });
  registerHighlightEntry(highlightGroups, 'left_ventricle', lvThickWallMat, 0.36);
  registerHighlightEntry(highlightGroups, 'left_ventricle', lvCavityMat, 0.62);

  // Noticeably thick outer muscular cup forming the cardiac apex (+X)
  const lvWallPoints = [
    new THREE.Vector2(0.0, -0.072),
    new THREE.Vector2(0.024, -0.064),
    new THREE.Vector2(0.046, -0.036),
    new THREE.Vector2(0.056, 0.005),
    new THREE.Vector2(0.054, 0.042),
    new THREE.Vector2(0.044, 0.06),
  ];
  const lvThickWallGeo = new THREE.LatheGeometry(
    lvWallPoints,
    Math.max(14, Math.floor(preset.latheSegments * 0.85)),
    Math.PI * 0.46,
    Math.PI * 1.08,
  );
  lvThickWallGeo.scale(1.06, 1.0, 0.94);
  const lvWallMesh = new THREE.Mesh(lvThickWallGeo, lvThickWallMat);
  lvWallMesh.position.set(0.044, -0.042, 0.004);
  lvWallMesh.rotation.z = 0.22;
  leftVentricleGroup.add(lvWallMesh);

  // Thick cut-wall myocardial crescent rim around Left Ventricle to highlight wall thickness
  const lvMyoRimGeo = createTube(
    [
      new THREE.Vector3(0.018, 0.008, 0.009),
      new THREE.Vector3(0.024, -0.046, 0.011),
      new THREE.Vector3(0.042, -0.102, 0.018),
      new THREE.Vector3(0.074, -0.076, 0.012),
      new THREE.Vector3(0.091, -0.026, 0.006),
      new THREE.Vector3(0.084, 0.016, 0.002),
    ],
    preset.tubeTubularSegs,
    0.0126,
    preset.tubeRadialSegs,
  );
  const lvMyoRimMesh = new THREE.Mesh(lvMyoRimGeo, lvThickWallMat);
  lvMyoRimMesh.name = 'LeftVentricleThickWallRim';
  leftVentricleGroup.add(lvMyoRimMesh);

  // Oxygenated crimson Left Ventricle internal cavity (smaller lumen relative to thick wall)
  const lvCavityGeo = new THREE.CylinderGeometry(
    0.026,
    0.011,
    0.082,
    preset.cylinderRadialSegs,
  );
  lvCavityGeo.scale(0.92, 1.0, 0.56);
  const lvCavityMesh = new THREE.Mesh(lvCavityGeo, lvCavityMat);
  lvCavityMesh.position.set(0.047, -0.034, 0.008);
  lvCavityMesh.rotation.z = 0.24;
  leftVentricleGroup.add(lvCavityMesh);

  // =========================================================================
  // 3. FOUR CARDIAC VALVES ('heart_valves') — AV & Semilunar Leaflet Pairs
  // =========================================================================
  const valvesGroup = new THREE.Group();
  valvesGroup.name = 'CardiacValvesGroup';
  valvesGroup.userData.anatomyId = 'heart_valves';
  heartPulseGroup.add(valvesGroup);

  // Separate material instances for AV (Tricuspid/Mitral) & Semilunar (Pulmonary/Aortic)
  // so Lub (S1) and Dub (S2) closure flashes light up their respective valve pair cleanly.
  const avRingMat = createChamberMaterial({
    color: '#e0f2fe',
    emissive: '#06b6d4',
    emissiveIntensity: 0.45,
    roughness: 0.22,
    clearcoat: 0.92,
    sheenColor: '#cffafe',
    opacity: 0.98,
  });
  const avLeafletMat = createChamberMaterial({
    color: '#f8fafc',
    emissive: '#22d3ee',
    emissiveIntensity: 0.55,
    roughness: 0.18,
    clearcoat: 0.95,
    sheenColor: '#a5f3fc',
    opacity: 0.96,
    side: THREE.DoubleSide,
  });

  const semilunarRingMat = createChamberMaterial({
    color: '#ecfdf5',
    emissive: '#10b981',
    emissiveIntensity: 0.45,
    roughness: 0.22,
    clearcoat: 0.92,
    sheenColor: '#a7f3d0',
    opacity: 0.98,
  });
  const semilunarLeafletMat = createChamberMaterial({
    color: '#f8fafc',
    emissive: '#14b8a6',
    emissiveIntensity: 0.55,
    roughness: 0.18,
    clearcoat: 0.95,
    sheenColor: '#99f6e4',
    opacity: 0.96,
    side: THREE.DoubleSide,
  });

  registerHighlightEntry(highlightGroups, 'heart_valves', avRingMat, 0.35);
  registerHighlightEntry(highlightGroups, 'heart_valves', avLeafletMat, 0.45);
  registerHighlightEntry(highlightGroups, 'heart_valves', semilunarRingMat, 0.35);
  registerHighlightEntry(highlightGroups, 'heart_valves', semilunarLeafletMat, 0.45);

  // 1) Tricuspid Valve (AV — Right Atrium -> Right Ventricle)
  const tricuspidValve = buildValveUnit(
    preset,
    'TricuspidValve_AV',
    0.019,
    0.0036,
    3,
    avRingMat,
    avLeafletMat,
  );
  tricuspidValve.group.position.set(-0.046, 0.012, 0.011);
  tricuspidValve.group.rotation.z = 0.18;
  tricuspidValve.group.rotation.x = 0.15;
  valvesGroup.add(tricuspidValve.group);

  // 2) Mitral (Bicuspid) Valve (AV — Left Atrium -> Left Ventricle)
  const mitralValve = buildValveUnit(
    preset,
    'MitralValve_AV',
    0.018,
    0.0036,
    2,
    avRingMat,
    avLeafletMat,
  );
  mitralValve.group.position.set(0.045, 0.016, 0.005);
  mitralValve.group.rotation.z = -0.14;
  mitralValve.group.rotation.x = 0.12;
  valvesGroup.add(mitralValve.group);

  // 3) Pulmonary Semilunar Valve (Right Ventricle -> Pulmonary Trunk)
  const pulmonaryValve = buildValveUnit(
    preset,
    'PulmonaryValve_Semilunar',
    0.014,
    0.0032,
    3,
    semilunarRingMat,
    semilunarLeafletMat,
  );
  pulmonaryValve.group.position.set(-0.018, 0.041, 0.028);
  pulmonaryValve.group.rotation.z = -0.18;
  pulmonaryValve.group.rotation.x = -0.18;
  valvesGroup.add(pulmonaryValve.group);

  // 4) Aortic Semilunar Valve (Left Ventricle -> Ascending Aorta)
  const aorticValve = buildValveUnit(
    preset,
    'AorticValve_Semilunar',
    0.0145,
    0.0032,
    3,
    semilunarRingMat,
    semilunarLeafletMat,
  );
  aorticValve.group.position.set(0.016, 0.036, 0.011);
  aorticValve.group.rotation.z = 0.16;
  aorticValve.group.rotation.x = 0.08;
  valvesGroup.add(aorticValve.group);

  // =========================================================================
  // 4. GREAT VESSELS: AORTIC ARCH ('aortic_arch') & VENA CAVA ('vena_cava_veins')
  // =========================================================================
  const aorticArchGroup = new THREE.Group();
  aorticArchGroup.name = 'AorticArchGroup';
  aorticArchGroup.userData.anatomyId = 'aortic_arch';
  heartPulseGroup.add(aorticArchGroup);

  const aortaMat = createChamberMaterial({
    color: '#ef4444',
    emissive: '#b91c1c',
    emissiveIntensity: 0.62,
    roughness: 0.24,
    clearcoat: 0.85,
    sheenColor: '#fecaca',
  });
  registerHighlightEntry(highlightGroups, 'aortic_arch', aortaMat, 0.55);

  // Ascending Aorta -> High Arch Crest -> Descending Thoracic Aorta
  const aortaMainGeo = createTube(
    [
      new THREE.Vector3(0.016, 0.034, 0.011),
      new THREE.Vector3(0.025, 0.082, 0.018),
      new THREE.Vector3(0.022, 0.128, 0.012),
      new THREE.Vector3(0.002, 0.15, -0.006),
      new THREE.Vector3(-0.022, 0.136, -0.034),
      new THREE.Vector3(-0.024, 0.082, -0.056),
      new THREE.Vector3(-0.016, -0.095, -0.062),
    ],
    preset.tubeTubularSegs + 10,
    0.019,
    preset.tubeRadialSegs,
  );
  aorticArchGroup.add(new THREE.Mesh(aortaMainGeo, aortaMat));

  // 3 Upper Arterial Branches from Aortic Arch:
  // 1) Brachiocephalic Trunk (anatomical right)
  // 2) Left Common Carotid Artery
  // 3) Left Subclavian Artery (anatomical left)
  const archBranches: Array<{ pts: THREE.Vector3[]; radius: number }> = [
    {
      pts: [
        new THREE.Vector3(0.015, 0.136, 0.008),
        new THREE.Vector3(-0.008, 0.168, 0.01),
        new THREE.Vector3(-0.026, 0.194, 0.01),
      ],
      radius: 0.0095,
    },
    {
      pts: [
        new THREE.Vector3(0.003, 0.148, -0.004),
        new THREE.Vector3(0.006, 0.178, -0.003),
        new THREE.Vector3(0.01, 0.202, -0.002),
      ],
      radius: 0.0075,
    },
    {
      pts: [
        new THREE.Vector3(-0.014, 0.141, -0.022),
        new THREE.Vector3(0.018, 0.172, -0.022),
        new THREE.Vector3(0.044, 0.19, -0.024),
      ],
      radius: 0.0078,
    },
  ];

  for (let i = 0; i < archBranches.length; i += 1) {
    const branch = archBranches[i];
    const branchGeo = createTube(
      branch.pts,
      Math.max(8, Math.floor(preset.tubeTubularSegs * 0.55)),
      branch.radius,
      preset.tubeRadialSegs,
    );
    aorticArchGroup.add(new THREE.Mesh(branchGeo, aortaMat));
  }

  // Superior & Inferior Vena Cava (Sapphire-Blue) entering Right Atrium
  const venaCavaGroup = new THREE.Group();
  venaCavaGroup.name = 'HeartVenaCavaGroup';
  venaCavaGroup.userData.anatomyId = 'vena_cava_veins';
  heartPulseGroup.add(venaCavaGroup);

  const venaCavaMat = createChamberMaterial({
    color: '#2563eb',
    emissive: '#1d4ed8',
    emissiveIntensity: 0.55,
    roughness: 0.28,
    clearcoat: 0.74,
    sheenColor: '#93c5fd',
  });
  registerHighlightEntry(highlightGroups, 'vena_cava_veins', venaCavaMat, 0.18);

  const svcGeo = createTube(
    [
      new THREE.Vector3(-0.056, 0.182, 0.004),
      new THREE.Vector3(-0.056, 0.132, 0.006),
      new THREE.Vector3(-0.054, 0.082, 0.003),
    ],
    Math.max(8, Math.floor(preset.tubeTubularSegs * 0.65)),
    0.016,
    preset.tubeRadialSegs,
  );
  const ivcGeo = createTube(
    [
      new THREE.Vector3(-0.054, 0.032, -0.008),
      new THREE.Vector3(-0.056, -0.036, -0.018),
      new THREE.Vector3(-0.054, -0.108, -0.024),
    ],
    Math.max(8, Math.floor(preset.tubeTubularSegs * 0.65)),
    0.017,
    preset.tubeRadialSegs,
  );
  venaCavaGroup.add(
    new THREE.Mesh(svcGeo, venaCavaMat),
    new THREE.Mesh(ivcGeo, venaCavaMat),
  );

  // =========================================================================
  // 5. REMOVABLE ANTERIOR CUTAWAY WALL (name = 'anteriorWall')
  // =========================================================================
  const anteriorWallGroup = new THREE.Group();
  anteriorWallGroup.name = 'anteriorWall';
  anteriorWallGroup.userData.anatomyId = 'heart';
  heartPulseGroup.add(anteriorWallGroup);

  const anteriorWallMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#b91c1c'),
    emissive: new THREE.Color('#7f1d1d'),
    emissiveIntensity: 0.42,
    roughness: 0.28,
    metalness: 0.06,
    clearcoat: 0.85,
    clearcoatRoughness: 0.18,
    sheen: 0.5,
    sheenRoughness: 0.35,
    sheenColor: new THREE.Color('#fda4af'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  anteriorWallMat.userData = { lodBaseOpacity: 0 };

  // Anterior half: phiStart = -PI/2, phiLength = PI -> Z >= 0
  const anteriorHullGeo = new THREE.LatheGeometry(
    hullPoints,
    preset.latheSegments,
    -Math.PI * 0.5,
    Math.PI,
  );
  anteriorHullGeo.scale(1.075, 1.01, 0.88);
  shearHeartApex(anteriorHullGeo);

  const anteriorHullMesh = new THREE.Mesh(anteriorHullGeo, anteriorWallMat);
  anteriorHullMesh.name = 'AnteriorMyocardiumCap';
  anteriorHullMesh.renderOrder = 3;
  anteriorWallGroup.add(anteriorHullMesh);

  // Epicardial Anterior Interventricular Coronary Artery (LAD) on the outer cap
  const coronaryMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ef4444'),
    emissive: new THREE.Color('#dc2626'),
    emissiveIntensity: 0.65,
    roughness: 0.24,
    clearcoat: 0.82,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  coronaryMat.userData = { lodBaseOpacity: 0 };

  const ladCoronaryGeo = createTube(
    [
      new THREE.Vector3(-0.008, 0.042, 0.078),
      new THREE.Vector3(0.006, 0.004, 0.092),
      new THREE.Vector3(0.022, -0.046, 0.079),
      new THREE.Vector3(0.036, -0.092, 0.046),
    ],
    Math.max(10, Math.floor(preset.tubeTubularSegs * 0.7)),
    0.0048,
    Math.max(6, preset.tubeRadialSegs - 1),
  );
  const ladMesh = new THREE.Mesh(ladCoronaryGeo, coronaryMat);
  ladMesh.name = 'AnteriorCoronaryArtery';
  ladMesh.renderOrder = 4;
  anteriorWallGroup.add(ladMesh);

  const rcaCoronaryGeo = createTube(
    [
      new THREE.Vector3(-0.038, 0.034, 0.072),
      new THREE.Vector3(-0.074, 0.004, 0.056),
      new THREE.Vector3(-0.068, -0.046, 0.048),
    ],
    Math.max(8, Math.floor(preset.tubeTubularSegs * 0.55)),
    0.004,
    Math.max(6, preset.tubeRadialSegs - 1),
  );
  const rcaMesh = new THREE.Mesh(rcaCoronaryGeo, coronaryMat);
  rcaMesh.name = 'RightMarginalCoronaryArtery';
  rcaMesh.renderOrder = 4;
  anteriorWallGroup.add(rcaMesh);

  const refs: HeartMesoRefs = {
    elapsed: 0,
    initialized: false,
    cutawayOpacity: 0,
    visualHypoxia: 0,
    avFlash: 0,
    semilunarFlash: 0,
    heartPulseGroup,
    posteriorHullMesh,
    septumGroup,
    rightAtriumGroup,
    leftAtriumGroup,
    rightVentricleGroup,
    leftVentricleGroup,
    pulmonaryTrunkGroup,
    anteriorWallGroup,
    anteriorMaterials: [anteriorWallMat, coronaryMat],
    valvesGroup,
    avValves: [tricuspidValve, mitralValve],
    semilunarValves: [pulmonaryValve, aorticValve],
    avRingMat,
    avLeafletMat,
    semilunarRingMat,
    semilunarLeafletMat,
    aorticArchGroup,
    venaCavaGroup,
    highlightGroups,
  };
  rootGroup.userData.heartMesoRefs = refs;

  return rootGroup;
}

const HIGHLIGHT_KEYS: readonly HighlightKey[] = [
  'right_atrium',
  'right_ventricle',
  'left_atrium',
  'left_ventricle',
  'heart_valves',
  'aortic_arch',
  'vena_cava_veins',
  'heart',
];

function animateValveLeaflets(
  valves: ValveUnitRefs[],
  openAmount: number,
  isAvValve: boolean,
): void {
  // When openAmount === 1: leaflets swing open into the flow stream and part radially.
  // When openAmount === 0: leaflets snap together horizontally across the valve ring orifice.
  const openTilt = isAvValve ? -1.12 : 1.08;
  const closedTilt = isAvValve ? -0.12 : 0.12;
  const tiltZ = closedTilt + (openTilt - closedTilt) * openAmount;

  // Radial parting when open vs tight coaptation when snapped shut
  const radialFactor = 0.68 + 0.52 * openAmount;
  const axialShift = (isAvValve ? -1 : 1) * openAmount * 0.0038;

  for (let v = 0; v < valves.length; v += 1) {
    const unit = valves[v];
    const ringBoost = 1 + openAmount * 0.045;
    unit.ringMesh.scale.set(ringBoost, ringBoost, 1);

    for (let i = 0; i < unit.leaflets.length; i += 1) {
      const leaflet = unit.leaflets[i];
      const r = leaflet.baseOffset * radialFactor;
      leaflet.mesh.position.set(
        Math.cos(leaflet.angle) * r,
        leaflet.baseY + axialShift,
        Math.sin(leaflet.angle) * r,
      );
      leaflet.mesh.rotation.z = tiltZ;
    }
  }
}

/**
 * Phase 23 — Per-frame Meso heart update with Two-Stage Lub-Dub Cardiac Cycle Biomechanics:
 * - Smoothly toggles/fades `anteriorWall` based on `heartCutaway`
 * - Stage 1 (Atrial Systole): `right_atrium` & `left_atrium` contract inward (`atrialContraction`)
 *   while ventricles gently distend with end-diastolic filling.
 * - Stage 2 (Ventricular Systole — Lub): `right_ventricle` & `left_ventricle` contract powerfully
 *   with upward apex lift/torsion while `aortic_arch` & `pulmonaryTrunk` expand with the systolic surge.
 * - Valve Alternation (Lub / Dub): Tricuspid & Mitral (AV) leaflets snap shut on Lub (`avValvesOpen`)
 *   and open in diastole; Pulmonary & Aortic (Semilunar) leaflets open during ventricular ejection
 *   (`semilunarValvesOpen`) and snap shut on Dub with a crisp emissive closure flash.
 * - Highlights whichever chamber, valve, or vessel matches `selectedAnatomyId`. Zero per-frame GC.
 */
export function updateHeartMeso(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null,
  heartCutaway: boolean,
): void {
  const refs = group.userData.heartMesoRefs as HeartMesoRefs | undefined;
  if (!refs) return;

  refs.elapsed += dt;

  // 1. Smoothly show/hide anterior cutaway cap
  const targetCutawayOpacity = heartCutaway ? 0 : ANTERIOR_WALL_TARGET_OPACITY;
  if (!refs.initialized || dt <= 0) {
    refs.cutawayOpacity = targetCutawayOpacity;
    refs.initialized = true;
  } else {
    refs.cutawayOpacity = THREE.MathUtils.damp(
      refs.cutawayOpacity,
      targetCutawayOpacity,
      10.5,
      dt,
    );
  }

  const isWallVisible = refs.cutawayOpacity > 0.015;
  refs.anteriorWallGroup.visible = isWallVisible;
  for (let i = 0; i < refs.anteriorMaterials.length; i += 1) {
    const mat = refs.anteriorMaterials[i];
    mat.userData.lodBaseOpacity = isWallVisible ? refs.cutawayOpacity : 0;
  }

  // 2. Read live two-stage cardiac cycle state from physiologyEngine
  const atrialSqueeze = physiologyEngine.atrialContraction;
  const ventricularSqueeze = physiologyEngine.ventricularContraction;
  const avOpen = physiologyEngine.avValvesOpen;
  const semilunarOpen = physiologyEngine.semilunarValvesOpen;
  const soundCue = physiologyEngine.heartSoundCue;

  // Whole-organ recoil & subtle systolic apex torsion
  const globalSystolicRecoil = 1 + ventricularSqueeze * 0.025 + pulse * 0.015;
  refs.heartPulseGroup.scale.set(
    globalSystolicRecoil,
    1 + ventricularSqueeze * 0.018,
    globalSystolicRecoil,
  );
  refs.heartPulseGroup.rotation.y =
    Math.sin(refs.elapsed * 0.45) * 0.08 + ventricularSqueeze * 0.045;
  refs.heartPulseGroup.rotation.z = -ventricularSqueeze * 0.028;

  // Stage 1 — Atrial Systole: Right & Left Atria visibly squeeze inward and downward toward AV ring
  // while refilling gently during ventricular systole & diastole
  const atrialScaleXZ = 1 - atrialSqueeze * 0.165 + ventricularSqueeze * 0.035;
  const atrialScaleY = 1 - atrialSqueeze * 0.135 + ventricularSqueeze * 0.025;
  refs.rightAtriumGroup.scale.set(atrialScaleXZ, atrialScaleY, atrialScaleXZ);
  refs.leftAtriumGroup.scale.set(atrialScaleXZ, atrialScaleY, atrialScaleXZ);

  refs.rightAtriumGroup.position.set(
    atrialSqueeze * 0.0045,
    -atrialSqueeze * 0.004,
    0,
  );
  refs.leftAtriumGroup.position.set(
    -atrialSqueeze * 0.0045,
    -atrialSqueeze * 0.004,
    0,
  );

  // Stage 2 — Ventricular Systole (Lub): Right & Left Ventricles expand slightly during atrial kick
  // then contract powerfully inward & upward with apex wringing motion
  const ventricularFillExpand = atrialSqueeze * 0.055;
  const ventScaleX = 1 + ventricularFillExpand - ventricularSqueeze * 0.165;
  const ventScaleY = 1 + ventricularFillExpand * 0.7 - ventricularSqueeze * 0.115;
  const ventScaleZ = 1 + ventricularFillExpand - ventricularSqueeze * 0.15;

  refs.rightVentricleGroup.scale.set(ventScaleX, ventScaleY, ventScaleZ);
  refs.leftVentricleGroup.scale.set(ventScaleX, ventScaleY, ventScaleZ);

  // Upward apex lift & medial squeeze during ventricular ejection
  refs.rightVentricleGroup.position.set(
    ventricularSqueeze * 0.0055,
    ventricularSqueeze * 0.0065,
    ventricularSqueeze * 0.002,
  );
  refs.leftVentricleGroup.position.set(
    -ventricularSqueeze * 0.006,
    ventricularSqueeze * 0.0075,
    ventricularSqueeze * 0.0025,
  );
  refs.leftVentricleGroup.rotation.z = -ventricularSqueeze * 0.055;
  refs.rightVentricleGroup.rotation.z = ventricularSqueeze * 0.042;

  // Septum & posterior myocardium cradle follow ventricular contraction cleanly
  refs.septumGroup.scale.set(
    1 + ventricularSqueeze * 0.08,
    1 - ventricularSqueeze * 0.06,
    1 + ventricularSqueeze * 0.04,
  );
  refs.posteriorHullMesh.scale.set(
    1 - ventricularSqueeze * 0.045,
    1 - ventricularSqueeze * 0.03,
    1 - ventricularSqueeze * 0.04,
  );

  // Aortic Arch & Pulmonary Trunk systolic pressure surge (elastic Windkessel expansion)
  const arterialSurge = semilunarOpen * 0.095 + ventricularSqueeze * 0.045;
  refs.aorticArchGroup.scale.set(
    1 + arterialSurge,
    1 + arterialSurge * 0.48,
    1 + arterialSurge,
  );
  refs.pulmonaryTrunkGroup.scale.set(
    1 + arterialSurge * 0.85,
    1 + arterialSurge * 0.4,
    1 + arterialSurge * 0.85,
  );

  // Vena Cava gentle venous return pulse preceding atrial contraction
  const venousFill = (1 - atrialSqueeze) * 0.035;
  refs.venaCavaGroup.scale.set(1 + venousFill, 1, 1 + venousFill);

  // 3. Valve Alternation (Lub / Dub) leaflet kinematics & crisp closure flash
  animateValveLeaflets(refs.avValves, avOpen, true);
  animateValveLeaflets(refs.semilunarValves, semilunarOpen, false);

  const targetAvFlash = soundCue === 'lub' ? 1.0 : 0.0;
  const targetSemilunarFlash = soundCue === 'dub' ? 1.0 : 0.0;
  if (dt > 0) {
    refs.avFlash = THREE.MathUtils.damp(refs.avFlash, targetAvFlash, 18.0, dt);
    refs.semilunarFlash = THREE.MathUtils.damp(
      refs.semilunarFlash,
      targetSemilunarFlash,
      18.0,
      dt,
    );
  } else {
    refs.avFlash = targetAvFlash;
    refs.semilunarFlash = targetSemilunarFlash;
  }

  // 4. Phase 30: Coupled arterial hypoxia shift (oxygen < 90% & lungEfficiency) on left atrium, left ventricle & aortic arch
  const oxygen = physiologyEngine.oxygen;
  const lungEfficiency = physiologyEngine.lungEfficiency;
  const rawHypoxia =
    oxygen < 90 ? Math.min(1, Math.max(0, (90 - oxygen) / 14)) : 0;
  const efficiencyCouplingBoost =
    oxygen < 90 && lungEfficiency < 75
      ? Math.min(0.25, Math.max(0, ((75 - lungEfficiency) / 45) * 0.25))
      : 0;
  const targetHypoxia = Math.min(1, rawHypoxia + efficiencyCouplingBoost);
  refs.visualHypoxia =
    dt > 0
      ? THREE.MathUtils.damp(refs.visualHypoxia, targetHypoxia, 5.5, dt)
      : targetHypoxia;

  // 5. Highlight matching anatomy part with crisp cyan/emerald emissive glow + chamber contraction, valve flash & hypoxic tint
  const blend = dt > 0 ? 1 - Math.exp(-10.0 * dt) : 1;
  const wholeSystemSelected =
    selectedAnatomyId === 'circulatory' || selectedAnatomyId === 'heart';

  for (let k = 0; k < HIGHLIGHT_KEYS.length; k += 1) {
    const key = HIGHLIGHT_KEYS[k];
    const entries = refs.highlightGroups[key];
    const isDirectSelected = selectedAnatomyId === key;
    const isSystemSelected =
      wholeSystemSelected ||
      (key === 'aortic_arch' && selectedAnatomyId === 'aorta_arteries');
    const isOxygenatedArterialChamber =
      key === 'left_atrium' ||
      key === 'left_ventricle' ||
      key === 'aortic_arch';

    // Stage-specific biomechanical glow boost so contracting chambers visibly brighten
    let stageBoost = pulse * 0.5;
    if (key === 'right_atrium' || key === 'left_atrium') {
      stageBoost = atrialSqueeze * 1.15;
    } else if (key === 'right_ventricle' || key === 'left_ventricle') {
      stageBoost = ventricularSqueeze * 1.25;
    } else if (key === 'aortic_arch') {
      stageBoost = semilunarOpen * 1.1;
    }

    for (let i = 0; i < entries.length; i += 1) {
      const entry = entries[i];
      const mat = entry.material;

      const isAvMat =
        mat === refs.avRingMat || mat === refs.avLeafletMat;
      const isSemilunarMat =
        mat === refs.semilunarRingMat || mat === refs.semilunarLeafletMat;
      const valveClosureFlash = isAvMat
        ? refs.avFlash
        : isSemilunarMat
          ? refs.semilunarFlash
          : 0;

      // Shift left atrium, left ventricle, and aortic arch toward hypoxic crimson-violet when oxygen < 90%
      if (isOxygenatedArterialChamber) {
        _scratchColor
          .copy(entry.baseColor)
          .lerp(HYPOXIC_CHAMBER_BASE_COLOR, refs.visualHypoxia * 0.85);
        _scratchBaseEmissive
          .copy(entry.baseEmissive)
          .lerp(HYPOXIC_CHAMBER_EMISSIVE_COLOR, refs.visualHypoxia * 0.85);
        mat.color.lerp(_scratchColor, blend);
      } else {
        _scratchBaseEmissive.copy(entry.baseEmissive);
      }

      if (isDirectSelected) {
        _scratchEmissive
          .copy(_scratchBaseEmissive)
          .lerp(SELECTION_GLOW_COLOR, 0.88);
      } else if (valveClosureFlash > 0.05) {
        _scratchEmissive
          .copy(_scratchBaseEmissive)
          .lerp(
            isAvMat ? LUB_CLOSURE_FLASH_COLOR : DUB_CLOSURE_FLASH_COLOR,
            Math.min(1, valveClosureFlash * 0.9),
          );
      } else if (isSystemSelected && key !== 'heart') {
        _scratchEmissive
          .copy(_scratchBaseEmissive)
          .lerp(SELECTION_CYAN_COLOR, 0.34);
      } else {
        _scratchEmissive.copy(_scratchBaseEmissive);
      }

      const dynamicPulseContribution =
        stageBoost * entry.pulseBoost + valveClosureFlash * 0.95;

      const targetIntensity = isDirectSelected
        ? Math.max(1.25, entry.baseEmissiveIntensity + 0.72) +
          dynamicPulseContribution
        : isSystemSelected
          ? entry.baseEmissiveIntensity + 0.28 + dynamicPulseContribution
          : entry.baseEmissiveIntensity + dynamicPulseContribution;

      mat.emissive.lerp(_scratchEmissive, blend);
      mat.emissiveIntensity =
        dt > 0
          ? THREE.MathUtils.damp(mat.emissiveIntensity, targetIntensity, 12.0, dt)
          : targetIntensity;
    }
  }
}
