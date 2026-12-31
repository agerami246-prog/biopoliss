import * as THREE from 'three';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';
import { SCRATCH_COLOR, SCRATCH_VEC3 } from '../memoryUtils';

interface BoneMicroQualityPreset {
  lamellaRadialSegs: number;
  lamellaHeightSegs: number;
  vesselTubularSegs: number;
  vesselRadialSegs: number;
  osteocyteCount: number;
  canaliculiPerCell: number;
  calciumIonCount: number;
  capillaryRbcCount: number;
  cellSphereSegs: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, BoneMicroQualityPreset> = {
  low: {
    lamellaRadialSegs: 28,
    lamellaHeightSegs: 8,
    vesselTubularSegs: 44,
    vesselRadialSegs: 7,
    osteocyteCount: 24,
    canaliculiPerCell: 4,
    calciumIonCount: 36,
    capillaryRbcCount: 18,
    cellSphereSegs: 8,
  },
  medium: {
    lamellaRadialSegs: 42,
    lamellaHeightSegs: 12,
    vesselTubularSegs: 68,
    vesselRadialSegs: 10,
    osteocyteCount: 36,
    canaliculiPerCell: 5,
    calciumIonCount: 56,
    capillaryRbcCount: 28,
    cellSphereSegs: 10,
  },
  high: {
    lamellaRadialSegs: 56,
    lamellaHeightSegs: 16,
    vesselTubularSegs: 92,
    vesselRadialSegs: 12,
    osteocyteCount: 48,
    canaliculiPerCell: 6,
    calciumIonCount: 78,
    capillaryRbcCount: 38,
    cellSphereSegs: 12,
  },
};

const DEFAULT_FOCUS_POS = new THREE.Vector3(0, 1.15, 0);

// Concentric Calcified Bone Matrix Palette (Ivory-Pearl #e2e8f0 / #cbd5e1 with warm mineralization sheen)
const LAMELLA_IVORY_PRIMARY = new THREE.Color('#e2e8f0');
const LAMELLA_PEARL_SECONDARY = new THREE.Color('#cbd5e1');
const LAMELLA_MINERAL_SHEEN = new THREE.Color('#fef3c7');
const LAMELLA_REST_EMISSIVE = new THREE.Color('#0e7490');
const LAMELLA_RING_ACCENT = new THREE.Color('#f1f5f9');

// Pathology & Healing States
const OSTEOPOROSIS_MATRIX_COLOR = new THREE.Color('#d2c2a3');
const OSTEOPOROSIS_EMISSIVE = new THREE.Color('#78350f');
const FRACTURE_STRESS_COLOR = new THREE.Color('#fca5a5');
const FRACTURE_STRESS_EMISSIVE = new THREE.Color('#dc2626');
const HEALING_BOOST_EMISSIVE = new THREE.Color('#10b981');
const HEALING_GOLD_EMISSIVE = new THREE.Color('#f59e0b');

// Central Haversian Canal Palette (#ef4444 Capillary & #38bdf8 Nerve/Venule Filament)
const HAVERSIAN_ARTERY_COLOR = new THREE.Color('#ef4444');
const HAVERSIAN_ARTERY_EMISSIVE = new THREE.Color('#dc2626');
const HAVERSIAN_NERVE_COLOR = new THREE.Color('#38bdf8');
const HAVERSIAN_NERVE_EMISSIVE = new THREE.Color('#0284c7');

// Living Stellate Osteocytes & Canaliculi Palette (Cyan-Gold metabolic calcium signaling)
const OSTEOCYTE_CYAN = new THREE.Color('#22d3ee');
const OSTEOCYTE_GOLD = new THREE.Color('#fbbf24');
const OSTEOCYTE_HEALING_EMERALD = new THREE.Color('#34d399');
const OSTEOCYTE_STRESS_AMBER = new THREE.Color('#f97316');
const OSTEOCYTE_FRACTURE_DIM = new THREE.Color('#991b1b');
const LACUNA_DARK_CHAMBER = new THREE.Color('#334155');
const CANALICULI_GOLD_CYAN = new THREE.Color('#67e8f9');
const SELECTION_HIGHLIGHT_CYAN = new THREE.Color('#38bdf8');
const SELECTION_TINT_WHITE = new THREE.Color('#f8fafc');

// Pre-allocated module-level scratch objects (strictly zero per-frame GC allocations)
const _dummy = new THREE.Object3D();
const _branchDummy = new THREE.Object3D();
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _emissiveScratch = new THREE.Color();
const _cellColorScratch = new THREE.Color();
const _ionColorScratch = new THREE.Color();

interface OsteocyteCellData {
  ringIndex: number;
  radius: number;
  angle: number;
  y: number;
  phaseOffset: number;
  baseScale: number;
  goldMix: number;
}

interface CanaliculusBranchData {
  cellIndex: number;
  midX: number;
  midY: number;
  midZ: number;
  length: number;
  qx: number;
  qy: number;
  qz: number;
  qw: number;
  phaseOffset: number;
}

interface CalciumIonData {
  angle: number;
  y: number;
  innerRadius: number;
  outerRadius: number;
  phase: number;
  speed: number;
  direction: 1 | -1;
  baseScale: number;
  goldMix: number;
}

interface CapillaryRbcData {
  phase: number;
  speed: number;
  radialOffset: number;
  radialAngle: number;
  baseScale: number;
}

interface BoneMicroRefs {
  elapsed: number;
  visualOsteoporosis: number;
  visualFracture: number;
  visualHealingBoost: number;
  microRoot: THREE.Group;
  haversianCoreGroup: THREE.Group;
  arteryCurve: THREE.CatmullRomCurve3;
  lamellaPrimaryMat: THREE.MeshPhysicalMaterial;
  lamellaSecondaryMat: THREE.MeshPhysicalMaterial;
  lamellaRingCapMat: THREE.MeshStandardMaterial;
  cementLineMat: THREE.MeshStandardMaterial;
  arteryMat: THREE.MeshPhysicalMaterial;
  nerveFilamentMat: THREE.MeshPhysicalMaterial;
  lacunaMat: THREE.MeshStandardMaterial;
  osteocyteInstancedMesh: THREE.InstancedMesh;
  osteocyteMat: THREE.MeshStandardMaterial;
  osteocyteData: OsteocyteCellData[];
  canaliculiInstancedMesh: THREE.InstancedMesh;
  canaliculiMat: THREE.MeshStandardMaterial;
  canaliculiData: CanaliculusBranchData[];
  calciumIonInstancedMesh: THREE.InstancedMesh;
  calciumIonMat: THREE.MeshStandardMaterial;
  calciumIonData: CalciumIonData[];
  capillaryRbcInstancedMesh: THREE.InstancedMesh;
  capillaryRbcMat: THREE.MeshStandardMaterial;
  capillaryRbcData: CapillaryRbcData[];
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Stamps `anatomyId` and `systemId: 'skeletal'` across an Object3D subtree.
 */
function stampBoneMicroAnatomyId(
  object: THREE.Object3D,
  anatomyId: string,
  renderOrder: number,
): void {
  object.userData = {
    ...object.userData,
    anatomyId,
    systemId: 'skeletal',
  };
  object.traverse((child) => {
    child.userData = {
      ...child.userData,
      anatomyId,
      systemId: 'skeletal',
    };
    if (child instanceof THREE.Mesh) {
      child.renderOrder = renderOrder;
    }
  });
}

/**
 * Builds an open cutaway cylindrical sleeve (with inner wall, outer wall, top annular ring,
 * and longitudinal cutaway end-caps) representing a single concentric Haversian lamella ring.
 */
function buildCutawayLamellaLayer(
  innerR: number,
  outerR: number,
  bottomY: number,
  topY: number,
  thetaStart: number,
  thetaLength: number,
  radialSegs: number,
  wallMat: THREE.Material,
  capMat: THREE.Material,
  layerIndex: number,
): THREE.Group {
  const layerGroup = new THREE.Group();
  layerGroup.name = `OsteonLamellaLayer_${layerIndex}`;
  const height = topY - bottomY;
  const centerY = (topY + bottomY) * 0.5;

  // Outer cylindrical arc
  const outerGeo = new THREE.CylinderGeometry(
    outerR,
    outerR,
    height,
    radialSegs,
    1,
    true,
    thetaStart,
    thetaLength,
  );
  const outerMesh = new THREE.Mesh(outerGeo, wallMat);
  outerMesh.position.y = centerY;
  layerGroup.add(outerMesh);

  // Inner cylindrical arc
  const innerGeo = new THREE.CylinderGeometry(
    innerR,
    innerR,
    height,
    Math.max(16, Math.floor(radialSegs * 0.85)),
    1,
    true,
    thetaStart,
    thetaLength,
  );
  const innerMesh = new THREE.Mesh(innerGeo, wallMat);
  innerMesh.position.y = centerY;
  layerGroup.add(innerMesh);

  // Top concentric Haversian ring cap (terrace step)
  const topRingGeo = new THREE.RingGeometry(
    innerR,
    outerR,
    radialSegs,
    1,
    thetaStart,
    thetaLength,
  );
  topRingGeo.rotateX(-Math.PI / 2);
  // RingGeometry theta runs counter-clockwise in XY; align with CylinderGeometry theta around Y
  topRingGeo.rotateY(Math.PI / 2);
  const topRingMesh = new THREE.Mesh(topRingGeo, capMat);
  topRingMesh.position.y = topY;
  layerGroup.add(topRingMesh);

  // Bottom ring cap
  const bottomRingGeo = topRingGeo.clone();
  const bottomRingMesh = new THREE.Mesh(bottomRingGeo, capMat);
  bottomRingMesh.position.y = bottomY;
  layerGroup.add(bottomRingMesh);

  // Two radial cutaway wall planes closing the wedge at thetaStart and thetaStart + thetaLength
  const thickness = outerR - innerR;
  const midR = (innerR + outerR) * 0.5;
  const cutPlaneGeo = new THREE.PlaneGeometry(thickness, height);

  for (let sideIdx = 0; sideIdx < 2; sideIdx += 1) {
    const theta = sideIdx === 0 ? thetaStart : thetaStart + thetaLength;
    const cutMesh = new THREE.Mesh(cutPlaneGeo, capMat);
    cutMesh.position.set(
      Math.sin(theta) * midR,
      centerY,
      Math.cos(theta) * midR,
    );
    cutMesh.rotation.y = theta + Math.PI / 2;
    layerGroup.add(cutMesh);
  }

  return layerGroup;
}

/**
 * Procedural Bone Tissue Micro Scene (Osteon / Haversian System & Osteocytes):
 * 1. Concentric Osteon Lamellae (`userData.anatomyId = 'osteocyte'`):
 *    Sculpted tiered cutaway cylinders & concentric Haversian rings of translucent ivory-pearl
 *    calcified bone matrix (`#e2e8f0` / `#cbd5e1` with warm mineralization sheen).
 * 2. Central Haversian Canal:
 *    Delicate central arterial capillary (`#ef4444`) & nerve/venule filament (`#38bdf8`) running
 *    cleanly through the core with pulsing blood cells and a transverse Volkmann's canal branch.
 * 3. Living Osteocytes & Canaliculi (`InstancedMesh`):
 *    Glowing cyan-gold stellate bone cells nestled in lacunae between concentric lamellae with
 *    spider-like radiating canaliculi and live calcium signaling ions that react to fracture,
 *    osteoporosis, and osteoblast/calcium healing boost.
 */
export function buildBoneMicro(
  quality: GraphicsQuality,
  sex: AnatomySex = 'male',
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];

