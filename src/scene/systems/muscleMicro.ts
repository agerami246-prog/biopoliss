import * as THREE from 'three';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';
import { SCRATCH_COLOR, SCRATCH_VEC3 } from '../memoryUtils';

interface MuscleMicroQualityPreset {
  discRadialSegs: number;
  filamentRadialSegs: number;
  sheathTubularSegs: number;
  myosinCount: number;
  actinPerSideCount: number;
  crossBridgeCount: number;
  atpSparkleCount: number;
  sphereSegs: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, MuscleMicroQualityPreset> = {
  low: {
    discRadialSegs: 28,
    filamentRadialSegs: 8,
    sheathTubularSegs: 36,
    myosinCount: 7,
    actinPerSideCount: 12,
    crossBridgeCount: 42,
    atpSparkleCount: 36,
    sphereSegs: 8,
  },
  medium: {
    discRadialSegs: 40,
    filamentRadialSegs: 10,
    sheathTubularSegs: 52,
    myosinCount: 13,
    actinPerSideCount: 18,
    crossBridgeCount: 68,
    atpSparkleCount: 56,
    sphereSegs: 10,
  },
  high: {
    discRadialSegs: 54,
    filamentRadialSegs: 12,
    sheathTubularSegs: 68,
    myosinCount: 19,
    actinPerSideCount: 24,
    crossBridgeCount: 96,
    atpSparkleCount: 78,
    sphereSegs: 12,
  },
};

const DEFAULT_FOCUS_POS = new THREE.Vector3(0, 1.15, 0);

// Sarcomere & Myofibril Palette
const Z_DISC_BLUE = new THREE.Color('#38bdf8');
const Z_DISC_EMISSIVE = new THREE.Color('#0284c7');
const M_LINE_GOLD = new THREE.Color('#f59e0b');
const MYOSIN_CRIMSON = new THREE.Color('#ef4444');
const MYOSIN_GOLD = new THREE.Color('#f59e0b');
const ACTIN_CYAN = new THREE.Color('#38bdf8');
const ACTIN_EMISSIVE = new THREE.Color('#0ea5e9');
const SARCOLEMMA_ROSE = new THREE.Color('#f43f5e');
const SARCOLEMMA_EMISSIVE = new THREE.Color('#881337');
const ATP_GOLD = new THREE.Color('#fbbf24');
const CALCIUM_CYAN = new THREE.Color('#22d3ee');
const FATIGUE_LACTIC_AMBER = new THREE.Color('#d97706');
const DEPLETED_DIM_SLATE = new THREE.Color('#475569');
const SELECTION_TINT_WHITE = new THREE.Color('#f8fafc');

// Pre-allocated scratch helpers (strictly zero per-frame GC allocations)
const _dummy = new THREE.Object3D();
const _colorA = new THREE.Color();
const _colorB = new THREE.Color();

interface ActinFilamentData {
  side: -1 | 1;
  radialDist: number;
  angle: number;
  baseCenterX: number;
  length: number;
  thickness: number;
  phaseOffset: number;
}

interface MyosinFilamentData {
  radialDist: number;
  angle: number;
  length: number;
  thickness: number;
  goldMix: number;
}

interface CrossBridgeHeadData {
  baseX: number;
  radialDist: number;
  angle: number;
  side: -1 | 1;
  phaseOffset: number;
  baseScale: number;
}

interface AtpSparkleData {
  radialDist: number;
  angle: number;
  baseX: number;
  phase: number;
  speed: number;
  isCalcium: boolean;
  baseScale: number;
}

interface MuscleMicroRefs {
  elapsed: number;
  contractionPhase: number;
  visualExertion: number;
  visualEnergy: number;
  visualFatigue: number;
  microRoot: THREE.Group;
  leftZDiscGroup: THREE.Group;
  rightZDiscGroup: THREE.Group;
  mLineMesh: THREE.Mesh;
  sarcolemmaMat: THREE.MeshPhysicalMaterial;
  srNetworkMat: THREE.MeshStandardMaterial;
  zDiscMat: THREE.MeshPhysicalMaterial;
  mLineMat: THREE.MeshStandardMaterial;
  myosinInstancedMesh: THREE.InstancedMesh;
  myosinMat: THREE.MeshPhysicalMaterial;
  myosinData: MyosinFilamentData[];
  actinInstancedMesh: THREE.InstancedMesh;
  actinMat: THREE.MeshPhysicalMaterial;
  actinData: ActinFilamentData[];
  crossBridgeInstancedMesh: THREE.InstancedMesh;
  crossBridgeMat: THREE.MeshStandardMaterial;
  crossBridgeData: CrossBridgeHeadData[];
  atpInstancedMesh: THREE.InstancedMesh;
  atpMat: THREE.MeshStandardMaterial;
  atpData: AtpSparkleData[];
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function stampMuscleMicroAnatomyId(
  object: THREE.Object3D,
  anatomyId: string,
  renderOrder: number,
): void {
  object.userData = {
    ...object.userData,
    anatomyId,
    systemId: 'muscular',
  };
  object.traverse((child) => {
    child.userData = {
      ...child.userData,
      anatomyId,
      systemId: 'muscular',
    };
    if (child instanceof THREE.Mesh) {
      child.renderOrder = renderOrder;
    }
  });
}

function buildZDiscGroup(
  side: -1 | 1,
  radialSegs: number,
  zDiscMat: THREE.Material,
  rimMat: THREE.Material,
): THREE.Group {
  const group = new THREE.Group();
  group.name = side < 0 ? 'LeftZDiscGroup' : 'RightZDiscGroup';

  // Core glowing Z-disc plate oriented along X-axis
  const discGeo = new THREE.CylinderGeometry(
    0.056,
    0.056,
    0.0052,
    radialSegs,
    1,
  );
  discGeo.rotateZ(Math.PI / 2);
  const discMesh = new THREE.Mesh(discGeo, zDiscMat);
  group.add(discMesh);

  // Outer glowing Z-line zigzag torus ring
  const rimGeo = new THREE.TorusGeometry(0.057, 0.0024, 8, radialSegs);
  rimGeo.rotateY(Math.PI / 2);
  const rimMesh = new THREE.Mesh(rimGeo, rimMat);
  group.add(rimMesh);

  // Inner concentric structural lattice ring
  const innerRimGeo = new THREE.TorusGeometry(0.032, 0.0016, 6, radialSegs);
  innerRimGeo.rotateY(Math.PI / 2);
  const innerRimMesh = new THREE.Mesh(innerRimGeo, rimMat);
  group.add(innerRimMesh);

  return group;
}

/**
 * Procedural Skeletal Muscle Sarcomere Micro Scene (`src/scene/systems/muscleMicro.ts`):
 * - Z-Discs & Interlocking Actin/Myosin Filaments (`userData.anatomyId = 'sarcomere'`):
 *   Clean glowing blue Z-discs flanking crimson-gold thick myosin bundles (`#ef4444` / `#f59e0b`)
 *   and slender cyan actin filaments (`#38bdf8`) inside a translucent sarcolemma sheath.
 * - Live Contraction & ATP Sparkles (`InstancedMesh`):
 *   Filaments smoothly slide inward/outward in rhythmic contraction synced to muscular exertion
 *   (`exercise` / `bpm` / `cellularEnergy`), slowing and dimming visibly when `cellularEnergy`
 *   is depleted or during `isDeceased`.
 */
export function buildMuscleMicro(
  quality: GraphicsQuality,
  sex: AnatomySex = 'male',
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];

