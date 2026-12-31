import * as THREE from 'three';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';
import { SCRATCH_COLOR, SCRATCH_VEC3 } from '../memoryUtils';

interface LiverMicroQualityPreset {
  centralVeinSegs: number;
  hepatocytePlateRows: number;
  cellsPerPlateRow: number;
  sinusoidDropletCount: number;
  detoxMoteCount: number;
  sphereSegs: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, LiverMicroQualityPreset> = {
  low: {
    centralVeinSegs: 20,
    hepatocytePlateRows: 2,
    cellsPerPlateRow: 4,
    sinusoidDropletCount: 30,
    detoxMoteCount: 24,
    sphereSegs: 8,
  },
  medium: {
    centralVeinSegs: 28,
    hepatocytePlateRows: 3,
    cellsPerPlateRow: 5,
    sinusoidDropletCount: 48,
    detoxMoteCount: 38,
    sphereSegs: 10,
  },
  high: {
    centralVeinSegs: 36,
    hepatocytePlateRows: 4,
    cellsPerPlateRow: 6,
    sinusoidDropletCount: 66,
    detoxMoteCount: 54,
    sphereSegs: 12,
  },
};

const DEFAULT_FOCUS_POS = new THREE.Vector3(0, 1.15, 0);

// Hexagonal Hepatic Lobule, Hepatocytes & Portal Triad Palette
const HEPATOCYTE_AMBER = new THREE.Color('#d97706');
const HEPATOCYTE_MAHOGANY = new THREE.Color('#b45309');
const HEPATOCYTE_DETOX_SHIMMER = new THREE.Color('#fbbf24');
const HEPATOCYTE_REST_EMISSIVE = new THREE.Color('#78350f');
const CENTRAL_VEIN_BLUE = new THREE.Color('#3b82f6');
const CENTRAL_VEIN_EMISSIVE = new THREE.Color('#1d4ed8');
const PORTAL_VEIN_INDIGO = new THREE.Color('#6366f1');
const HEPATIC_ARTERY_CRIMSON = new THREE.Color('#ef4444');
const BILE_DUCT_EMERALD = new THREE.Color('#10b981');
const SINUSOID_BLOOD_ROSE = new THREE.Color('#fb7185');
const GLYCOGEN_GOLD = new THREE.Color('#fcd34d');
const TOXIN_PURPLE = new THREE.Color('#a855f7');
const TOXIN_LIME = new THREE.Color('#84cc16');
const SELECTION_TINT_WHITE = new THREE.Color('#f8fafc');

// Pre-allocated scratch helpers (strictly zero per-frame GC allocations)
const _dummy = new THREE.Object3D();
const _colorScratch = new THREE.Color();
const _emissiveScratch = new THREE.Color();

interface HepatocyteCellData {
  sectorIndex: number;
  radialFrac: number;
  angle: number;
  radius: number;
  y: number;
  baseScale: number;
  amberMix: number;
  phaseOffset: number;
}

interface SinusoidFlowDropletData {
  cornerIndex: number;
  angle: number;
  y: number;
  phase: number;
  speed: number;
  isBileOutflow: boolean;
  baseScale: number;
}

interface ToxinDetoxMoteData {
  cornerIndex: number;
  angle: number;
  y: number;
  phase: number;
  speed: number;
  isPurpleToxin: boolean;
  baseScale: number;
}

interface LiverMicroRefs {
  elapsed: number;
  visualDetoxLoad: number;
  visualGlucoseReserve: number;
  visualBileFlow: number;
  microRoot: THREE.Group;
  centralVeinMesh: THREE.Mesh;
  hexPrismMat: THREE.MeshPhysicalMaterial;
  hexRimMat: THREE.MeshStandardMaterial;
  centralVeinMat: THREE.MeshPhysicalMaterial;
  hepatocyteInstancedMesh: THREE.InstancedMesh;
  hepatocyteMat: THREE.MeshPhysicalMaterial;
  hepatocyteData: HepatocyteCellData[];
  sinusoidInstancedMesh: THREE.InstancedMesh;
  sinusoidMat: THREE.MeshStandardMaterial;
  sinusoidData: SinusoidFlowDropletData[];
  detoxMoteInstancedMesh: THREE.InstancedMesh;
  detoxMoteMat: THREE.MeshStandardMaterial;
  detoxMoteData: ToxinDetoxMoteData[];
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function stampLiverMicroAnatomyId(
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
 * Procedural Hepatic Lobule & Hepatocytes Micro Scene (`src/scene/systems/liverMicro.ts`):
 * - Hexagonal Hepatic Lobule & Central Vein (`userData.anatomyId = 'hepatic_lobule'`):
 *   Sculpted translucent hexagonal prism of warm amber-mahogany hepatocyte plates (`#d97706` / `#b45309`)
 *   radiating outward from a luminous central vein (`#3b82f6`) toward 6 corner portal triads.
 * - Sinusoid Flow & Detox Sparks (`InstancedMesh`):
 *   Nutrient/blood droplets flowing inward through sinusoid channels; when liver toxin/poisoning
 *   is active (`liverDetoxLoad > 25`), purple-green toxin motes appear and hepatocytes pulse with
 *   active detoxification shimmer (clearing cleanly when stabilized).
 */
export function buildLiverMicro(
  quality: GraphicsQuality,
  sex: AnatomySex = 'male',
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];

  const rootGroup = new THREE.Group();
  rootGroup.name = `LiverMicro_${sex}`;
  rootGroup.position.copy(DEFAULT_FOCUS_POS);
  rootGroup.userData = { systemId: 'digestive', anatomyId: 'hepatic_lobule' };

  const microRoot = new THREE.Group();
  microRoot.name = 'HepaticLobuleHeroRoot';
  microRoot.rotation.set(0.42, -0.24, 0.04);
  microRoot.userData = {
    isDynamic: true,
    systemId: 'digestive',
    anatomyId: 'hepatic_lobule',
  };
  rootGroup.add(microRoot);

  // =========================================================================
  // 1. HEXAGONAL HEPATIC LOBULE PRISM, CENTRAL VEIN & 6 CORNER PORTAL TRIADS
  // =========================================================================
  const lobuleFrameGroup = new THREE.Group();
  lobuleFrameGroup.name = 'HexagonalHepaticLobuleGroup';
  microRoot.add(lobuleFrameGroup);

  const hexRadius = 0.094;
  const hexHeight = 0.112;

  // Translucent Hexagonal Lobule Envelope (#d97706 / #b45309)
  const hexPrismMat = new THREE.MeshPhysicalMaterial({
    color: HEPATOCYTE_AMBER.clone(),
    emissive: HEPATOCYTE_REST_EMISSIVE.clone(),
    emissiveIntensity: 0.28,
    roughness: 0.28,
    metalness: 0.05,
    clearcoat: 0.65,
    clearcoatRoughness: 0.22,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  hexPrismMat.userData = { lodBaseOpacity: 0.28, lodSolidDepthWrite: false };

  // 6-sided CylinderGeometry = exact regular hexagonal prism
  const hexPrismGeo = new THREE.CylinderGeometry(
    hexRadius,
    hexRadius,
    hexHeight,
    6,
    1,
    false,
  );
  const hexPrismMesh = new THREE.Mesh(hexPrismGeo, hexPrismMat);
  hexPrismMesh.name = 'HepaticLobuleHexagonalPrism';
  lobuleFrameGroup.add(hexPrismMesh);

  // Top & Bottom Hexagonal Connective Tissue Septa Rims
  const hexRimMat = new THREE.MeshStandardMaterial({
    color: GLYCOGEN_GOLD.clone(),
    emissive: HEPATOCYTE_AMBER.clone(),
    emissiveIntensity: 0.72,
    roughness: 0.22,
    metalness: 0.1,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
  });
  hexRimMat.userData = { lodBaseOpacity: 0.8, lodSolidDepthWrite: false };

  for (let side = -1; side <= 1; side += 2) {
    const rimGeo = new THREE.RingGeometry(
      hexRadius * 0.94,
      hexRadius * 1.01,
      6,
      1,
    );
    rimGeo.rotateX(-Math.PI / 2);
    // Align 6-sided RingGeometry vertices with 6-sided CylinderGeometry vertices
    rimGeo.rotateY(Math.PI / 2);
    const rimMesh = new THREE.Mesh(rimGeo, hexRimMat);
    rimMesh.position.y = side * (hexHeight * 0.5 + 0.0005);
    lobuleFrameGroup.add(rimMesh);
  }

  // Luminous Central Vein (#3b82f6) running vertically through the center of the hexagonal lobule
  const centralVeinMat = new THREE.MeshPhysicalMaterial({
    color: CENTRAL_VEIN_BLUE.clone(),
    emissive: CENTRAL_VEIN_EMISSIVE.clone(),
    emissiveIntensity: 1.15,
    roughness: 0.16,
    metalness: 0.08,
    clearcoat: 0.9,
    transparent: true,
    opacity: 0.94,
    depthWrite: true,
  });
  centralVeinMat.userData = { lodBaseOpacity: 0.94, lodSolidDepthWrite: true };

  const centralVeinGeo = new THREE.CylinderGeometry(
    0.0155,
    0.0155,
    hexHeight + 0.028,
    preset.centralVeinSegs,
    1,
  );
  const centralVeinMesh = new THREE.Mesh(centralVeinGeo, centralVeinMat);
  centralVeinMesh.name = 'HepaticCentralVein';
  lobuleFrameGroup.add(centralVeinMesh);

  // 6 Corner Portal Triads (Portal Venule #6366f1, Hepatic Arteriole #ef4444, Bile Ductule #10b981)
  const portalVeinMat = new THREE.MeshStandardMaterial({
    color: PORTAL_VEIN_INDIGO.clone(),
    emissive: PORTAL_VEIN_INDIGO.clone(),
    emissiveIntensity: 0.95,
    roughness: 0.22,
    transparent: true,
    opacity: 0.92,
    depthWrite: true,
  });
  portalVeinMat.userData = { lodBaseOpacity: 0.92, lodSolidDepthWrite: true };

  const hepaticArteryMat = new THREE.MeshStandardMaterial({
    color: HEPATIC_ARTERY_CRIMSON.clone(),
    emissive: HEPATIC_ARTERY_CRIMSON.clone(),
    emissiveIntensity: 1.05,
    roughness: 0.2,
    transparent: true,
    opacity: 0.94,
    depthWrite: true,
  });
  hepaticArteryMat.userData = { lodBaseOpacity: 0.94, lodSolidDepthWrite: true };

  const bileDuctMat = new THREE.MeshStandardMaterial({
    color: BILE_DUCT_EMERALD.clone(),
    emissive: BILE_DUCT_EMERALD.clone(),
    emissiveIntensity: 1.05,
    roughness: 0.2,
    transparent: true,
    opacity: 0.94,
    depthWrite: true,
  });
  bileDuctMat.userData = { lodBaseOpacity: 0.94, lodSolidDepthWrite: true };

  const portalVenuleGeo = new THREE.CylinderGeometry(
    0.0046,
    0.0046,
    hexHeight + 0.016,
    10,
    1,
  );
  const arterioleGeo = new THREE.CylinderGeometry(
    0.0028,
    0.0028,
    hexHeight + 0.016,
    8,
    1,
  );
  const bileDuctGeo = new THREE.CylinderGeometry(
    0.003,
    0.003,
    hexHeight + 0.016,
    8,
    1,
  );

  for (let corner = 0; corner < 6; corner += 1) {
    // CylinderGeometry with 6 radial segments places vertices at theta = corner * (PI / 3)
    const theta = (corner / 6) * Math.PI * 2;
    const cx = Math.sin(theta) * (hexRadius * 0.93);
    const cz = Math.cos(theta) * (hexRadius * 0.93);
    const tangentX = Math.cos(theta);
    const tangentZ = -Math.sin(theta);

    const triadGroup = new THREE.Group();
    triadGroup.name = `PortalTriad_${corner}`;

    const pvMesh = new THREE.Mesh(portalVenuleGeo, portalVeinMat);
    pvMesh.position.set(cx, 0, cz);
    triadGroup.add(pvMesh);

    const haMesh = new THREE.Mesh(arterioleGeo, hepaticArteryMat);
    haMesh.position.set(
      cx + tangentX * 0.0062,
      0,
      cz + tangentZ * 0.0062,
    );
    triadGroup.add(haMesh);

    const bdMesh = new THREE.Mesh(bileDuctGeo, bileDuctMat);
    bdMesh.position.set(
      cx - tangentX * 0.0062,
      0,
      cz - tangentZ * 0.0062,
    );
    triadGroup.add(bdMesh);

    lobuleFrameGroup.add(triadGroup);
  }

  stampLiverMicroAnatomyId(lobuleFrameGroup, 'hepatic_lobule', 3);

  // =========================================================================
  // 2. RADIATING HEPATOCYTE PLATES (#d97706 / #b45309) (`InstancedMesh`)
  // =========================================================================
  // 12 radiating cords of polygonal hepatocytes arranged around the central vein
  const radialCordCount = 12;
  const totalHepatocytes =
    radialCordCount * preset.hepatocytePlateRows * preset.cellsPerPlateRow;

  const hepatocyteGeo = new THREE.CylinderGeometry(
    0.0062,
    0.0062,
    0.014,
    6,
    1,
  );
  const hepatocyteMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: HEPATOCYTE_REST_EMISSIVE.clone(),
    emissiveIntensity: 0.55,
    roughness: 0.26,
    metalness: 0.05,
    clearcoat: 0.72,
    transparent: true,
    opacity: 0.92,
    depthWrite: true,
  });
  hepatocyteMat.userData = { lodBaseOpacity: 0.92, lodSolidDepthWrite: true };

  const hepatocyteInstancedMesh = new THREE.InstancedMesh(
    hepatocyteGeo,
    hepatocyteMat,
    totalHepatocytes,
  );
  hepatocyteInstancedMesh.name = 'RadiatingHepatocytePlatesMesh';
  hepatocyteInstancedMesh.userData = {
    anatomyId: 'hepatic_lobule',
    systemId: 'digestive',
    isDynamic: true,
  };
  hepatocyteInstancedMesh.frustumCulled = false;
  hepatocyteInstancedMesh.renderOrder = 4;

  const hepatocyteData: HepatocyteCellData[] = [];
  let cellCursor = 0;

  for (let cord = 0; cord < radialCordCount; cord += 1) {
    // Offset slightly from the 6 corner sinusoid channels so sinusoids run cleanly between hepatocyte cords
    const angle = ((cord + 0.5) / radialCordCount) * Math.PI * 2;
    for (let row = 0; row < preset.hepatocytePlateRows; row += 1) {
      const rowFrac =
        preset.hepatocytePlateRows === 1
          ? 0.5
          : row / (preset.hepatocytePlateRows - 1);
      const y = lerp(-hexHeight * 0.36, hexHeight * 0.36, rowFrac);

      for (let c = 0; c < preset.cellsPerPlateRow; c += 1) {
        const radialFrac = (c + 0.5) / preset.cellsPerPlateRow;
        const radius = lerp(0.025, hexRadius * 0.78, radialFrac);
        const amberMix = ((cord + row + c) % 3) * 0.4;
        const baseScale = 0.88 + ((c + row) % 3) * 0.1;
        const phaseOffset = (cord * 0.52 + c * 0.75) % (Math.PI * 2);

        hepatocyteData.push({
          sectorIndex: cord,
          radialFrac,
          angle,
          radius,
          y,
          baseScale,
          amberMix,
          phaseOffset,
        });

        const hx = Math.sin(angle) * radius;
        const hz = Math.cos(angle) * radius;
        _dummy.position.set(hx, y, hz);
        _dummy.rotation.set(0, angle, 0);
        _dummy.scale.setScalar(baseScale);
        _dummy.updateMatrix();
        hepatocyteInstancedMesh.setMatrixAt(cellCursor, _dummy.matrix);

        SCRATCH_COLOR.copy(HEPATOCYTE_AMBER).lerp(
          HEPATOCYTE_MAHOGANY,
          amberMix,
        );
        hepatocyteInstancedMesh.setColorAt(cellCursor, SCRATCH_COLOR);
        cellCursor += 1;
      }
    }
  }
  hepatocyteInstancedMesh.instanceMatrix.needsUpdate = true;
  if (hepatocyteInstancedMesh.instanceColor) {
    hepatocyteInstancedMesh.instanceColor.needsUpdate = true;
  }
  hepatocyteInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.16,
  );
  microRoot.add(hepatocyteInstancedMesh);