  const rootGroup = new THREE.Group();
  rootGroup.name = `BoneMicro_${sex}`;
  rootGroup.position.copy(DEFAULT_FOCUS_POS);
  rootGroup.userData = { systemId: 'skeletal', anatomyId: 'osteocyte' };

  const microRoot = new THREE.Group();
  microRoot.name = 'HaversianOsteonHeroRoot';
  // Tilt slightly toward the viewer so both the concentric top lamellae rings and front cutaway canal are clearly visible
  microRoot.rotation.set(0.34, -0.18, 0.04);
  microRoot.userData = {
    isDynamic: true,
    systemId: 'skeletal',
    anatomyId: 'osteocyte',
  };
  rootGroup.add(microRoot);

  // =========================================================================
  // 1. CONCENTRIC OSTEON LAMELLAE (`userData.anatomyId = 'osteocyte'`)
  // =========================================================================
  const osteonMatrixGroup = new THREE.Group();
  osteonMatrixGroup.name = 'ConcentricOsteonLamellaeGroup';
  microRoot.add(osteonMatrixGroup);

  const lamellaPrimaryMat = new THREE.MeshPhysicalMaterial({
    color: LAMELLA_IVORY_PRIMARY.clone(),
    emissive: LAMELLA_REST_EMISSIVE.clone(),
    emissiveIntensity: 0.22,
    roughness: 0.26,
    metalness: 0.04,
    clearcoat: 0.65,
    clearcoatRoughness: 0.2,
    sheen: 0.72,
    sheenRoughness: 0.3,
    sheenColor: LAMELLA_MINERAL_SHEEN.clone(),
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  lamellaPrimaryMat.userData = {
    lodBaseOpacity: 0.56,
    lodSolidDepthWrite: false,
  };

  const lamellaSecondaryMat = new THREE.MeshPhysicalMaterial({
    color: LAMELLA_PEARL_SECONDARY.clone(),
    emissive: LAMELLA_REST_EMISSIVE.clone(),
    emissiveIntensity: 0.18,
    roughness: 0.34,
    metalness: 0.04,
    clearcoat: 0.5,
    clearcoatRoughness: 0.25,
    sheen: 0.65,
    sheenRoughness: 0.34,
    sheenColor: LAMELLA_MINERAL_SHEEN.clone(),
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  lamellaSecondaryMat.userData = {
    lodBaseOpacity: 0.48,
    lodSolidDepthWrite: false,
  };

  const lamellaRingCapMat = new THREE.MeshStandardMaterial({
    color: LAMELLA_RING_ACCENT.clone(),
    emissive: LAMELLA_REST_EMISSIVE.clone(),
    emissiveIntensity: 0.35,
    roughness: 0.24,
    metalness: 0.06,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  lamellaRingCapMat.userData = {
    lodBaseOpacity: 0.72,
    lodSolidDepthWrite: false,
  };

  const cementLineMat = new THREE.MeshStandardMaterial({
    color: LAMELLA_MINERAL_SHEEN.clone(),
    emissive: OSTEOCYTE_CYAN.clone(),
    emissiveIntensity: 0.62,
    roughness: 0.2,
    metalness: 0.08,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  cementLineMat.userData = {
    lodBaseOpacity: 0.78,
    lodSolidDepthWrite: false,
  };

  // 4 Telescoping Concentric Haversian Lamellae Rings (stepped higher toward the center like a classic histological cutaway)
  // Front-facing cutaway window around theta = 0 (-52° to +52° open, 256° wrapped)
  const thetaStart = 0.29 * Math.PI;
  const thetaLength = 1.42 * Math.PI;

  const lamellaSpecs: Array<{
    innerR: number;
    outerR: number;
    bottomY: number;
    topY: number;
  }> = [
    { innerR: 0.022, outerR: 0.038, bottomY: -0.084, topY: 0.084 },
    { innerR: 0.039, outerR: 0.056, bottomY: -0.084, topY: 0.064 },
    { innerR: 0.057, outerR: 0.074, bottomY: -0.084, topY: 0.044 },
    { innerR: 0.075, outerR: 0.092, bottomY: -0.084, topY: 0.024 },
  ];

  for (let i = 0; i < lamellaSpecs.length; i += 1) {
    const spec = lamellaSpecs[i];
    const wallMat = i % 2 === 0 ? lamellaPrimaryMat : lamellaSecondaryMat;
    const layerMeshGroup = buildCutawayLamellaLayer(
      spec.innerR,
      spec.outerR,
      spec.bottomY,
      spec.topY,
      thetaStart,
      thetaLength,
      preset.lamellaRadialSegs,
      wallMat,
      lamellaRingCapMat,
      i,
    );
    osteonMatrixGroup.add(layerMeshGroup);

    // Luminous concentric Haversian cement line rim at the top of each stepped lamella
    const rimRadius = (spec.innerR + spec.outerR) * 0.5;
    const rimGeo = new THREE.TorusGeometry(
      rimRadius,
      0.0011,
      6,
      preset.lamellaRadialSegs,
      thetaLength,
    );
    rimGeo.rotateX(Math.PI / 2);
    // Align TorusGeometry arc with CylinderGeometry thetaStart
    rimGeo.rotateY(thetaStart - Math.PI / 2);
    const rimMesh = new THREE.Mesh(rimGeo, cementLineMat);
    rimMesh.name = `HaversianConcentricRingRim_${i}`;
    rimMesh.position.y = spec.topY + 0.0006;
    osteonMatrixGroup.add(rimMesh);
  }

  stampBoneMicroAnatomyId(osteonMatrixGroup, 'osteocyte', 3);

  // =========================================================================
  // 2. CENTRAL HAVERSIAN CANAL (Capillary #ef4444 & Nerve Filament #38bdf8)
  // =========================================================================
  const haversianCoreGroup = new THREE.Group();
  haversianCoreGroup.name = 'CentralHaversianCanalGroup';
  haversianCoreGroup.userData = { isDynamic: true };
  microRoot.add(haversianCoreGroup);

  // 2A. Central Haversian Arterial Capillary (#ef4444)
  const arteryPoints: THREE.Vector3[] = [];
  const canalSteps = 14;
  for (let i = 0; i <= canalSteps; i += 1) {
    const u = i / canalSteps;
    const y = lerp(-0.098, 0.098, u);
    const twist = u * Math.PI * 2.2;
    arteryPoints.push(
      new THREE.Vector3(
        -0.0042 + Math.cos(twist) * 0.0022,
        y,
        0.002 + Math.sin(twist) * 0.0022,
      ),
    );
  }
  const arteryCurve = new THREE.CatmullRomCurve3(arteryPoints);
  const arteryGeo = new THREE.TubeGeometry(
    arteryCurve,
    preset.vesselTubularSegs,
    0.0054,
    preset.vesselRadialSegs,
    false,
  );
  const arteryMat = new THREE.MeshPhysicalMaterial({
    color: HAVERSIAN_ARTERY_COLOR.clone(),
    emissive: HAVERSIAN_ARTERY_EMISSIVE.clone(),
    emissiveIntensity: 0.95,
    roughness: 0.2,
    metalness: 0.05,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14,
    transparent: true,
    opacity: 0.95,
    depthWrite: true,
  });
  arteryMat.userData = { lodBaseOpacity: 0.95, lodSolidDepthWrite: true };

  const arteryMesh = new THREE.Mesh(arteryGeo, arteryMat);
  arteryMesh.name = 'HaversianCentralCapillary';
  haversianCoreGroup.add(arteryMesh);

  // Transverse Volkmann's Perforating Canal capillary branch linking adjacent osteons
  const volkmannCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.004, -0.018, 0.002),
    new THREE.Vector3(-0.036, -0.022, -0.014),
    new THREE.Vector3(-0.068, -0.028, -0.026),
    new THREE.Vector3(-0.096, -0.032, -0.034),
  ]);
  const volkmannGeo = new THREE.TubeGeometry(
    volkmannCurve,
    24,
    0.0036,
    preset.vesselRadialSegs,
    false,
  );
  const volkmannMesh = new THREE.Mesh(volkmannGeo, arteryMat);
  volkmannMesh.name = 'VolkmannsPerforatingCanalVessel';
  haversianCoreGroup.add(volkmannMesh);

  // 2B. Delicate Haversian Nerve & Venous Filament (#38bdf8)
  const nervePoints: THREE.Vector3[] = [];
  for (let i = 0; i <= canalSteps; i += 1) {
    const u = i / canalSteps;
    const y = lerp(-0.098, 0.098, u);
    const twist = u * Math.PI * 2.6 + Math.PI * 0.75;
    nervePoints.push(
      new THREE.Vector3(
        0.0048 + Math.cos(twist) * 0.0028,
        y,
        -0.0015 + Math.sin(twist) * 0.0028,
      ),
    );
  }
  const nerveCurve = new THREE.CatmullRomCurve3(nervePoints);
  const nerveGeo = new THREE.TubeGeometry(
    nerveCurve,
    preset.vesselTubularSegs,
    0.0032,
    preset.vesselRadialSegs,
    false,
  );
  const nerveFilamentMat = new THREE.MeshPhysicalMaterial({
    color: HAVERSIAN_NERVE_COLOR.clone(),
    emissive: HAVERSIAN_NERVE_EMISSIVE.clone(),
    emissiveIntensity: 1.15,
    roughness: 0.18,
    metalness: 0.06,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.94,
    depthWrite: true,
  });
  nerveFilamentMat.userData = { lodBaseOpacity: 0.94, lodSolidDepthWrite: true };

  const nerveMesh = new THREE.Mesh(nerveGeo, nerveFilamentMat);
  nerveMesh.name = 'HaversianCentralNerveFilament';
  haversianCoreGroup.add(nerveMesh);

  stampBoneMicroAnatomyId(haversianCoreGroup, 'osteocyte', 4);

  // 2C. Pulsing Capillary Red Blood Cells inside Central Haversian Canal (`InstancedMesh`)
  const rbcGeo = new THREE.SphereGeometry(
    0.0032,
    preset.cellSphereSegs,
    preset.cellSphereSegs,
  );
  rbcGeo.scale(1.15, 0.65, 1.15);

  const capillaryRbcMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: HAVERSIAN_ARTERY_COLOR.clone(),
    emissiveIntensity: 1.4,
    roughness: 0.18,
    metalness: 0.04,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
  });
  capillaryRbcMat.userData = { lodBaseOpacity: 0.95, lodSolidDepthWrite: false };

  const capillaryRbcInstancedMesh = new THREE.InstancedMesh(
    rbcGeo,
    capillaryRbcMat,
    preset.capillaryRbcCount,
  );
  capillaryRbcInstancedMesh.name = 'HaversianCapillaryRbcMesh';
  capillaryRbcInstancedMesh.userData = {
    anatomyId: 'osteocyte',
    systemId: 'skeletal',
    isDynamic: true,
  };
  capillaryRbcInstancedMesh.frustumCulled = false;
  capillaryRbcInstancedMesh.renderOrder = 5;

  const capillaryRbcData: CapillaryRbcData[] = [];
  for (let i = 0; i < preset.capillaryRbcCount; i += 1) {
    capillaryRbcData.push({
      phase: (i / preset.capillaryRbcCount) % 1,
      speed: 0.28 + (((i * 29) % 100) / 100) * 0.12,
      radialOffset: (((i * 37) % 100) / 100) * 0.0014,
      radialAngle: (i * 2.39996) % (Math.PI * 2),
      baseScale: 0.82 + (((i * 19) % 100) / 100) * 0.32,
    });
    SCRATCH_COLOR.copy(HAVERSIAN_ARTERY_COLOR).lerp(
      HAVERSIAN_ARTERY_EMISSIVE,
      (i % 3) * 0.25,
    );
    capillaryRbcInstancedMesh.setColorAt(i, SCRATCH_COLOR);
    _dummy.position.set(0, 0, 0);
    _dummy.scale.setScalar(0.9);
    _dummy.updateMatrix();
    capillaryRbcInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  capillaryRbcInstancedMesh.instanceMatrix.needsUpdate = true;
  if (capillaryRbcInstancedMesh.instanceColor) {
    capillaryRbcInstancedMesh.instanceColor.needsUpdate = true;
  }
  capillaryRbcInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.15,
  );
  microRoot.add(capillaryRbcInstancedMesh);

  // =========================================================================
  // 3. LIVING OSTEOCYTES IN LACUNAE & RADIATING CANALICULI (`InstancedMesh`)
  // =========================================================================
  // 3A. Lacunae Chambers (oval pockets between concentric lamellae rings)
  const lacunaGeo = new THREE.SphereGeometry(
    0.0052,
    preset.cellSphereSegs,
    preset.cellSphereSegs,
  );
  lacunaGeo.scale(1.42, 0.62, 0.92);

  const lacunaMat = new THREE.MeshStandardMaterial({
    color: LACUNA_DARK_CHAMBER.clone(),
    emissive: new THREE.Color('#0f172a'),
    emissiveIntensity: 0.45,
    roughness: 0.45,
    metalness: 0.08,
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
  });
  lacunaMat.userData = { lodBaseOpacity: 0.76, lodSolidDepthWrite: false };

  const lacunaInstancedMesh = new THREE.InstancedMesh(
    lacunaGeo,
    lacunaMat,
    preset.osteocyteCount,
  );
  lacunaInstancedMesh.name = 'OsteocyteLacunaeChambersMesh';
  lacunaInstancedMesh.userData = {
    anatomyId: 'osteocyte',
    systemId: 'skeletal',
  };
  lacunaInstancedMesh.frustumCulled = false;
  lacunaInstancedMesh.renderOrder = 5;

  // 3B. Glowing Cyan-Gold Stellate Osteocyte Somas
  const osteocyteSomaGeo = new THREE.SphereGeometry(
    0.0038,
    preset.cellSphereSegs,
    preset.cellSphereSegs,
  );
  osteocyteSomaGeo.scale(1.32, 0.7, 0.9);

  const osteocyteMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: OSTEOCYTE_CYAN.clone(),
    emissiveIntensity: 1.55,
    roughness: 0.16,
    metalness: 0.06,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
  });
  osteocyteMat.userData = { lodBaseOpacity: 0.96, lodSolidDepthWrite: false };

  const osteocyteInstancedMesh = new THREE.InstancedMesh(
    osteocyteSomaGeo,
    osteocyteMat,
    preset.osteocyteCount,
  );
  osteocyteInstancedMesh.name = 'LivingOsteocytesInstancedMesh';
  osteocyteInstancedMesh.userData = {
    anatomyId: 'osteocyte',
    systemId: 'skeletal',
    isDynamic: true,
  };
  osteocyteInstancedMesh.frustumCulled = false;
  osteocyteInstancedMesh.renderOrder = 6;

  // 3C. Spider-Like Radiating Canaliculi Dendrites (`InstancedMesh`)
  const totalCanaliculi = preset.osteocyteCount * preset.canaliculiPerCell;
  const canaliculusGeo = new THREE.CylinderGeometry(0.00055, 0.00032, 1, 5, 1);

  const canaliculiMat = new THREE.MeshStandardMaterial({
    color: CANALICULI_GOLD_CYAN.clone(),
    emissive: OSTEOCYTE_CYAN.clone(),
    emissiveIntensity: 1.25,
    roughness: 0.2,
    metalness: 0.05,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
  });
  canaliculiMat.userData = { lodBaseOpacity: 0.86, lodSolidDepthWrite: false };

  const canaliculiInstancedMesh = new THREE.InstancedMesh(
    canaliculusGeo,
    canaliculiMat,
    totalCanaliculi,
  );
  canaliculiInstancedMesh.name = 'OsteocyteCanaliculiNetworkMesh';
  canaliculiInstancedMesh.userData = {
    anatomyId: 'osteocyte',
    systemId: 'skeletal',
    isDynamic: true,
  };
  canaliculiInstancedMesh.frustumCulled = false;
  canaliculiInstancedMesh.renderOrder = 6;

  const osteocyteData: OsteocyteCellData[] = [];
  const canaliculiData: CanaliculusBranchData[] = [];

  // Place osteocytes in concentric rings at the lamellae interfaces and on the terraced top steps
  const ringRadii = [0.031, 0.048, 0.065, 0.083];
  const ringTopYs = [0.084, 0.064, 0.044, 0.024];

  let branchCursor = 0;
  for (let i = 0; i < preset.osteocyteCount; i += 1) {
    const ringIndex = i % ringRadii.length;
    const radius = ringRadii[ringIndex];
    const maxTopY = ringTopYs[ringIndex];

    // Distribute angles strictly inside the 256-degree cutaway arc [thetaStart + 0.12 .. thetaStart + thetaLength - 0.12]
    const angleFrac =
      ((Math.floor(i / ringRadii.length) + 0.5) /
        Math.ceil(preset.osteocyteCount / ringRadii.length) +
        ringIndex * 0.17) %
      1;
    const angle =
      thetaStart + 0.12 + angleFrac * (thetaLength - 0.24);

    // Place a third of the cells right on the stepped top cross-section rings and the rest throughout the cutaway walls
    const isTopTerraceCell = i % 3 === 0;
    const y = isTopTerraceCell
      ? maxTopY + 0.0012
      : lerp(-0.072, maxTopY - 0.008, ((i * 37) % 100) / 100);

    const goldMix = ((i * 43) % 100) / 100;
    const baseScale = 0.88 + (((i * 23) % 100) / 100) * 0.28;
    const phaseOffset = (i * 1.37) % (Math.PI * 2);

    osteocyteData.push({
      ringIndex,
      radius,
      angle,
      y,
      phaseOffset,
      baseScale,
      goldMix,
    });

    const cx = Math.sin(angle) * radius;
    const cz = Math.cos(angle) * radius;

    // Orient lacuna tangentially along the concentric lamella ring
    _dummy.position.set(cx, y, cz);
    _dummy.rotation.set(0, angle, 0);
    _dummy.scale.setScalar(baseScale * 1.08);
    _dummy.updateMatrix();
    lacunaInstancedMesh.setMatrixAt(i, _dummy.matrix);

    _dummy.scale.setScalar(baseScale);
    _dummy.updateMatrix();
    osteocyteInstancedMesh.setMatrixAt(i, _dummy.matrix);

    SCRATCH_COLOR.copy(OSTEOCYTE_CYAN).lerp(OSTEOCYTE_GOLD, goldMix);
    osteocyteInstancedMesh.setColorAt(i, SCRATCH_COLOR);

    // Build spider-like radiating canaliculi processes connecting inward toward Haversian canal,
    // outward toward adjacent lamellae, and tangentially toward neighboring osteocytes
    for (let b = 0; b < preset.canaliculiPerCell; b += 1) {
      const bAngle =
        (b / preset.canaliculiPerCell) * Math.PI * 2 + (i % 2) * 0.45;
      const radialDir = Math.cos(bAngle);
      const tangentDir = Math.sin(bAngle);
      const vertSlope = ((b % 3) - 1) * 0.28;

      const branchLen = 0.013 + ((b + i) % 3) * 0.0035;

      // Compute outward/inward + tangential direction in world osteon space
      const radX = Math.sin(angle);
      const radZ = Math.cos(angle);
      const tanX = Math.cos(angle);
      const tanZ = -Math.sin(angle);

      _vecA
        .set(
          radX * radialDir + tanX * tangentDir * 0.85,
          vertSlope,
          radZ * radialDir + tanZ * tangentDir * 0.85,
        )
        .normalize();

      _vecB.set(cx, y, cz).addScaledVector(_vecA, branchLen * 0.5);
      _quat.setFromUnitVectors(_upAxis, _vecA);

      canaliculiData.push({
        cellIndex: i,
        midX: _vecB.x,
        midY: _vecB.y,
        midZ: _vecB.z,
        length: branchLen,
        qx: _quat.x,
        qy: _quat.y,
        qz: _quat.z,
        qw: _quat.w,
        phaseOffset: phaseOffset + b * 0.7,
      });

      _branchDummy.position.copy(_vecB);
      _branchDummy.quaternion.copy(_quat);
      _branchDummy.scale.set(1, branchLen, 1);
      _branchDummy.updateMatrix();
      canaliculiInstancedMesh.setMatrixAt(branchCursor, _branchDummy.matrix);

      SCRATCH_COLOR.copy(OSTEOCYTE_CYAN).lerp(
        OSTEOCYTE_GOLD,
        (goldMix + b * 0.2) % 1,
      );
      canaliculiInstancedMesh.setColorAt(branchCursor, SCRATCH_COLOR);
      branchCursor += 1;
    }
  }

  lacunaInstancedMesh.instanceMatrix.needsUpdate = true;
  lacunaInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.16,
  );