  const rootGroup = new THREE.Group();
  rootGroup.name = `MuscleMicro_${sex}`;
  rootGroup.position.copy(DEFAULT_FOCUS_POS);
  rootGroup.userData = { systemId: 'muscular', anatomyId: 'sarcomere' };

  const microRoot = new THREE.Group();
  microRoot.name = 'SarcomereHeroRoot';
  microRoot.rotation.set(0.18, -0.22, 0.04);
  microRoot.userData = {
    isDynamic: true,
    systemId: 'muscular',
    anatomyId: 'sarcomere',
  };
  rootGroup.add(microRoot);

  // =========================================================================
  // 1. TRANSLUCENT SARCOLEMMA SHEATH & SARCOPLASMIC RETICULUM
  // =========================================================================
  const sheathGroup = new THREE.Group();
  sheathGroup.name = 'SarcolemmaSheathGroup';
  microRoot.add(sheathGroup);

  const sarcolemmaMat = new THREE.MeshPhysicalMaterial({
    color: SARCOLEMMA_ROSE.clone(),
    emissive: SARCOLEMMA_EMISSIVE.clone(),
    emissiveIntensity: 0.28,
    roughness: 0.25,
    metalness: 0.04,
    clearcoat: 0.68,
    clearcoatRoughness: 0.2,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  sarcolemmaMat.userData = {
    lodBaseOpacity: 0.26,
    lodSolidDepthWrite: false,
  };

  // Cutaway cylindrical sarcolemma sleeve open toward the front viewer
  const sheathGeo = new THREE.CylinderGeometry(
    0.072,
    0.072,
    0.22,
    preset.discRadialSegs,
    1,
    true,
    0.32 * Math.PI,
    1.36 * Math.PI,
  );
  sheathGeo.rotateZ(Math.PI / 2);
  const sheathMesh = new THREE.Mesh(sheathGeo, sarcolemmaMat);
  sheathGroup.add(sheathMesh);

  // Sarcoplasmic Reticulum T-tubule collar rings around the myofibril
  const srNetworkMat = new THREE.MeshStandardMaterial({
    color: CALCIUM_CYAN.clone(),
    emissive: Z_DISC_EMISSIVE.clone(),
    emissiveIntensity: 0.55,
    roughness: 0.28,
    metalness: 0.08,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  srNetworkMat.userData = {
    lodBaseOpacity: 0.42,
    lodSolidDepthWrite: false,
  };

  const tTubuleOffsets = [-0.046, 0.046];
  for (let i = 0; i < tTubuleOffsets.length; i += 1) {
    const tRingGeo = new THREE.TorusGeometry(
      0.068,
      0.0022,
      8,
      preset.discRadialSegs,
      1.36 * Math.PI,
    );
    tRingGeo.rotateY(Math.PI / 2);
    tRingGeo.rotateX(0.68 * Math.PI);
    const tRingMesh = new THREE.Mesh(tRingGeo, srNetworkMat);
    tRingMesh.position.x = tTubuleOffsets[i];
    sheathGroup.add(tRingMesh);
  }

  stampMuscleMicroAnatomyId(sheathGroup, 'sarcomere', 2);

  // =========================================================================
  // 2. Z-DISCS & CENTRAL M-LINE (`userData.anatomyId = 'sarcomere'`)
  // =========================================================================
  const zDiscMat = new THREE.MeshPhysicalMaterial({
    color: Z_DISC_BLUE.clone(),
    emissive: Z_DISC_EMISSIVE.clone(),
    emissiveIntensity: 1.15,
    roughness: 0.18,
    metalness: 0.12,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  zDiscMat.userData = { lodBaseOpacity: 0.82, lodSolidDepthWrite: false };

  const mLineMat = new THREE.MeshStandardMaterial({
    color: M_LINE_GOLD.clone(),
    emissive: MYOSIN_GOLD.clone(),
    emissiveIntensity: 0.95,
    roughness: 0.22,
    metalness: 0.15,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  mLineMat.userData = { lodBaseOpacity: 0.78, lodSolidDepthWrite: false };

  const leftZDiscGroup = buildZDiscGroup(
    -1,
    preset.discRadialSegs,
    zDiscMat,
    zDiscMat,
  );
  leftZDiscGroup.position.x = -0.088;
  microRoot.add(leftZDiscGroup);
  stampMuscleMicroAnatomyId(leftZDiscGroup, 'sarcomere', 4);

  const rightZDiscGroup = buildZDiscGroup(
    1,
    preset.discRadialSegs,
    zDiscMat,
    zDiscMat,
  );
  rightZDiscGroup.position.x = 0.088;
  microRoot.add(rightZDiscGroup);
  stampMuscleMicroAnatomyId(rightZDiscGroup, 'sarcomere', 4);

  // Central M-line anchor disc at x = 0
  const mLineGeo = new THREE.CylinderGeometry(
    0.048,
    0.048,
    0.0036,
    preset.discRadialSegs,
    1,
  );
  mLineGeo.rotateZ(Math.PI / 2);
  const mLineMesh = new THREE.Mesh(mLineGeo, mLineMat);
  mLineMesh.name = 'SarcomereMLineDisc';
  microRoot.add(mLineMesh);
  stampMuscleMicroAnatomyId(mLineMesh, 'sarcomere', 4);

  // =========================================================================
  // 3. THICK MYOSIN BUNDLES (#ef4444 / #f59e0b) & CROSS-BRIDGE HEADS
  // =========================================================================
  const myosinGeo = new THREE.CylinderGeometry(
    0.0034,
    0.0034,
    1,
    preset.filamentRadialSegs,
    1,
  );
  myosinGeo.rotateZ(Math.PI / 2);

  const myosinMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: MYOSIN_CRIMSON.clone(),
    emissiveIntensity: 0.92,
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 0.75,
    transparent: true,
    opacity: 0.96,
    depthWrite: true,
  });
  myosinMat.userData = { lodBaseOpacity: 0.96, lodSolidDepthWrite: true };

  const myosinInstancedMesh = new THREE.InstancedMesh(
    myosinGeo,
    myosinMat,
    preset.myosinCount,
  );
  myosinInstancedMesh.name = 'SarcomereMyosinFilamentsMesh';
  myosinInstancedMesh.userData = {
    anatomyId: 'sarcomere',
    systemId: 'muscular',
    isDynamic: true,
  };
  myosinInstancedMesh.frustumCulled = false;
  myosinInstancedMesh.renderOrder = 5;

  const myosinData: MyosinFilamentData[] = [];
  for (let i = 0; i < preset.myosinCount; i += 1) {
    let radialDist = 0;
    let angle = 0;
    if (i === 0) {
      radialDist = 0;
      angle = 0;
    } else if (i <= 6) {
      radialDist = 0.021;
      angle = ((i - 1) / 6) * Math.PI * 2;
    } else {
      radialDist = 0.041;
      angle = ((i - 7) / Math.max(1, preset.myosinCount - 7)) * Math.PI * 2 + 0.26;
    }

    const goldMix = (i % 3) * 0.35;
    const length = 0.106;
    const thickness = 0.95 + (i % 2) * 0.12;
    myosinData.push({
      radialDist,
      angle,
      length,
      thickness,
      goldMix,
    });

    const y = Math.sin(angle) * radialDist;
    const z = Math.cos(angle) * radialDist;
    _dummy.position.set(0, y, z);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.set(length, thickness, thickness);
    _dummy.updateMatrix();
    myosinInstancedMesh.setMatrixAt(i, _dummy.matrix);

    SCRATCH_COLOR.copy(MYOSIN_CRIMSON).lerp(MYOSIN_GOLD, goldMix);
    myosinInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  myosinInstancedMesh.instanceMatrix.needsUpdate = true;
  if (myosinInstancedMesh.instanceColor) {
    myosinInstancedMesh.instanceColor.needsUpdate = true;
  }
  myosinInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.16,
  );
  microRoot.add(myosinInstancedMesh);

  // Myosin Cross-Bridge Heads protruding along thick filaments (`InstancedMesh`)
  const crossBridgeGeo = new THREE.SphereGeometry(
    0.0023,
    preset.sphereSegs,
    preset.sphereSegs,
  );
  crossBridgeGeo.scale(1.3, 0.85, 0.85);

  const crossBridgeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: MYOSIN_GOLD.clone(),
    emissiveIntensity: 1.35,
    roughness: 0.18,
    metalness: 0.1,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
  });
  crossBridgeMat.userData = { lodBaseOpacity: 0.94, lodSolidDepthWrite: false };

  const crossBridgeInstancedMesh = new THREE.InstancedMesh(
    crossBridgeGeo,
    crossBridgeMat,
    preset.crossBridgeCount,
  );
  crossBridgeInstancedMesh.name = 'MyosinCrossBridgeHeadsMesh';
  crossBridgeInstancedMesh.userData = {
    anatomyId: 'sarcomere',
    systemId: 'muscular',
    isDynamic: true,
  };
  crossBridgeInstancedMesh.frustumCulled = false;
  crossBridgeInstancedMesh.renderOrder = 6;

  const crossBridgeData: CrossBridgeHeadData[] = [];
  for (let i = 0; i < preset.crossBridgeCount; i += 1) {
    const parentMyosin = myosinData[i % myosinData.length];
    const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
    const spanFrac = 0.18 + (((i * 19) % 100) / 100) * 0.78;
    const baseX = side * spanFrac * (parentMyosin.length * 0.5);
    const headAngle = parentMyosin.angle + (i * 1.0472) % (Math.PI * 2);
    const radialDist = parentMyosin.radialDist + 0.0042;
    const phaseOffset = (i * 0.83) % (Math.PI * 2);
    const baseScale = 0.85 + (((i * 23) % 100) / 100) * 0.3;

    crossBridgeData.push({
      baseX,
      radialDist,
      angle: headAngle,
      side,
      phaseOffset,
      baseScale,
    });

    const y = Math.sin(headAngle) * radialDist;
    const z = Math.cos(headAngle) * radialDist;
    _dummy.position.set(baseX, y, z);
    _dummy.rotation.set(0, 0, side * 0.35);
    _dummy.scale.setScalar(baseScale);
    _dummy.updateMatrix();
    crossBridgeInstancedMesh.setMatrixAt(i, _dummy.matrix);

    SCRATCH_COLOR.copy(MYOSIN_GOLD).lerp(MYOSIN_CRIMSON, (i % 3) * 0.28);
    crossBridgeInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  crossBridgeInstancedMesh.instanceMatrix.needsUpdate = true;
  if (crossBridgeInstancedMesh.instanceColor) {
    crossBridgeInstancedMesh.instanceColor.needsUpdate = true;
  }
  crossBridgeInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.16,
  );
  microRoot.add(crossBridgeInstancedMesh);

  // =========================================================================
  // 4. SLENDER INTERLOCKING CYAN ACTIN FILAMENTS (#38bdf8)
  // =========================================================================
  const totalActinCount = preset.actinPerSideCount * 2;
  const actinGeo = new THREE.CylinderGeometry(
    0.0017,
    0.0017,
    1,
    preset.filamentRadialSegs,
    1,
  );
  actinGeo.rotateZ(Math.PI / 2);

  const actinMat = new THREE.MeshPhysicalMaterial({
    color: ACTIN_CYAN.clone(),
    emissive: ACTIN_EMISSIVE.clone(),
    emissiveIntensity: 1.15,
    roughness: 0.16,
    metalness: 0.06,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.94,
    depthWrite: true,
  });
  actinMat.userData = { lodBaseOpacity: 0.94, lodSolidDepthWrite: true };

  const actinInstancedMesh = new THREE.InstancedMesh(
    actinGeo,
    actinMat,
    totalActinCount,
  );
  actinInstancedMesh.name = 'SarcomereActinFilamentsMesh';
  actinInstancedMesh.userData = {
    anatomyId: 'sarcomere',
    systemId: 'muscular',
    isDynamic: true,
  };
  actinInstancedMesh.frustumCulled = false;
  actinInstancedMesh.renderOrder = 5;

  const actinData: ActinFilamentData[] = [];
  let actinCursor = 0;
  for (let sideIdx = 0; sideIdx < 2; sideIdx += 1) {
    const side: -1 | 1 = sideIdx === 0 ? -1 : 1;
    for (let i = 0; i < preset.actinPerSideCount; i += 1) {
      const ring = i < 6 ? 0 : 1;
      const radialDist = ring === 0 ? 0.012 : 0.031 + (i % 2) * 0.014;
      const countInRing =
        ring === 0 ? 6 : Math.max(1, preset.actinPerSideCount - 6);
      const indexInRing = ring === 0 ? i : i - 6;
      const angle =
        (indexInRing / countInRing) * Math.PI * 2 +
        (ring === 0 ? 0.52 : 0.18);

      const length = 0.072;
      // Anchored at the Z-disc (x = ±0.088) and extending inward toward x = ±0.016
      const baseCenterX = side * (0.088 - length * 0.5);
      const thickness = 0.94 + (i % 3) * 0.08;

      actinData.push({
        side,
        radialDist,
        angle,
        baseCenterX,
        length,
        thickness,
        phaseOffset: (i * 0.65) % (Math.PI * 2),
      });

      const y = Math.sin(angle) * radialDist;
      const z = Math.cos(angle) * radialDist;
      _dummy.position.set(baseCenterX, y, z);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(length, thickness, thickness);
      _dummy.updateMatrix();
      actinInstancedMesh.setMatrixAt(actinCursor, _dummy.matrix);

      SCRATCH_COLOR.copy(ACTIN_CYAN).lerp(
        CALCIUM_CYAN,
        (i % 4) * 0.22,
      );
      actinInstancedMesh.setColorAt(actinCursor, SCRATCH_COLOR);
      actinCursor += 1;
    }
  }
  actinInstancedMesh.instanceMatrix.needsUpdate = true;
  if (actinInstancedMesh.instanceColor) {
    actinInstancedMesh.instanceColor.needsUpdate = true;
  }
  actinInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.16,
  );
  microRoot.add(actinInstancedMesh);

  // =========================================================================
  // 5. LIVE ATP & Ca²⁺ SPARKLES (`InstancedMesh`)
  // =========================================================================
  const atpGeo = new THREE.SphereGeometry(
    0.0022,
    Math.max(6, preset.sphereSegs - 2),
    Math.max(6, preset.sphereSegs - 2),
  );
  const atpMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: ATP_GOLD.clone(),
    emissiveIntensity: 1.9,
    roughness: 0.12,
    metalness: 0.04,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
  });
  atpMat.userData = { lodBaseOpacity: 0.94, lodSolidDepthWrite: false };

  const atpInstancedMesh = new THREE.InstancedMesh(
    atpGeo,
    atpMat,
    preset.atpSparkleCount,
  );
  atpInstancedMesh.name = 'SarcomereAtpCalciumSparklesMesh';
  atpInstancedMesh.userData = {
    anatomyId: 'sarcomere',
    systemId: 'muscular',
    isDynamic: true,
  };
  atpInstancedMesh.frustumCulled = false;
  atpInstancedMesh.renderOrder = 7;

  const atpData: AtpSparkleData[] = [];
  for (let i = 0; i < preset.atpSparkleCount; i += 1) {
    const radialDist = 0.01 + (((i * 37) % 100) / 100) * 0.048;
    const angle = (i * 2.39996) % (Math.PI * 2);
    const baseX = lerp(-0.072, 0.072, ((i * 53) % 100) / 100);
    const isCalcium = i % 3 === 0;
    const baseScale = 0.75 + (((i * 19) % 100) / 100) * 0.45;

    atpData.push({
      radialDist,
      angle,
      baseX,
      phase: (i / preset.atpSparkleCount) % 1,
      speed: 0.42 + (((i * 29) % 100) / 100) * 0.35,
      isCalcium,
      baseScale,
    });

    SCRATCH_COLOR.copy(isCalcium ? CALCIUM_CYAN : ATP_GOLD);
    atpInstancedMesh.setColorAt(i, SCRATCH_COLOR);

    _dummy.position.set(
      baseX,
      Math.sin(angle) * radialDist,
      Math.cos(angle) * radialDist,
    );
    _dummy.scale.setScalar(baseScale);
    _dummy.updateMatrix();
    atpInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  atpInstancedMesh.instanceMatrix.needsUpdate = true;
  if (atpInstancedMesh.instanceColor) {
    atpInstancedMesh.instanceColor.needsUpdate = true;
  }
  atpInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.16,
  );
  microRoot.add(atpInstancedMesh);

  const refs: MuscleMicroRefs = {
    elapsed: 0,
    contractionPhase: 0,
    visualExertion: 0,
    visualEnergy: 1,
    visualFatigue: 0,
    microRoot,
    leftZDiscGroup,
    rightZDiscGroup,
    mLineMesh,
    sarcolemmaMat,
    srNetworkMat,
    zDiscMat,
    mLineMat,
    myosinInstancedMesh,
    myosinMat,
    myosinData,
    actinInstancedMesh,
    actinMat,
    actinData,
    crossBridgeInstancedMesh,
    crossBridgeMat,
    crossBridgeData,
    atpInstancedMesh,
    atpMat,
    atpData,
  };

  rootGroup.userData.muscleMicroRefs = refs;
  updateMuscleMicro(rootGroup, 0, 0, null);

  return rootGroup;
}

/**
 * Per-frame update for the Skeletal Muscle Sarcomere Micro Scene (strictly zero per-frame GC allocations):
 * - Smoothly slides Z-discs and interlocking cyan actin filaments inward/outward across the central
 *   crimson-gold myosin bundles in rhythmic contraction synced to `muscleExertion`, `bpm`, and `cellularEnergy`.
 * - Slows and dims visibly when `cellularEnergy` / `muscleEnergy` is depleted or during `isDeceased`.
 */
export function updateMuscleMicro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null = null,
): void {
  const refs = group.userData.muscleMicroRefs as MuscleMicroRefs | undefined;
  if (!refs) return;

  const safeDt = dt > 0 ? Math.min(dt, 0.1) : 0;

  const isDeadOrArrest =
    physiologyEngine.isDeceased ||
    physiologyEngine.ecgRhythm === 'arrest' ||
    physiologyEngine.status === 'arrest' ||
    physiologyEngine.bpm <= 0;

  const effectivePulse = isDeadOrArrest ? 0 : pulse;
  const exertionState = physiologyEngine.muscleExertion;
  const rawCellularEnergy = physiologyEngine.cellularEnergy;
  const rawMuscleEnergy = physiologyEngine.muscleEnergy;
  const rawLacticAcid = physiologyEngine.lacticAcid;

  const combinedEnergyNorm = clamp01(
    Math.min(rawCellularEnergy, rawMuscleEnergy) / 90,
  );
  const targetEnergy = isDeadOrArrest ? 0 : combinedEnergyNorm;
  const targetExertion = isDeadOrArrest
    ? 0
    : exertionState === 'exercise'
      ? 1.0
      : exertionState === 'fatigue'
        ? 0.25
        : 0.35;
  const targetFatigue = clamp01(
    Math.max(
      (rawLacticAcid - 15) / 70,
      exertionState === 'fatigue' ? 0.85 : 0,
      1 - combinedEnergyNorm,
    ),
  );

  if (safeDt > 0) {
    refs.visualExertion = THREE.MathUtils.damp(
      refs.visualExertion,
      targetExertion,
      5.0,
      safeDt,
    );
    refs.visualEnergy = THREE.MathUtils.damp(
      refs.visualEnergy,
      targetEnergy,
      4.5,
      safeDt,
    );
    refs.visualFatigue = THREE.MathUtils.damp(
      refs.visualFatigue,
      targetFatigue,
      4.5,
      safeDt,
    );
  } else {
    refs.visualExertion = targetExertion;
    refs.visualEnergy = targetEnergy;
    refs.visualFatigue = targetFatigue;
  }

  const exertion = refs.visualExertion;
  const energy = refs.visualEnergy;
  const fatigue = refs.visualFatigue;

  const bpmFactor = isDeadOrArrest
    ? 0
    : clamp01((physiologyEngine.bpm - 40) / 110);

  // Contraction speed scales with exercise/BPM and slows visibly when cellularEnergy is depleted
  const cycleSpeed = isDeadOrArrest
    ? 0
    : (1.5 + exertion * 3.4 + bpmFactor * 1.4) * (0.25 + 0.75 * energy);

  if (!isDeadOrArrest) {
    refs.elapsed += safeDt;
    refs.contractionPhase =
      (refs.contractionPhase + safeDt * cycleSpeed) % (Math.PI * 2);
  }

  // Smooth sliding filament contraction amount in [0, 1]
  const rawStroke = 0.5 - 0.5 * Math.cos(refs.contractionPhase);
  const contractionAmplitude = isDeadOrArrest
    ? 0
    : (0.35 + exertion * 0.65) * (0.3 + 0.7 * energy);
  const slideFraction = rawStroke * contractionAmplitude;

  // Slide inward up to 0.025 world units on each side during peak power stroke
  const slideOffset = slideFraction * 0.025;

  // Subtle fatigue tremor during high lactic acid buildup
  const fatigueTremor =
    !isDeadOrArrest && fatigue > 0.35
      ? Math.sin(refs.elapsed * 28.0) * 0.0011 * fatigue
      : 0;

  refs.microRoot.position.set(
    fatigueTremor,
    Math.sin(refs.elapsed * 0.9) * 0.002,
    0,
  );
  refs.microRoot.rotation.y = -0.22 + Math.sin(refs.elapsed * 0.26) * 0.05;

  const isSelected =
    selectedAnatomyId === 'sarcomere' ||
    selectedAnatomyId === 'myofibril' ||
    selectedAnatomyId === 'muscular' ||
    selectedAnatomyId === 'pectorals' ||
    selectedAnatomyId === 'abdominals' ||
    selectedAnatomyId === 'deltoids_arms' ||
    selectedAnatomyId === 'quadriceps' ||
    selectedAnatomyId === 'back_dorsals';

  // =========================================================================
  // 1. Z-DISCS & M-LINE SLIDING DISPLACEMENT
  // =========================================================================
  const restZDiscX = 0.088;
  refs.leftZDiscGroup.position.x = -restZDiscX + slideOffset;
  refs.rightZDiscGroup.position.x = restZDiscX - slideOffset;

  // Radial bulge as sarcomere shortens (isovolumetric myofibril thickening)
  const radialBulge = 1.0 + slideFraction * 0.09;
  refs.leftZDiscGroup.scale.set(1.0, radialBulge, radialBulge);
  refs.rightZDiscGroup.scale.set(1.0, radialBulge, radialBulge);
  refs.mLineMesh.scale.set(1.0, radialBulge, radialBulge);

  const energyDimFactor = isDeadOrArrest ? 0.14 : lerp(0.32, 1.0, energy);

  _colorA.copy(Z_DISC_BLUE);
  if (isSelected) {
    _colorA.lerp(SELECTION_TINT_WHITE, 0.25);
  }
  if (isDeadOrArrest || energy < 0.35) {
    _colorA.lerp(DEPLETED_DIM_SLATE, (1 - energy) * 0.55);
  }
  refs.zDiscMat.color.copy(_colorA);
  refs.zDiscMat.emissiveIntensity =
    (0.85 + slideFraction * 0.65 + effectivePulse * 0.25) * energyDimFactor;

  refs.mLineMat.emissiveIntensity =
    (0.75 + slideFraction * 0.75) * energyDimFactor;
  refs.sarcolemmaMat.emissiveIntensity =
    (0.22 + exertion * 0.25 + fatigue * 0.2) * energyDimFactor;
  refs.srNetworkMat.emissiveIntensity =
    (0.45 + slideFraction * 0.65) * energyDimFactor;

  // =========================================================================
  // 2. SLIDING INTERLOCKING ACTIN FILAMENTS & THICK MYOSIN BUNDLES
  // =========================================================================
  refs.actinMat.emissive
    .copy(ACTIN_EMISSIVE)
    .lerp(FATIGUE_LACTIC_AMBER, fatigue * 0.45);
  refs.actinMat.emissiveIntensity =
    (0.95 + slideFraction * 0.6 + (isSelected ? 0.25 : 0)) * energyDimFactor;

  for (let i = 0; i < refs.actinData.length; i += 1) {
    const actin = refs.actinData[i];
    // Left actin slides right (+slideOffset); Right actin slides left (-slideOffset)
    const xPos = actin.baseCenterX - actin.side * slideOffset;
    const r = actin.radialDist * radialBulge;
    const y = Math.sin(actin.angle) * r;
    const z = Math.cos(actin.angle) * r;

    _dummy.position.set(xPos, y, z);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.set(actin.length, actin.thickness, actin.thickness);
    _dummy.updateMatrix();
    refs.actinInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.actinInstancedMesh.instanceMatrix.needsUpdate = true;

  refs.myosinMat.emissive
    .copy(MYOSIN_CRIMSON)
    .lerp(MYOSIN_GOLD, slideFraction * 0.55);
  refs.myosinMat.emissiveIntensity =
    (0.82 + slideFraction * 0.68 + effectivePulse * 0.25) * energyDimFactor;

  for (let i = 0; i < refs.myosinData.length; i += 1) {
    const myosin = refs.myosinData[i];
    const r = myosin.radialDist * radialBulge;
    const y = Math.sin(myosin.angle) * r;
    const z = Math.cos(myosin.angle) * r;
    const thickScale = myosin.thickness * (1.0 + slideFraction * 0.12);

    _dummy.position.set(0, y, z);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.set(myosin.length, thickScale, thickScale);
    _dummy.updateMatrix();
    refs.myosinInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.myosinInstancedMesh.instanceMatrix.needsUpdate = true;

  // Myosin Cross-Bridge Heads pivoting inward during ATP power stroke
  refs.crossBridgeMat.emissiveIntensity =
    (1.15 + slideFraction * 0.85) * energyDimFactor;

  for (let i = 0; i < refs.crossBridgeData.length; i += 1) {
    const head = refs.crossBridgeData[i];
    const strokeWave =
      0.5 +
      0.5 * Math.sin(refs.contractionPhase + head.phaseOffset);
    const r =
      (head.radialDist + strokeWave * 0.0024 * contractionAmplitude) *
      radialBulge;
    const y = Math.sin(head.angle) * r;
    const z = Math.cos(head.angle) * r;
    const pivotTilt =
      head.side * (0.25 + strokeWave * 0.65 * contractionAmplitude);

    _dummy.position.set(head.baseX, y, z);
    _dummy.rotation.set(0, head.angle, pivotTilt);
    _dummy.scale.setScalar(
      head.baseScale * (0.9 + 0.25 * strokeWave * energyDimFactor),
    );
    _dummy.updateMatrix();
    refs.crossBridgeInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.crossBridgeInstancedMesh.instanceMatrix.needsUpdate = true;

  // =========================================================================
  // 3. ATP & CALCIUM (Ca²⁺) SPARKLES
  // =========================================================================
  _colorB.copy(ATP_GOLD).lerp(FATIGUE_LACTIC_AMBER, fatigue * 0.6);
  refs.atpMat.emissive.copy(_colorB);
  refs.atpMat.emissiveIntensity = isDeadOrArrest
    ? 0.12
    : (0.55 + 1.55 * energy + exertion * 0.65) * energyDimFactor;

  const atpSpeedMult = isDeadOrArrest
    ? 0
    : (0.35 + exertion * 1.15) * (0.2 + 0.8 * energy);

  for (let i = 0; i < refs.atpData.length; i += 1) {
    const sp = refs.atpData[i];
    sp.phase = (sp.phase + safeDt * sp.speed * atpSpeedMult) % 1;

    // Sparkles converge inward from the sarcoplasmic reticulum toward the actin-myosin overlap zone
    const radialT = 1 - sp.phase;
    const r = lerp(0.012, 0.062, radialT) * radialBulge;
    const angle = sp.angle + sp.phase * 1.4;
    const x =
      sp.baseX * (1 - slideFraction * 0.22) +
      Math.sin(sp.phase * Math.PI * 2 + i) * 0.004;
    const y = Math.sin(angle) * r;
    const z = Math.cos(angle) * r;

    const envelope = Math.sin(sp.phase * Math.PI);
    const sparkleScale = isDeadOrArrest
      ? sp.baseScale * 0.22
      : sp.baseScale *
        Math.max(0.2, envelope) *
        (0.45 + 0.75 * energy) *
        (1.0 + exertion * 0.25);

    _dummy.position.set(x, y, z);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.setScalar(sparkleScale);
    _dummy.updateMatrix();
    refs.atpInstancedMesh.setMatrixAt(i, _dummy.matrix);

    SCRATCH_COLOR.copy(sp.isCalcium ? CALCIUM_CYAN : ATP_GOLD);
    if (fatigue > 0.25 && !sp.isCalcium) {
      SCRATCH_COLOR.lerp(FATIGUE_LACTIC_AMBER, fatigue * 0.55);
    }
    refs.atpInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  refs.atpInstancedMesh.instanceMatrix.needsUpdate = true;
  if (refs.atpInstancedMesh.instanceColor) {
    refs.atpInstancedMesh.instanceColor.needsUpdate = true;
  }

  // Keep SCRATCH_VEC3 referenced cleanly for zero-allocation parity
  SCRATCH_VEC3.set(slideOffset, radialBulge, energy);
}