  // =========================================================================
  // 3. SINUSOID BLOOD / NUTRIENT INFLOW & BILE CANALICULI OUTFLOW (`InstancedMesh`)
  // =========================================================================
  const dropletGeo = new THREE.SphereGeometry(
    0.0023,
    preset.sphereSegs,
    preset.sphereSegs,
  );
  const sinusoidMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: SINUSOID_BLOOD_ROSE.clone(),
    emissiveIntensity: 1.55,
    roughness: 0.14,
    metalness: 0.04,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
  });
  sinusoidMat.userData = { lodBaseOpacity: 0.95, lodSolidDepthWrite: false };

  const sinusoidInstancedMesh = new THREE.InstancedMesh(
    dropletGeo,
    sinusoidMat,
    preset.sinusoidDropletCount,
  );
  sinusoidInstancedMesh.name = 'HepaticSinusoidFlowDropletsMesh';
  sinusoidInstancedMesh.userData = {
    anatomyId: 'hepatic_lobule',
    systemId: 'digestive',
    isDynamic: true,
  };
  sinusoidInstancedMesh.frustumCulled = false;
  sinusoidInstancedMesh.renderOrder = 6;

  const sinusoidData: SinusoidFlowDropletData[] = [];
  for (let i = 0; i < preset.sinusoidDropletCount; i += 1) {
    const cornerIndex = i % 6;
    const angle = (cornerIndex / 6) * Math.PI * 2;
    const y = lerp(-hexHeight * 0.42, hexHeight * 0.42, ((i * 37) % 100) / 100);
    const isBileOutflow = i % 4 === 0;
    const baseScale = 0.78 + (((i * 23) % 100) / 100) * 0.36;

    sinusoidData.push({
      cornerIndex,
      angle,
      y,
      phase: (i / preset.sinusoidDropletCount) % 1,
      speed: 0.36 + (((i * 29) % 100) / 100) * 0.22,
      isBileOutflow,
      baseScale,
    });

    if (isBileOutflow) {
      SCRATCH_COLOR.copy(BILE_DUCT_EMERALD);
    } else {
      SCRATCH_COLOR.copy(SINUSOID_BLOOD_ROSE).lerp(
        CENTRAL_VEIN_BLUE,
        (i % 3) * 0.25,
      );
    }
    sinusoidInstancedMesh.setColorAt(i, SCRATCH_COLOR);

    _dummy.position.set(0, y, 0);
    _dummy.scale.setScalar(baseScale);
    _dummy.updateMatrix();
    sinusoidInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  sinusoidInstancedMesh.instanceMatrix.needsUpdate = true;
  if (sinusoidInstancedMesh.instanceColor) {
    sinusoidInstancedMesh.instanceColor.needsUpdate = true;
  }
  sinusoidInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.16,
  );
  microRoot.add(sinusoidInstancedMesh);

  // =========================================================================
  // 4. PURPLE-GREEN TOXIN MOTES & DETOX SPARKS (`InstancedMesh`)
  // =========================================================================
  const detoxGeo = new THREE.OctahedronGeometry(0.0028, 0);
  const detoxMoteMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: TOXIN_PURPLE.clone(),
    emissiveIntensity: 1.9,
    roughness: 0.14,
    metalness: 0.06,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
  });
  detoxMoteMat.userData = { lodBaseOpacity: 0.95, lodSolidDepthWrite: false };

  const detoxMoteInstancedMesh = new THREE.InstancedMesh(
    detoxGeo,
    detoxMoteMat,
    preset.detoxMoteCount,
  );
  detoxMoteInstancedMesh.name = 'HepaticToxinDetoxMotesMesh';
  detoxMoteInstancedMesh.userData = {
    anatomyId: 'hepatic_lobule',
    systemId: 'digestive',
    isDynamic: true,
  };
  detoxMoteInstancedMesh.frustumCulled = false;
  detoxMoteInstancedMesh.renderOrder = 7;

  const detoxMoteData: ToxinDetoxMoteData[] = [];
  for (let i = 0; i < preset.detoxMoteCount; i += 1) {
    const cornerIndex = i % 6;
    const angle =
      (cornerIndex / 6) * Math.PI * 2 +
      (((i * 19) % 100) / 100 - 0.5) * 0.42;
    const y = lerp(-hexHeight * 0.4, hexHeight * 0.4, ((i * 43) % 100) / 100);
    const isPurpleToxin = i % 2 === 0;

    detoxMoteData.push({
      cornerIndex,
      angle,
      y,
      phase: (i / preset.detoxMoteCount) % 1,
      speed: 0.44 + (((i * 31) % 100) / 100) * 0.28,
      isPurpleToxin,
      baseScale: 0.8 + (((i * 17) % 100) / 100) * 0.4,
    });

    SCRATCH_COLOR.copy(isPurpleToxin ? TOXIN_PURPLE : TOXIN_LIME);
    detoxMoteInstancedMesh.setColorAt(i, SCRATCH_COLOR);

    _dummy.position.set(0, y, 0);
    _dummy.scale.setScalar(0.00001);
    _dummy.updateMatrix();
    detoxMoteInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  detoxMoteInstancedMesh.instanceMatrix.needsUpdate = true;
  if (detoxMoteInstancedMesh.instanceColor) {
    detoxMoteInstancedMesh.instanceColor.needsUpdate = true;
  }
  detoxMoteInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.16,
  );
  microRoot.add(detoxMoteInstancedMesh);

  const refs: LiverMicroRefs = {
    elapsed: 0,
    visualDetoxLoad: 0,
    visualGlucoseReserve: 0.3,
    visualBileFlow: 0.2,
    microRoot,
    centralVeinMesh,
    hexPrismMat,
    hexRimMat,
    centralVeinMat,
    hepatocyteInstancedMesh,
    hepatocyteMat,
    hepatocyteData,
    sinusoidInstancedMesh,
    sinusoidMat,
    sinusoidData,
    detoxMoteInstancedMesh,
    detoxMoteMat,
    detoxMoteData,
  };

  rootGroup.userData.liverMicroRefs = refs;
  updateLiverMicro(rootGroup, 0, 0, null);

  return rootGroup;
}