  osteocyteInstancedMesh.instanceMatrix.needsUpdate = true;
  if (osteocyteInstancedMesh.instanceColor) {
    osteocyteInstancedMesh.instanceColor.needsUpdate = true;
  }
  osteocyteInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.16,
  );

  canaliculiInstancedMesh.instanceMatrix.needsUpdate = true;
  if (canaliculiInstancedMesh.instanceColor) {
    canaliculiInstancedMesh.instanceColor.needsUpdate = true;
  }
  canaliculiInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.16,
  );

  microRoot.add(
    lacunaInstancedMesh,
    osteocyteInstancedMesh,
    canaliculiInstancedMesh,
  );

  // 3D. Metabolic Calcium (Ca²⁺) Signaling Ions streaming along Canaliculi (`InstancedMesh`)
  const calciumIonGeo = new THREE.SphereGeometry(
    0.0019,
    Math.max(6, preset.cellSphereSegs - 2),
    Math.max(6, preset.cellSphereSegs - 2),
  );
  const calciumIonMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: OSTEOCYTE_GOLD.clone(),
    emissiveIntensity: 1.85,
    roughness: 0.12,
    metalness: 0.04,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  calciumIonMat.userData = { lodBaseOpacity: 0.92, lodSolidDepthWrite: false };

  const calciumIonInstancedMesh = new THREE.InstancedMesh(
    calciumIonGeo,
    calciumIonMat,
    preset.calciumIonCount,
  );
  calciumIonInstancedMesh.name = 'OsteocyteCalciumSignalingIonsMesh';
  calciumIonInstancedMesh.userData = {
    anatomyId: 'osteocyte',
    systemId: 'skeletal',
    isDynamic: true,
  };
  calciumIonInstancedMesh.frustumCulled = false;
  calciumIonInstancedMesh.renderOrder = 7;

  const calciumIonData: CalciumIonData[] = [];
  for (let i = 0; i < preset.calciumIonCount; i += 1) {
    const angleFrac = ((i * 31) % 100) / 100;
    const angle = thetaStart + 0.08 + angleFrac * (thetaLength - 0.16);
    const y = lerp(-0.075, 0.075, ((i * 53) % 100) / 100);
    const goldMix = ((i * 47) % 100) / 100;

    calciumIonData.push({
      angle,
      y,
      innerRadius: 0.014,
      outerRadius: 0.088,
      phase: (i / preset.calciumIonCount) % 1,
      speed: 0.34 + (((i * 29) % 100) / 100) * 0.22,
      direction: i % 2 === 0 ? 1 : -1,
      baseScale: 0.72 + (((i * 19) % 100) / 100) * 0.42,
      goldMix,
    });

    SCRATCH_COLOR.copy(OSTEOCYTE_CYAN).lerp(OSTEOCYTE_GOLD, goldMix);
    calciumIonInstancedMesh.setColorAt(i, SCRATCH_COLOR);

    _dummy.position.set(Math.sin(angle) * 0.04, y, Math.cos(angle) * 0.04);
    _dummy.scale.setScalar(0.8);
    _dummy.updateMatrix();
    calciumIonInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  calciumIonInstancedMesh.instanceMatrix.needsUpdate = true;
  if (calciumIonInstancedMesh.instanceColor) {
    calciumIonInstancedMesh.instanceColor.needsUpdate = true;
  }
  calciumIonInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.16,
  );
  microRoot.add(calciumIonInstancedMesh);

  const refs: BoneMicroRefs = {
    elapsed: 0,
    visualOsteoporosis: 0,
    visualFracture: 0,
    visualHealingBoost: 0,
    microRoot,
    haversianCoreGroup,
    arteryCurve,
    lamellaPrimaryMat,
    lamellaSecondaryMat,
    lamellaRingCapMat,
    cementLineMat,
    arteryMat,
    nerveFilamentMat,
    lacunaMat,
    osteocyteInstancedMesh,
    osteocyteMat,
    osteocyteData,
    canaliculiInstancedMesh,
    canaliculiMat,
    canaliculiData,
    calciumIonInstancedMesh,
    calciumIonMat,
    calciumIonData,
    capillaryRbcInstancedMesh,
    capillaryRbcMat,
    capillaryRbcData,
  };

  rootGroup.userData.boneMicroRefs = refs;

  updateBoneMicro(rootGroup, 0, 0, null);

  return rootGroup;
}

/**
 * Per-frame update for the Bone Tissue Micro Scene (strictly zero per-frame allocations):
 * - Updates concentric calcified bone lamellae translucency & mineralization sheen in response
 *   to `physiologyEngine.boneDensity` (osteoporosis), `fractureSeverity` (fracture stress),
 *   and `isBoneHealingBoosted` (calcium / osteoblast boost).
 * - Pulses the Central Haversian Canal capillary & nerve filament and streams red blood cells.
 * - Pulses living stellate osteocytes, canaliculi dendrites, and calcium signaling ions.
 */
export function updateBoneMicro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null = null,
): void {
  const refs = group.userData.boneMicroRefs as BoneMicroRefs | undefined;
  if (!refs) return;

  const safeDt = dt > 0 ? Math.min(dt, 0.1) : 0;

  const isArrest =
    physiologyEngine.ecgRhythm === 'arrest' ||
    physiologyEngine.status === 'arrest' ||
    physiologyEngine.bpm <= 0;

  const effectivePulse = isArrest ? 0 : pulse;
  const rawBoneDensity = physiologyEngine.boneDensity;
  const rawFractureSeverity = physiologyEngine.fractureSeverity;
  const isHealingBoosted = physiologyEngine.isBoneHealingBoosted;

  const targetOsteoporosis =
    rawBoneDensity < 80 ? clamp01((80 - rawBoneDensity) / 35) : 0;
  const targetFracture = clamp01(rawFractureSeverity / 85);
  const targetBoost = isHealingBoosted ? 1 : 0;

  if (safeDt > 0) {
    refs.visualOsteoporosis = THREE.MathUtils.damp(
      refs.visualOsteoporosis,
      targetOsteoporosis,
      5.5,
      safeDt,
    );
    refs.visualFracture = THREE.MathUtils.damp(
      refs.visualFracture,
      targetFracture,
      5.5,
      safeDt,
    );
    refs.visualHealingBoost = THREE.MathUtils.damp(
      refs.visualHealingBoost,
      targetBoost,
      6.0,
      safeDt,
    );
  } else {
    refs.visualOsteoporosis = targetOsteoporosis;
    refs.visualFracture = targetFracture;
    refs.visualHealingBoost = targetBoost;
  }

  const osteo = refs.visualOsteoporosis;
  const fracture = refs.visualFracture;
  const boost = refs.visualHealingBoost;
  const stressLevel = Math.max(fracture, osteo * 0.75);

  if (!isArrest) {
    refs.elapsed += safeDt;
  }

  // Gentle organic micro-stage float & micro-vibration under acute fracture stress
  const fractureTremor =
    fracture > 0.05 && boost < 0.3
      ? Math.sin(refs.elapsed * 26.0) * 0.0012 * fracture
      : 0;
  refs.microRoot.position.set(
    fractureTremor,
    Math.sin(refs.elapsed * 0.85) * 0.0022,
    0,
  );
  refs.microRoot.rotation.y = -0.18 + Math.sin(refs.elapsed * 0.28) * 0.06;

  const isOsteocyteSelected =
    selectedAnatomyId === 'osteocyte' ||
    selectedAnatomyId === 'osteoblast' ||
    selectedAnatomyId === 'skeletal' ||
    selectedAnatomyId === 'skull' ||
    selectedAnatomyId === 'spine' ||
    selectedAnatomyId === 'ribcage' ||
    selectedAnatomyId === 'pelvis' ||
    selectedAnatomyId === 'upper_limbs' ||
    selectedAnatomyId === 'lower_limbs' ||
    selectedAnatomyId === 'shoulder_girdle';

  // =========================================================================
  // 1. CONCENTRIC OSTEON LAMELLAE SHADING
  // =========================================================================
  const metabolicWave = 0.5 + 0.5 * Math.sin(refs.elapsed * (2.6 + boost * 2.2));
  const stressFlicker = 0.5 + 0.5 * Math.sin(refs.elapsed * 6.5);

  SCRATCH_COLOR.copy(LAMELLA_IVORY_PRIMARY).lerp(
    OSTEOPOROSIS_MATRIX_COLOR,
    osteo * 0.75,
  );
  if (fracture > 0.02) {
    SCRATCH_COLOR.lerp(FRACTURE_STRESS_COLOR, fracture * 0.35);
  }
  if (isOsteocyteSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_WHITE, 0.22);
  }
  refs.lamellaPrimaryMat.color.copy(SCRATCH_COLOR);

  SCRATCH_COLOR.copy(LAMELLA_PEARL_SECONDARY).lerp(
    OSTEOPOROSIS_MATRIX_COLOR,
    osteo * 0.8,
  );
  if (fracture > 0.02) {
    SCRATCH_COLOR.lerp(FRACTURE_STRESS_COLOR, fracture * 0.3);
  }
  refs.lamellaSecondaryMat.color.copy(SCRATCH_COLOR);

  _emissiveScratch.copy(LAMELLA_REST_EMISSIVE);
  if (osteo > 0.02) {
    _emissiveScratch.lerp(OSTEOPOROSIS_EMISSIVE, osteo * 0.7);
  }
  if (fracture > 0.02) {
    _emissiveScratch.lerp(
      FRACTURE_STRESS_EMISSIVE,
      fracture * (0.45 + 0.35 * stressFlicker),
    );
  }
  if (boost > 0.02) {
    _emissiveScratch.lerp(
      HEALING_BOOST_EMISSIVE,
      boost * (0.55 + 0.35 * metabolicWave),
    );
  }
  if (isOsteocyteSelected && fracture < 0.2 && boost < 0.2) {
    _emissiveScratch.lerp(SELECTION_HIGHLIGHT_CYAN, 0.38);
  }

  const lamellaEmissiveIntensity = isArrest
    ? 0.08
    : (isOsteocyteSelected ? 0.32 : 0.2) +
      boost * (0.38 + 0.22 * metabolicWave) +
      fracture * (0.28 + 0.2 * stressFlicker);

  refs.lamellaPrimaryMat.emissive.copy(_emissiveScratch);
  refs.lamellaPrimaryMat.emissiveIntensity = lamellaEmissiveIntensity;
  refs.lamellaPrimaryMat.userData.lodBaseOpacity = lerp(0.58, 0.32, osteo);

  refs.lamellaSecondaryMat.emissive.copy(_emissiveScratch);
  refs.lamellaSecondaryMat.emissiveIntensity = lamellaEmissiveIntensity * 0.88;
  refs.lamellaSecondaryMat.userData.lodBaseOpacity = lerp(0.5, 0.26, osteo);

  refs.lamellaRingCapMat.emissive.copy(_emissiveScratch);
  refs.lamellaRingCapMat.emissiveIntensity = lamellaEmissiveIntensity * 1.15;
  refs.lamellaRingCapMat.userData.lodBaseOpacity = lerp(0.74, 0.42, osteo);

  refs.cementLineMat.emissive
    .copy(OSTEOCYTE_CYAN)
    .lerp(OSTEOCYTE_GOLD, boost * 0.65)
    .lerp(FRACTURE_STRESS_EMISSIVE, fracture * 0.65);
  refs.cementLineMat.emissiveIntensity = isArrest
    ? 0.2
    : 0.65 + boost * 0.85 + effectivePulse * 0.25 - osteo * 0.22;

  // =========================================================================
  // 2. CENTRAL HAVERSIAN CANAL PULSATION & BLOOD FLOW
  // =========================================================================
  const canalPulseScale = isArrest ? 0.98 : 1.0 + effectivePulse * 0.045;
  refs.haversianCoreGroup.scale.set(canalPulseScale, 1.0, canalPulseScale);

  refs.arteryMat.emissiveIntensity = isArrest
    ? 0.25
    : 0.88 + effectivePulse * 0.48 + boost * 0.25;
  refs.nerveFilamentMat.emissiveIntensity = isArrest
    ? 0.28
    : 1.05 + Math.sin(refs.elapsed * 4.2) * 0.25 + boost * 0.3;

  const rbcSpeedMult = isArrest
    ? 0
    : (0.65 + (physiologyEngine.bpm / 72) * 0.45) * (1 + boost * 0.3);

  for (let i = 0; i < refs.capillaryRbcData.length; i += 1) {
    const rbc = refs.capillaryRbcData[i];
    rbc.phase = (rbc.phase + safeDt * rbc.speed * rbcSpeedMult) % 1;

    refs.arteryCurve.getPointAt(rbc.phase, SCRATCH_VEC3);
    const radialWobble = rbc.radialOffset * Math.sin(refs.elapsed * 3.0 + i);
    SCRATCH_VEC3.x += Math.cos(rbc.radialAngle) * radialWobble;
    SCRATCH_VEC3.z += Math.sin(rbc.radialAngle) * radialWobble;

    _dummy.position.copy(SCRATCH_VEC3);
    _dummy.rotation.set(
      refs.elapsed * 1.4 + i,
      rbc.radialAngle,
      refs.elapsed * 0.9,
    );
    _dummy.scale.setScalar(rbc.baseScale * (1 + effectivePulse * 0.1));
    _dummy.updateMatrix();
    refs.capillaryRbcInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.capillaryRbcInstancedMesh.instanceMatrix.needsUpdate = true;

  // =========================================================================
  // 3. LIVING STELLATE OSTEOCYTES, CANALICULI & CALCIUM SIGNALING
  // =========================================================================
  // Osteocytes dim/stress when fractured or osteoporotic, and glow warmly with cyan-gold-emerald
  // metabolic calcium signaling during normal homeostasis or calcium/osteoblast healing boost
  _cellColorScratch
    .copy(OSTEOCYTE_CYAN)
    .lerp(OSTEOCYTE_GOLD, 0.38 + 0.35 * metabolicWave);
  if (boost > 0.02) {
    _cellColorScratch.lerp(
      OSTEOCYTE_HEALING_EMERALD,
      boost * (0.45 + 0.35 * metabolicWave),
    );
  }
  if (stressLevel > 0.02) {
    _cellColorScratch.lerp(
      fracture > osteo ? OSTEOCYTE_FRACTURE_DIM : OSTEOCYTE_STRESS_AMBER,
      stressLevel * (0.55 + 0.25 * stressFlicker),
    );
  }

  refs.osteocyteMat.emissive.copy(_cellColorScratch);
  refs.osteocyteMat.emissiveIntensity = isArrest
    ? 0.28
    : lerp(1.45, 0.62, stressLevel * (1 - boost * 0.7)) +
      boost * (1.15 + 0.55 * metabolicWave) +
      effectivePulse * 0.32;

  refs.canaliculiMat.emissive.copy(_cellColorScratch);
  refs.canaliculiMat.emissiveIntensity = isArrest
    ? 0.22
    : lerp(1.18, 0.45, stressLevel * (1 - boost * 0.7)) +
      boost * (0.95 + 0.45 * metabolicWave);

  for (let i = 0; i < refs.osteocyteData.length; i += 1) {
    const cell = refs.osteocyteData[i];
    const cellPulse =
      0.5 +
      0.5 *
        Math.sin(
          refs.elapsed * (3.2 + boost * 2.4 - stressLevel * 1.1) +
            cell.phaseOffset,
        );

    const stressShrink = lerp(1.0, 0.76, stressLevel * (1 - boost * 0.65));
    const boostExpand = 1.0 + boost * 0.18 * cellPulse;
    const scale =
      cell.baseScale *
      stressShrink *
      boostExpand *
      (0.94 + 0.14 * cellPulse + effectivePulse * 0.06);

    const cx = Math.sin(cell.angle) * cell.radius;
    const cz = Math.cos(cell.angle) * cell.radius;

    _dummy.position.set(cx, cell.y, cz);
    _dummy.rotation.set(0, cell.angle, 0);
    _dummy.scale.setScalar(scale);
    _dummy.updateMatrix();
    refs.osteocyteInstancedMesh.setMatrixAt(i, _dummy.matrix);

    // Per-cell cyan-gold-emerald metabolic color wave
    SCRATCH_COLOR.copy(OSTEOCYTE_CYAN).lerp(
      OSTEOCYTE_GOLD,
      clamp01(cell.goldMix * 0.6 + cellPulse * 0.4 + boost * 0.25),
    );
    if (boost > 0.02) {
      SCRATCH_COLOR.lerp(OSTEOCYTE_HEALING_EMERALD, boost * 0.45 * cellPulse);
    }
    if (stressLevel > 0.02) {
      SCRATCH_COLOR.lerp(
        OSTEOCYTE_STRESS_AMBER,
        stressLevel * (1 - boost * 0.6) * 0.65,
      );
    }
    refs.osteocyteInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  refs.osteocyteInstancedMesh.instanceMatrix.needsUpdate = true;
  if (refs.osteocyteInstancedMesh.instanceColor) {
    refs.osteocyteInstancedMesh.instanceColor.needsUpdate = true;
  }

  // Metabolic Calcium (Ca²⁺) Signaling Ions traveling along canaliculi between Haversian canal and osteocytes
  _ionColorScratch
    .copy(OSTEOCYTE_GOLD)
    .lerp(HEALING_BOOST_EMISSIVE, boost * 0.55)
    .lerp(OSTEOCYTE_STRESS_AMBER, stressLevel * 0.5);
  refs.calciumIonMat.emissive.copy(_ionColorScratch);
  refs.calciumIonMat.emissiveIntensity = isArrest
    ? 0.2
    : lerp(1.65, 0.65, stressLevel * (1 - boost * 0.7)) +
      boost * (1.25 + 0.6 * metabolicWave);

  const ionSpeedMult = isArrest
    ? 0
    : lerp(1.0, 0.38, stressLevel * (1 - boost * 0.75)) * (1.0 + boost * 0.85);

  for (let i = 0; i < refs.calciumIonData.length; i += 1) {
    const ion = refs.calciumIonData[i];
    ion.phase = (ion.phase + safeDt * ion.speed * ionSpeedMult) % 1;

    const radialT = ion.direction === 1 ? ion.phase : 1 - ion.phase;
    const r = lerp(ion.innerRadius, ion.outerRadius, radialT);
    const ix = Math.sin(ion.angle) * r;
    const iz = Math.cos(ion.angle) * r;
    const iy =
      ion.y + Math.sin(radialT * Math.PI * 2 + i) * 0.0018;

    // Smoothly fade ion size at inner/outer endpoints
    const edgeEnvelope = Math.sin(radialT * Math.PI);
    const ionScale =
      ion.baseScale *
      Math.max(0.25, edgeEnvelope) *
      lerp(1.0, 0.65, stressLevel * (1 - boost * 0.7)) *
      (1.0 + boost * 0.35);

    _dummy.position.set(ix, iy, iz);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.setScalar(ionScale);
    _dummy.updateMatrix();
    refs.calciumIonInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.calciumIonInstancedMesh.instanceMatrix.needsUpdate = true;
}