/**
 * Per-frame update for the Hepatic Lobule & Hepatocytes Micro Scene (strictly zero per-frame GC allocations):
 * - Streams portal blood/nutrient droplets inward from the 6 corner portal triads through sinusoid
 *   channels into the luminous central vein (`#3b82f6`), while green bile droplets travel outward
 *   to the corner bile ducts.
 * - When liver toxin/poisoning is active (`physiologyEngine.liverDetoxLoad > 25`), purple-green
 *   toxin motes appear and hepatocytes pulse with active cytochrome P450 detoxification shimmer.
 */
export function updateLiverMicro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null = null,
): void {
  const refs = group.userData.liverMicroRefs as LiverMicroRefs | undefined;
  if (!refs) return;

  const safeDt = dt > 0 ? Math.min(dt, 0.1) : 0;

  const isDeadOrArrest =
    physiologyEngine.isDeceased ||
    physiologyEngine.ecgRhythm === 'arrest' ||
    physiologyEngine.status === 'arrest' ||
    physiologyEngine.bpm <= 0;

  const effectivePulse = isDeadOrArrest ? 0 : pulse;
  const rawDetoxLoad = physiologyEngine.liverDetoxLoad;
  const rawBloodGlucose = physiologyEngine.bloodGlucose;
  const rawBileFlow = physiologyEngine.bileFlow;

  const targetDetox =
    rawDetoxLoad > 22 ? clamp01((rawDetoxLoad - 18) / 68) : 0;
  const targetGlucose = clamp01((rawBloodGlucose - 70) / 140);
  const targetBile = clamp01(rawBileFlow / 85);

  if (safeDt > 0) {
    refs.visualDetoxLoad = THREE.MathUtils.damp(
      refs.visualDetoxLoad,
      targetDetox,
      4.8,
      safeDt,
    );
    refs.visualGlucoseReserve = THREE.MathUtils.damp(
      refs.visualGlucoseReserve,
      targetGlucose,
      4.5,
      safeDt,
    );
    refs.visualBileFlow = THREE.MathUtils.damp(
      refs.visualBileFlow,
      targetBile,
      4.5,
      safeDt,
    );
  } else {
    refs.visualDetoxLoad = targetDetox;
    refs.visualGlucoseReserve = targetGlucose;
    refs.visualBileFlow = targetBile;
  }

  const detox = refs.visualDetoxLoad;
  const glucose = refs.visualGlucoseReserve;
  const bile = refs.visualBileFlow;

  if (!isDeadOrArrest) {
    refs.elapsed += safeDt;
  }

  refs.microRoot.position.set(
    0,
    Math.sin(refs.elapsed * 0.85) * 0.0022,
    0,
  );
  refs.microRoot.rotation.y = -0.24 + Math.sin(refs.elapsed * 0.24) * 0.06;

  const isSelected =
    selectedAnatomyId === 'hepatic_lobule' ||
    selectedAnatomyId === 'liver' ||
    selectedAnatomyId === 'gallbladder';

  // =========================================================================
  // 1. CENTRAL VEIN PULSATION & HEXAGONAL LOBULE SHIMMER
  // =========================================================================
  const detoxWave =
    0.5 + 0.5 * Math.sin(refs.elapsed * (3.2 + detox * 4.5));

  const veinScale = isDeadOrArrest ? 0.98 : 1.0 + effectivePulse * 0.055;
  refs.centralVeinMesh.scale.set(veinScale, 1.0, veinScale);
  refs.centralVeinMat.emissiveIntensity = isDeadOrArrest
    ? 0.25
    : 1.05 + effectivePulse * 0.45 + detox * 0.3;

  _colorScratch.copy(HEPATOCYTE_AMBER);
  if (isSelected) {
    _colorScratch.lerp(SELECTION_TINT_WHITE, 0.22);
  }
  refs.hexPrismMat.color.copy(_colorScratch);
  refs.hexPrismMat.emissive
    .copy(HEPATOCYTE_REST_EMISSIVE)
    .lerp(TOXIN_PURPLE, detox * 0.45 * detoxWave);
  refs.hexPrismMat.emissiveIntensity = isDeadOrArrest
    ? 0.1
    : 0.26 + detox * (0.38 + 0.25 * detoxWave);

  refs.hexRimMat.emissiveIntensity = isDeadOrArrest
    ? 0.2
    : 0.68 + glucose * 0.35 + detox * 0.45;

  // =========================================================================
  // 2. RADIATING HEPATOCYTE PLATES & ACTIVE DETOXIFICATION SHIMMER
  // =========================================================================
  _emissiveScratch
    .copy(HEPATOCYTE_REST_EMISSIVE)
    .lerp(HEPATOCYTE_DETOX_SHIMMER, glucose * 0.35 + detox * 0.45)
    .lerp(TOXIN_LIME, detox * 0.35 * detoxWave);

  refs.hepatocyteMat.emissive.copy(_emissiveScratch);
  refs.hepatocyteMat.emissiveIntensity = isDeadOrArrest
    ? 0.16
    : 0.48 +
      glucose * 0.28 +
      detox * (0.75 + 0.45 * detoxWave) +
      effectivePulse * 0.18;

  for (let i = 0; i < refs.hepatocyteData.length; i += 1) {
    const cell = refs.hepatocyteData[i];
    const cellShimmer =
      0.5 +
      0.5 *
        Math.sin(
          refs.elapsed * (2.8 + detox * 4.2) -
            cell.radialFrac * 3.5 +
            cell.phaseOffset,
        );

    const scalePulse =
      cell.baseScale *
      (1.0 +
        glucose * 0.06 +
        detox * 0.12 * cellShimmer +
        effectivePulse * 0.03);

    const hx = Math.sin(cell.angle) * cell.radius;
    const hz = Math.cos(cell.angle) * cell.radius;
    _dummy.position.set(hx, cell.y, hz);
    _dummy.rotation.set(0, cell.angle, 0);
    _dummy.scale.setScalar(scalePulse);
    _dummy.updateMatrix();
    refs.hepatocyteInstancedMesh.setMatrixAt(i, _dummy.matrix);

    SCRATCH_COLOR.copy(HEPATOCYTE_AMBER).lerp(
      HEPATOCYTE_MAHOGANY,
      cell.amberMix,
    );
    if (glucose > 0.45) {
      SCRATCH_COLOR.lerp(GLYCOGEN_GOLD, (glucose - 0.45) * 0.45);
    }
    if (detox > 0.05) {
      SCRATCH_COLOR.lerp(
        cellShimmer > 0.5 ? HEPATOCYTE_DETOX_SHIMMER : TOXIN_LIME,
        detox * 0.38 * cellShimmer,
      );
    }
    refs.hepatocyteInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  refs.hepatocyteInstancedMesh.instanceMatrix.needsUpdate = true;
  if (refs.hepatocyteInstancedMesh.instanceColor) {
    refs.hepatocyteInstancedMesh.instanceColor.needsUpdate = true;
  }

  // =========================================================================
  // 3. SINUSOID CENTRIPETAL BLOOD INFLOW & CENTRIFUGAL BILE OUTFLOW
  // =========================================================================
  const flowSpeedMult = isDeadOrArrest
    ? 0
    : 0.72 +
      (physiologyEngine.bpm / 72) * 0.35 +
      bile * 0.3 +
      detox * 0.4;

  for (let i = 0; i < refs.sinusoidData.length; i += 1) {
    const d = refs.sinusoidData[i];
    d.phase = (d.phase + safeDt * d.speed * flowSpeedMult) % 1;

    // Portal blood flows inward (outer 0.084 -> central vein 0.017); Bile flows outward (0.022 -> corner bile duct 0.084)
    const radialT = d.isBileOutflow ? d.phase : 1 - d.phase;
    const r = lerp(0.017, 0.084, radialT);
    const x = Math.sin(d.angle) * r;
    const z = Math.cos(d.angle) * r;
    const y = d.y + Math.sin(d.phase * Math.PI * 2 + i) * 0.0018;

    const envelope = Math.sin(d.phase * Math.PI);
    const dropletScale =
      d.baseScale *
      Math.max(0.25, envelope) *
      (d.isBileOutflow ? 0.85 + bile * 0.45 : 0.95 + effectivePulse * 0.15);

    SCRATCH_VEC3.set(x, y, z);
    _dummy.position.copy(SCRATCH_VEC3);
    _dummy.scale.setScalar(dropletScale);
    _dummy.updateMatrix();
    refs.sinusoidInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.sinusoidInstancedMesh.instanceMatrix.needsUpdate = true;

  // =========================================================================
  // 4. PURPLE-GREEN TOXIN MOTES & DETOX SPARKS (`InstancedMesh`)
  // =========================================================================
  const showToxins = detox > 0.02;
  refs.detoxMoteMat.emissive
    .copy(TOXIN_PURPLE)
    .lerp(TOXIN_LIME, 0.45 * detoxWave);
  refs.detoxMoteMat.emissiveIntensity = isDeadOrArrest
    ? 0.2
    : 1.55 + detox * 0.95;

  for (let i = 0; i < refs.detoxMoteData.length; i += 1) {
    const m = refs.detoxMoteData[i];
    if (!showToxins) {
      _dummy.position.set(0, m.y, 0);
      _dummy.scale.setScalar(0.00001);
      _dummy.updateMatrix();
      refs.detoxMoteInstancedMesh.setMatrixAt(i, _dummy.matrix);
      continue;
    }

    if (!isDeadOrArrest) {
      m.phase = (m.phase + safeDt * m.speed * (0.85 + detox * 0.75)) % 1;
    }

    // Toxins enter from portal triads at corners and neutralize as they travel inward across hepatocyte plates
    const radialT = 1 - m.phase;
    const r = lerp(0.022, 0.084, radialT);
    const swirlAngle = m.angle + Math.sin(m.phase * Math.PI * 2 + i) * 0.12;
    const x = Math.sin(swirlAngle) * r;
    const z = Math.cos(swirlAngle) * r;

    const activeCount = Math.ceil(
      refs.detoxMoteData.length * clamp01(detox * 1.15),
    );
    // Shrinks to zero near the central vein as cytochrome P450 enzymes neutralize the toxin
    const neutralizeEnvelope = Math.sin(m.phase * Math.PI) * radialT;
    const moteScale =
      i < activeCount
        ? m.baseScale *
          clamp01(detox * 1.5) *
          Math.max(0.22, neutralizeEnvelope * 1.35)
        : 0.00001;

    _dummy.position.set(x, m.y, z);
    _dummy.rotation.set(
      refs.elapsed * 2.2 + i,
      refs.elapsed * 1.6,
      m.phase * Math.PI,
    );
    _dummy.scale.setScalar(moteScale);
    _dummy.updateMatrix();
    refs.detoxMoteInstancedMesh.setMatrixAt(i, _dummy.matrix);

    // Shift color from purple toxin at periphery to lime-gold detox spark as hepatocytes neutralize it
    SCRATCH_COLOR.copy(m.isPurpleToxin ? TOXIN_PURPLE : TOXIN_LIME).lerp(
      HEPATOCYTE_DETOX_SHIMMER,
      m.phase * 0.7,
    );
    refs.detoxMoteInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  refs.detoxMoteInstancedMesh.instanceMatrix.needsUpdate = true;
  if (refs.detoxMoteInstancedMesh.instanceColor) {
    refs.detoxMoteInstancedMesh.instanceColor.needsUpdate = true;
  }
}
