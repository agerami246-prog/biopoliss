import * as THREE from 'three';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';

interface SkinMicroQualityPreset {
  surfaceSegmentsX: number;
  surfaceSegmentsZ: number;
  sweatGlandCount: number;
  sweatTubularSegments: number;
  sweatRadialSegments: number;
  capillaryCount: number;
  capillaryTubularSegments: number;
  capillaryRadialSegments: number;
  adipocyteCount: number;
  adipocyteSegments: number;
  repairParticleCount: number;
  heatParticleCount: number;
  poreRadialSegments: number;
  poreTubularSegments: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, SkinMicroQualityPreset> = {
  low: {
    surfaceSegmentsX: 8,
    surfaceSegmentsZ: 6,
    sweatGlandCount: 2,
    sweatTubularSegments: 26,
    sweatRadialSegments: 6,
    capillaryCount: 2,
    capillaryTubularSegments: 18,
    capillaryRadialSegments: 5,
    adipocyteCount: 14,
    adipocyteSegments: 7,
    repairParticleCount: 28,
    heatParticleCount: 28,
    poreRadialSegments: 6,
    poreTubularSegments: 14,
  },
  medium: {
    surfaceSegmentsX: 16,
    surfaceSegmentsZ: 12,
    sweatGlandCount: 3,
    sweatTubularSegments: 42,
    sweatRadialSegments: 8,
    capillaryCount: 4,
    capillaryTubularSegments: 28,
    capillaryRadialSegments: 7,
    adipocyteCount: 26,
    adipocyteSegments: 10,
    repairParticleCount: 54,
    heatParticleCount: 54,
    poreRadialSegments: 8,
    poreTubularSegments: 22,
  },
  high: {
    surfaceSegmentsX: 24,
    surfaceSegmentsZ: 18,
    sweatGlandCount: 4,
    sweatTubularSegments: 60,
    sweatRadialSegments: 10,
    capillaryCount: 6,
    capillaryTubularSegments: 38,
    capillaryRadialSegments: 9,
    adipocyteCount: 42,
    adipocyteSegments: 12,
    repairParticleCount: 90,
    heatParticleCount: 90,
    poreRadialSegments: 10,
    poreTubularSegments: 28,
  },
};

const CHEST_FOCUS_POS = new THREE.Vector3(0, 1.25, 0.02);

// Tissue block dimensions tailored to Micro camera distance (~0.38–0.75)
const BLOCK_WIDTH = 0.27;
const BLOCK_DEPTH = 0.21;

const HYPODERMIS_HEIGHT = 0.05;
const HYPODERMIS_Y = -0.056; // [-0.081 .. -0.031]

const DERMIS_HEIGHT = 0.072;
const DERMIS_Y = 0.007; // [-0.029 .. +0.043]

const EPIDERMIS_HEIGHT = 0.028;
const EPIDERMIS_Y = 0.059; // [+0.045 .. +0.073]
const EPIDERMIS_TOP_Y = EPIDERMIS_Y + EPIDERMIS_HEIGHT * 0.5;

// Pre-allocated color & math scratch objects (zero per-frame allocations)
const _burnSurfaceColor = new THREE.Color(0xf97316);
const _burnSurfaceEmissive = new THREE.Color(0xdc2626);
const _burnDermisEmissive = new THREE.Color(0xea580c);
const _healTintColor = new THREE.Color(0x34d399);
const _cutPulseColor = new THREE.Color(0xf43f5e);
const _cutHealColor = new THREE.Color(0x10b981);

interface RepairParticleData {
  baseX: number;
  baseY: number;
  baseZ: number;
  offsetDir: number;
  phase: number;
  speed: number;
}

interface HeatParticleData {
  baseX: number;
  baseZ: number;
  heightOffset: number;
  speed: number;
  swayPhase: number;
  swayAmp: number;
}

interface SkinMicroRefs {
  elapsed: number;
  visualCut: number;
  visualBurn: number;
  tissueRoot: THREE.Group;
  epidermisMat: THREE.MeshPhysicalMaterial;
  dermisMat: THREE.MeshPhysicalMaterial;
  healthyEpidermisColor: THREE.Color;
  healthyEpidermisEmissive: THREE.Color;
  healthyDermisEmissive: THREE.Color;
  arterialCapillaryMat: THREE.MeshStandardMaterial;
  venousCapillaryMat: THREE.MeshStandardMaterial;
  sweatTubeMat: THREE.MeshPhysicalMaterial;
  sweatPoreMat: THREE.MeshBasicMaterial;
  sweatDroplets: THREE.Mesh[];
  sweatDropletBaseY: number[];
  // Dynamic Cut overlay
  cutGroup: THREE.Group;
  cutCoreMesh: THREE.Mesh;
  cutLipLeft: THREE.Mesh;
  cutLipRight: THREE.Mesh;
  cutCoreMat: THREE.MeshStandardMaterial;
  cutLipMat: THREE.MeshStandardMaterial;
  repairParticles: THREE.Points;
  repairParticleMat: THREE.PointsMaterial;
  repairParticleData: RepairParticleData[];
  // Dynamic Burn overlay
  burnOverlayMesh: THREE.Mesh;
  burnOverlayMat: THREE.MeshBasicMaterial;
  heatParticles: THREE.Points;
  heatParticleMat: THREE.PointsMaterial;
  heatParticleData: HeatParticleData[];
  // Base calibration ring
  stageRing: THREE.Mesh;
  stageRingMat: THREE.MeshBasicMaterial;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/**
 * Creates a subdivided skin layer slab with gentle organic papillary undulation
 * on its top and/or bottom faces so the histological tissue looks organic.
 */
function createOrganicLayerBox(
  width: number,
  height: number,
  depth: number,
  segX: number,
  segZ: number,
  options: {
    topWaveAmp: number;
    bottomWaveAmp: number;
    freqX: number;
    freqZ: number;
  },
): THREE.BoxGeometry {
  const geo = new THREE.BoxGeometry(width, height, depth, segX, 2, segZ);
  const pos = geo.attributes.position;
  const halfH = height * 0.5;

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);

    const wave =
      Math.sin(x * options.freqX) * Math.cos(z * options.freqZ) * 0.65 +
      Math.sin((x + z) * options.freqX * 0.72) * 0.35;

    if (y > halfH * 0.6 && options.topWaveAmp !== 0) {
      pos.setY(i, y + wave * options.topWaveAmp);
    } else if (y < -halfH * 0.6 && options.bottomWaveAmp !== 0) {
      pos.setY(i, y + wave * options.bottomWaveAmp);
    }
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a coiled secretory sweat gland curve starting in the lower dermis
 * and rising through the epidermis to an open surface pore.
 */
function createSweatGlandCurve(
  anchorX: number,
  anchorZ: number,
  seed: number,
): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = [];

  // 1. Tightly coiled secretory glomerulus nestled in lower dermis
  const coilCenterY = -0.014;
  const coilRadius = 0.0125;
  const coilTurns = 2.6;
  const coilSamples = 14;
  for (let i = 0; i < coilSamples; i += 1) {
    const t = i / (coilSamples - 1);
    const angle = seed * 1.7 + t * Math.PI * 2 * coilTurns;
    const r = coilRadius * (0.65 + 0.35 * Math.sin(t * Math.PI));
    const x = anchorX + Math.cos(angle) * r;
    const z = anchorZ + Math.sin(angle) * r;
    const y = coilCenterY + (t - 0.5) * 0.022 + Math.sin(angle * 2) * 0.0025;
    pts.push(new THREE.Vector3(x, y, z));
  }

  // 2. Gently undulating excretory duct ascending through dermis & epidermis
  const ductSteps = 7;
  const ductStartY = 0.002;
  const ductEndY = EPIDERMIS_TOP_Y + 0.002;
  for (let j = 1; j <= ductSteps; j += 1) {
    const u = j / ductSteps;
    const taper = 1 - u * 0.85;
    const waveX = Math.sin(u * Math.PI * 2.4 + seed) * 0.0055 * taper;
    const waveZ = Math.cos(u * Math.PI * 2.0 + seed * 1.3) * 0.0045 * taper;
    const y = ductStartY + (ductEndY - ductStartY) * u;
    pts.push(new THREE.Vector3(anchorX + waveX, y, anchorZ + waveZ));
  }

  return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.45);
}

/**
 * Phase 15 — Micro Skin Cross-Section, Sweat Glands & Dynamic Wound/Burn Repair.
 * Pure Vanilla Three.js procedural geometry with quality scaling and zero allocations in update().
 */
export function buildIntegumentaryMicro(
  quality: GraphicsQuality,
  sex: AnatomySex,
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];
  const isMale = sex === 'male';

  const rootGroup = new THREE.Group();
  rootGroup.name = `IntegumentaryMicro_${sex}`;
  rootGroup.position.copy(CHEST_FOCUS_POS);

  // Subtle upward tilt so front Micro camera clearly sees both top surface & all 3 layers
  const tissueRoot = new THREE.Group();
  tissueRoot.name = 'SkinCrossSectionBlock';
  tissueRoot.rotation.set(0.24, -0.34, 0);
  rootGroup.add(tissueRoot);

  // Palette coordinated with Male (cyan-emerald) & Female (rose-violet-cyan) BioPolis themes
  const healthyEpidermisColor = new THREE.Color(isMale ? 0x7dd3fc : 0xf0abfc);
  const healthyEpidermisEmissive = new THREE.Color(isMale ? 0x0284c7 : 0xa21caf);
  const healthyDermisColor = new THREE.Color(isMale ? 0x38bdf8 : 0xe879f9);
  const healthyDermisEmissive = new THREE.Color(isMale ? 0x0369a1 : 0x86198f);
  const hypodermisColor = new THREE.Color(isMale ? 0xfbbf24 : 0xfda4af);
  const hypodermisEmissive = new THREE.Color(isMale ? 0xb45309 : 0x9f1239);
  const accentHex = isMale ? 0x22d3ee : 0xf472b6;

  // =========================================================================
  // 1. HYPODERMIS (هیپودرم) — Soft Subcutaneous Base Layer + Adipose Lobules
  // =========================================================================
  const hypodermisGeo = createOrganicLayerBox(
    BLOCK_WIDTH,
    HYPODERMIS_HEIGHT,
    BLOCK_DEPTH,
    preset.surfaceSegmentsX,
    preset.surfaceSegmentsZ,
    { topWaveAmp: 0.0022, bottomWaveAmp: 0, freqX: 28, freqZ: 24 },
  );
  const hypodermisMat = new THREE.MeshPhysicalMaterial({
    color: hypodermisColor,
    emissive: hypodermisEmissive,
    emissiveIntensity: 0.42,
    roughness: 0.46,
    metalness: 0.04,
    clearcoat: 0.28,
    clearcoatRoughness: 0.4,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
  });
  hypodermisMat.userData = { lodBaseOpacity: 0.86 };
  const hypodermisMesh = new THREE.Mesh(hypodermisGeo, hypodermisMat);
  hypodermisMesh.name = 'HypodermisLayer';
  hypodermisMesh.position.y = HYPODERMIS_Y;
  hypodermisMesh.renderOrder = 1;
  tissueRoot.add(hypodermisMesh);

  // Subcutaneous adipose lobules (InstancedMesh) nestled inside hypodermis
  const adipocyteGeo = new THREE.SphereGeometry(
    0.011,
    preset.adipocyteSegments,
    Math.max(6, preset.adipocyteSegments - 2),
  );
  const adipocyteMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0xfde68a),
    emissive: new THREE.Color(0xd97706),
    emissiveIntensity: 0.55,
    roughness: 0.34,
    metalness: 0.05,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
  });
  adipocyteMat.userData = { lodBaseOpacity: 0.82 };
  const adipocytes = new THREE.InstancedMesh(
    adipocyteGeo,
    adipocyteMat,
    preset.adipocyteCount,
  );
  adipocytes.name = 'HypodermisAdipocytes';
  adipocytes.frustumCulled = false;
  adipocytes.renderOrder = 2;

  const dummy = new THREE.Object3D();
  const instanceTint = new THREE.Color();
  for (let i = 0; i < preset.adipocyteCount; i += 1) {
    const u = ((i * 53 + 17) % 100) / 100;
    const v = ((i * 79 + 31) % 100) / 100;
    const w = ((i * 37 + 11) % 100) / 100;
    const ax = (u - 0.5) * (BLOCK_WIDTH - 0.036);
    const ay = HYPODERMIS_Y + (w - 0.5) * (HYPODERMIS_HEIGHT - 0.02);
    const az = (v - 0.5) * (BLOCK_DEPTH - 0.036);
    const s = 0.72 + (((i * 29) % 100) / 100) * 0.56;

    dummy.position.set(ax, ay, az);
    dummy.rotation.set(i * 0.4, i * 0.7, i * 0.2);
    dummy.scale.set(s * 1.12, s * 0.84, s);
    dummy.updateMatrix();
    adipocytes.setMatrixAt(i, dummy.matrix);

    instanceTint.setHSL(0.11 + (i % 4) * 0.012, 0.82, 0.64);
    adipocytes.setColorAt(i, instanceTint);
  }
  adipocytes.instanceMatrix.needsUpdate = true;
  adipocytes.computeBoundingSphere();
  if (adipocytes.instanceColor) {
    adipocytes.instanceColor.needsUpdate = true;
  }
  tissueRoot.add(adipocytes);

  // =========================================================================
  // 2. DERMIS (درم) — Thicker Glowing Middle Layer + Microvascular Capillaries
  // =========================================================================
  const dermisGeo = createOrganicLayerBox(
    BLOCK_WIDTH,
    DERMIS_HEIGHT,
    BLOCK_DEPTH,
    preset.surfaceSegmentsX,
    preset.surfaceSegmentsZ,
    { topWaveAmp: 0.0028, bottomWaveAmp: 0.0022, freqX: 34, freqZ: 28 },
  );
  const dermisMat = new THREE.MeshPhysicalMaterial({
    color: healthyDermisColor,
    emissive: healthyDermisEmissive.clone(),
    emissiveIntensity: 0.52,
    roughness: 0.28,
    metalness: 0.06,
    clearcoat: 0.68,
    clearcoatRoughness: 0.24,
    sheen: 0.9,
    sheenColor: new THREE.Color(isMale ? 0x67e8f9 : 0xf9a8d4),
    transparent: true,
    opacity: 0.74,
    depthWrite: false,
  });
  dermisMat.userData = { lodBaseOpacity: 0.74 };
  const dermisMesh = new THREE.Mesh(dermisGeo, dermisMat);
  dermisMesh.name = 'DermisLayer';
  dermisMesh.position.y = DERMIS_Y;
  dermisMesh.renderOrder = 2;
  tissueRoot.add(dermisMesh);

  // Microvascular arterial & venous capillary loops weaving through the dermis
  const arterialCapillaryMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0xfb7185),
    emissive: new THREE.Color(0xe11d48),
    emissiveIntensity: 1.15,
    roughness: 0.28,
    metalness: 0.14,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
  });
  arterialCapillaryMat.userData = { lodBaseOpacity: 0.96 };

  const venousCapillaryMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0x60a5fa),
    emissive: new THREE.Color(0x2563eb),
    emissiveIntensity: 0.95,
    roughness: 0.3,
    metalness: 0.14,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
  });
  venousCapillaryMat.userData = { lodBaseOpacity: 0.94 };

  const capillaryGroup = new THREE.Group();
  capillaryGroup.name = 'DermisCapillaries';
  tissueRoot.add(capillaryGroup);

  for (let c = 0; c < preset.capillaryCount; c += 1) {
    const frac = (c + 0.5) / preset.capillaryCount;
    const zBase = (frac - 0.5) * (BLOCK_DEPTH - 0.044);
    const isArterial = c % 2 === 0;
    const yOffset = isArterial ? 0.005 : -0.006;

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-BLOCK_WIDTH * 0.46, DERMIS_Y - 0.018 + yOffset, zBase - 0.008),
      new THREE.Vector3(-BLOCK_WIDTH * 0.24, DERMIS_Y + 0.014 + yOffset, zBase + 0.014),
      new THREE.Vector3(0.0, DERMIS_Y - 0.006 + yOffset, zBase - 0.012),
      new THREE.Vector3(BLOCK_WIDTH * 0.24, DERMIS_Y + 0.018 + yOffset, zBase + 0.01),
      new THREE.Vector3(BLOCK_WIDTH * 0.46, DERMIS_Y - 0.014 + yOffset, zBase - 0.006),
    ]);

    const capGeo = new THREE.TubeGeometry(
      curve,
      preset.capillaryTubularSegments,
      isArterial ? 0.0029 : 0.0025,
      preset.capillaryRadialSegments,
      false,
    );
    const capMesh = new THREE.Mesh(
      capGeo,
      isArterial ? arterialCapillaryMat : venousCapillaryMat,
    );
    capMesh.renderOrder = 3;
    capillaryGroup.add(capMesh);
  }

  // =========================================================================
  // 3. EPIDERMIS (اپیدرم) — Thin Upper Protective Stratified Layer
  // =========================================================================
  const epidermisGeo = createOrganicLayerBox(
    BLOCK_WIDTH,
    EPIDERMIS_HEIGHT,
    BLOCK_DEPTH,
    preset.surfaceSegmentsX,
    preset.surfaceSegmentsZ,
    { topWaveAmp: 0.0022, bottomWaveAmp: 0.0028, freqX: 40, freqZ: 34 },
  );
  const epidermisMat = new THREE.MeshPhysicalMaterial({
    color: healthyEpidermisColor.clone(),
    emissive: healthyEpidermisEmissive.clone(),
    emissiveIntensity: 0.48,
    roughness: 0.2,
    metalness: 0.05,
    clearcoat: 0.92,
    clearcoatRoughness: 0.16,
    sheen: 1.0,
    sheenRoughness: 0.3,
    sheenColor: new THREE.Color(isMale ? 0xa5f3fc : 0xfbcfe8),
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  epidermisMat.userData = { lodBaseOpacity: 0.92 };
  const epidermisMesh = new THREE.Mesh(epidermisGeo, epidermisMat);
  epidermisMesh.name = 'EpidermisLayer';
  epidermisMesh.position.y = EPIDERMIS_Y;
  epidermisMesh.renderOrder = 4;
  tissueRoot.add(epidermisMesh);

  // Subtle holographic histological bounding wireframe around the tissue block
  const frameBoxGeo = new THREE.BoxGeometry(
    BLOCK_WIDTH + 0.003,
    EPIDERMIS_TOP_Y - (HYPODERMIS_Y - HYPODERMIS_HEIGHT * 0.5) + 0.003,
    BLOCK_DEPTH + 0.003,
  );
  const frameEdgesGeo = new THREE.EdgesGeometry(frameBoxGeo);
  frameBoxGeo.dispose();
  const frameMat = new THREE.LineBasicMaterial({
    color: new THREE.Color(accentHex),
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  frameMat.userData = { lodBaseOpacity: 0.48 };
  const frameLines = new THREE.LineSegments(frameEdgesGeo, frameMat);
  frameLines.position.y = (EPIDERMIS_TOP_Y + (HYPODERMIS_Y - HYPODERMIS_HEIGHT * 0.5)) * 0.5;
  frameLines.renderOrder = 5;
  tissueRoot.add(frameLines);

  // =========================================================================
  // 4. SWEAT GLANDS (غدد عرق) — 2–4 Coiled Cyan Tubes Rising to Surface Pores
  // =========================================================================
  const sweatGroup = new THREE.Group();
  sweatGroup.name = 'SweatGlandsGroup';
  tissueRoot.add(sweatGroup);

  const sweatTubeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0x22d3ee),
    emissive: new THREE.Color(0x06b6d4),
    emissiveIntensity: 1.15,
    roughness: 0.22,
    metalness: 0.1,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
  });
  sweatTubeMat.userData = { lodBaseOpacity: 0.96 };

  const sweatPoreMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0x67e8f9),
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  sweatPoreMat.userData = { lodBaseOpacity: 0.92 };

  const sweatDropletMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xa5f3fc),
    emissive: new THREE.Color(0x22d3ee),
    emissiveIntensity: 1.35,
    roughness: 0.1,
    metalness: 0.05,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  sweatDropletMat.userData = { lodBaseOpacity: 0.88 };

  const poreGeo = new THREE.TorusGeometry(
    0.0072,
    0.0017,
    preset.poreRadialSegments,
    preset.poreTubularSegments,
  );
  const dropletGeo = new THREE.SphereGeometry(0.0038, 10, 8);

  const sweatAnchors: Array<[number, number]> = [
    [-0.082, 0.048],
    [0.084, -0.042],
    [-0.072, -0.052],
    [0.078, 0.054],
  ];

  const sweatDroplets: THREE.Mesh[] = [];
  const sweatDropletBaseY: number[] = [];

  for (let s = 0; s < preset.sweatGlandCount; s += 1) {
    const [gx, gz] = sweatAnchors[s % sweatAnchors.length];
    const glandCurve = createSweatGlandCurve(gx, gz, s + 1);
    const glandGeo = new THREE.TubeGeometry(
      glandCurve,
      preset.sweatTubularSegments,
      0.0031,
      preset.sweatRadialSegments,
      false,
    );
    const glandMesh = new THREE.Mesh(glandGeo, sweatTubeMat);
    glandMesh.renderOrder = 5;
    sweatGroup.add(glandMesh);

    const poreRing = new THREE.Mesh(poreGeo, sweatPoreMat);
    poreRing.rotation.x = Math.PI / 2;
    poreRing.position.set(gx, EPIDERMIS_TOP_Y + 0.0035, gz);
    poreRing.renderOrder = 6;
    sweatGroup.add(poreRing);

    const droplet = new THREE.Mesh(dropletGeo, sweatDropletMat);
    const baseY = EPIDERMIS_TOP_Y + 0.0055;
    droplet.position.set(gx, baseY, gz);
    droplet.renderOrder = 6;
    sweatGroup.add(droplet);
    sweatDroplets.push(droplet);
    sweatDropletBaseY.push(baseY);
  }

  // =========================================================================
  // 5. DYNAMIC CUT OVERLAY — Glowing Crimson Incision + Emerald Repair Sparks
  // =========================================================================
  const cutGroup = new THREE.Group();
  cutGroup.name = 'DynamicCutOverlay';
  cutGroup.position.set(0, EPIDERMIS_TOP_Y - 0.011, 0);
  cutGroup.rotation.y = 0.28;
  cutGroup.visible = false;
  tissueRoot.add(cutGroup);

  // Glowing crimson inner incision fissure slicing epidermis into upper dermis
  const cutCoreGeo = new THREE.BoxGeometry(0.155, 0.036, 0.019, 8, 2, 2);
  const cutCorePos = cutCoreGeo.attributes.position;
  for (let i = 0; i < cutCorePos.count; i += 1) {
    const x = cutCorePos.getX(i);
    const y = cutCorePos.getY(i);
    const z = cutCorePos.getZ(i);
    // Taper incision ends smoothly to sharp surgical points and narrow deeper down (V-trench)
    const endTaper = Math.max(0.08, 1 - Math.pow(Math.abs(x) / 0.078, 2.2));
    const depthTaper = y < 0 ? 0.25 : 1.0;
    cutCorePos.setZ(i, z * endTaper * depthTaper);
  }
  cutCorePos.needsUpdate = true;
  cutCoreGeo.computeVertexNormals();

  const cutCoreMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0xe11d48),
    emissive: new THREE.Color(0xf43f5e),
    emissiveIntensity: 2.1,
    roughness: 0.24,
    metalness: 0.08,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  cutCoreMat.userData = { lodBaseOpacity: 0 };
  const cutCoreMesh = new THREE.Mesh(cutCoreGeo, cutCoreMat);
  cutCoreMesh.renderOrder = 7;
  cutGroup.add(cutCoreMesh);

  // Two glowing inflamed epidermal wound margins (lips) that visibly pull together as it heals
  const cutLipGeo = new THREE.CapsuleGeometry(0.0036, 0.145, 4, 8);
  cutLipGeo.rotateZ(Math.PI / 2);
  const cutLipMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0xfb7185),
    emissive: new THREE.Color(0xbe123c),
    emissiveIntensity: 1.55,
    roughness: 0.3,
    metalness: 0.05,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  cutLipMat.userData = { lodBaseOpacity: 0 };

  const cutLipLeft = new THREE.Mesh(cutLipGeo, cutLipMat);
  cutLipLeft.position.set(0, 0.015, 0.011);
  cutLipLeft.renderOrder = 7;
  const cutLipRight = new THREE.Mesh(cutLipGeo, cutLipMat);
  cutLipRight.position.set(0, 0.015, -0.011);
  cutLipRight.renderOrder = 7;
  cutGroup.add(cutLipLeft, cutLipRight);

  // Glowing emerald fibroblast / tissue-sealing repair particles converging along the incision
  const repairPositions = new Float32Array(preset.repairParticleCount * 3);
  const repairParticleData: RepairParticleData[] = [];
  for (let i = 0; i < preset.repairParticleCount; i += 1) {
    const t = ((i * 61 + 13) % 1000) / 1000;
    const u = ((i * 131 + 29) % 1000) / 1000;
    const v = ((i * 89 + 47) % 1000) / 1000;
    const baseX = (t - 0.5) * 0.155;
    const baseY = 0.004 + (u - 0.5) * 0.028;
    const offsetDir = i % 2 === 0 ? 1 : -1;
    const baseZ = offsetDir * (0.008 + v * 0.024);

    repairPositions[i * 3] = baseX;
    repairPositions[i * 3 + 1] = baseY;
    repairPositions[i * 3 + 2] = baseZ;

    repairParticleData.push({
      baseX,
      baseY,
      baseZ,
      offsetDir,
      phase: (i * 0.73) % (Math.PI * 2),
      speed: 1.4 + (v * 1.6),
    });
  }
  const repairParticleGeo = new THREE.BufferGeometry();
  repairParticleGeo.setAttribute(
    'position',
    new THREE.BufferAttribute(repairPositions, 3),
  );
  const repairParticleMat = new THREE.PointsMaterial({
    color: new THREE.Color(0x34d399),
    size: 0.013,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  repairParticleMat.userData = { lodBaseOpacity: 0 };
  const repairParticles = new THREE.Points(repairParticleGeo, repairParticleMat);
  repairParticles.name = 'EmeraldRepairParticles';
  repairParticles.renderOrder = 8;
  cutGroup.add(repairParticles);

  // =========================================================================
  // 6. DYNAMIC BURN OVERLAY — Amber-Red Thermal Glow + Rising Heat Particles
  // =========================================================================
  const burnOverlayGeo = new THREE.PlaneGeometry(BLOCK_WIDTH * 0.94, BLOCK_DEPTH * 0.92);
  const burnOverlayMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xf97316),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  burnOverlayMat.userData = { lodBaseOpacity: 0 };
  const burnOverlayMesh = new THREE.Mesh(burnOverlayGeo, burnOverlayMat);
  burnOverlayMesh.name = 'ThermalBurnOverlay';
  burnOverlayMesh.rotation.x = -Math.PI / 2;
  burnOverlayMesh.position.y = EPIDERMIS_TOP_Y + 0.0038;
  burnOverlayMesh.visible = false;
  burnOverlayMesh.renderOrder = 7;
  tissueRoot.add(burnOverlayMesh);

  // Rising thermal heat particles drifting upward off burned epidermis
  const heatPositions = new Float32Array(preset.heatParticleCount * 3);
  const heatParticleData: HeatParticleData[] = [];
  for (let i = 0; i < preset.heatParticleCount; i += 1) {
    const u = ((i * 73 + 19) % 1000) / 1000;
    const v = ((i * 157 + 41) % 1000) / 1000;
    const w = ((i * 97 + 7) % 1000) / 1000;
    const baseX = (u - 0.5) * (BLOCK_WIDTH * 0.84);
    const baseZ = (v - 0.5) * (BLOCK_DEPTH * 0.82);

    heatPositions[i * 3] = baseX;
    heatPositions[i * 3 + 1] = EPIDERMIS_TOP_Y + 0.005 + w * 0.095;
    heatPositions[i * 3 + 2] = baseZ;

    heatParticleData.push({
      baseX,
      baseZ,
      heightOffset: w,
      speed: 0.45 + ((i * 43) % 100) / 140,
      swayPhase: i * 0.9,
      swayAmp: 0.004 + (w * 0.005),
    });
  }
  const heatParticleGeo = new THREE.BufferGeometry();
  heatParticleGeo.setAttribute('position', new THREE.BufferAttribute(heatPositions, 3));
  const heatParticleMat = new THREE.PointsMaterial({
    color: new THREE.Color(0xfb923c),
    size: 0.0135,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  heatParticleMat.userData = { lodBaseOpacity: 0 };
  const heatParticles = new THREE.Points(heatParticleGeo, heatParticleMat);
  heatParticles.name = 'BurnHeatParticles';
  heatParticles.visible = false;
  heatParticles.renderOrder = 8;
  tissueRoot.add(heatParticles);

  // =========================================================================
  // 7. SUBTLE MICROSCOPIC STAGE CALIBRATION RING UNDER TISSUE BLOCK
  // =========================================================================
  const stageRingGeo = new THREE.TorusGeometry(
    0.185,
    0.0022,
    preset.poreRadialSegments,
    preset.poreTubularSegments * 2,
  );
  const stageRingMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(accentHex),
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  stageRingMat.userData = { lodBaseOpacity: 0.42 };
  const stageRing = new THREE.Mesh(stageRingGeo, stageRingMat);
  stageRing.rotation.x = Math.PI / 2;
  stageRing.position.y = -0.096;
  stageRing.renderOrder = 1;
  tissueRoot.add(stageRing);

  const refs: SkinMicroRefs = {
    elapsed: 0,
    visualCut: 0,
    visualBurn: 0,
    tissueRoot,
    epidermisMat,
    dermisMat,
    healthyEpidermisColor,
    healthyEpidermisEmissive,
    healthyDermisEmissive,
    arterialCapillaryMat,
    venousCapillaryMat,
    sweatTubeMat,
    sweatPoreMat,
    sweatDroplets,
    sweatDropletBaseY,
    cutGroup,
    cutCoreMesh,
    cutLipLeft,
    cutLipRight,
    cutCoreMat,
    cutLipMat,
    repairParticles,
    repairParticleMat,
    repairParticleData,
    burnOverlayMesh,
    burnOverlayMat,
    heatParticles,
    heatParticleMat,
    heatParticleData,
    stageRing,
    stageRingMat,
  };
  rootGroup.userData.skinMicroRefs = refs;

  return rootGroup;
}

/**
 * Per-frame animation for Micro Skin Cross-Section:
 * - Subtle physiological capillary pulse & sweat droplet thermoregulation
 * - Live dynamic Cut incision narrowing + emerald repair particles
 * - Live dynamic Burn amber-red epidermal glow + rising heat particles
 * Allocation-free inside render loop.
 */
export function updateIntegumentaryMicro(
  group: THREE.Group,
  dt: number,
  pulse: number,
): void {
  const refs = group.userData.skinMicroRefs as SkinMicroRefs | undefined;
  if (!refs) return;

  refs.elapsed += dt;

  // Read live skin injury & thermal state from PhysiologyEngine
  const phys = physiologyEngine.getSnapshot();
  const severityNorm = clamp01(phys.woundSeverity / 100);
  const targetCut = phys.skinCondition === 'cut' ? severityNorm : 0;
  const targetBurn = phys.skinCondition === 'burn' ? severityNorm : 0;

  // Smooth exponential damping for organic onset & healing transitions
  refs.visualCut =
    dt > 0
      ? THREE.MathUtils.damp(refs.visualCut, targetCut, 9, dt)
      : targetCut;
  refs.visualBurn =
    dt > 0
      ? THREE.MathUtils.damp(refs.visualBurn, targetBurn, 9, dt)
      : targetBurn;

  // Gentle organic floating sway of the histological block
  refs.tissueRoot.rotation.y = -0.34 + Math.sin(refs.elapsed * 0.35) * 0.14;
  refs.tissueRoot.position.y = Math.sin(refs.elapsed * 0.9) * 0.003;
  refs.stageRing.rotation.z += dt * 0.16;
  refs.stageRingMat.userData.lodBaseOpacity = 0.36 + pulse * 0.18;

  // Microvascular capillary blood-flow pulse
  refs.arterialCapillaryMat.emissiveIntensity = 1.05 + pulse * 0.95;
  refs.venousCapillaryMat.emissiveIntensity = 0.8 + pulse * 0.35;

  // Sweat gland thermoregulation (accelerated activity when temperature rises)
  const thermalDrive = clamp01((phys.temp - 36.7) / 1.1) + refs.visualBurn * 0.65;
  const sweatFreq = 1.6 + thermalDrive * 3.2;
  refs.sweatTubeMat.emissiveIntensity = 1.05 + thermalDrive * 0.75 + pulse * 0.25;
  for (let i = 0; i < refs.sweatDroplets.length; i += 1) {
    const droplet = refs.sweatDroplets[i];
    const cycle = (refs.elapsed * sweatFreq * 0.32 + i * 0.27) % 1;
    droplet.position.y = refs.sweatDropletBaseY[i] + cycle * (0.012 + thermalDrive * 0.016);
    const dropScale = Math.sin(cycle * Math.PI) * (0.85 + thermalDrive * 0.55);
    droplet.scale.setScalar(Math.max(0.01, dropScale));
  }

  // =========================================================================
  // DYNAMIC CUT INJURY & EMERALD REPAIR ANIMATION
  // =========================================================================
  const cutActive = refs.visualCut > 0.008;
  refs.cutGroup.visible = cutActive;

  if (cutActive) {
    const sev = refs.visualCut;
    // Incision visibly narrows and shallows as woundSeverity drops toward 0
    const widthFactor = 0.08 + sev * 0.92;
    const depthFactor = 0.18 + sev * 0.82;
    refs.cutCoreMesh.scale.set(0.45 + sev * 0.55, depthFactor, widthFactor);

    const lipSpread = 0.002 + sev * 0.011;
    refs.cutLipLeft.position.z = lipSpread;
    refs.cutLipRight.position.z = -lipSpread;
    refs.cutLipLeft.scale.set(0.45 + sev * 0.55, 0.55 + sev * 0.45, 0.55 + sev * 0.45);
    refs.cutLipRight.scale.set(0.45 + sev * 0.55, 0.55 + sev * 0.45, 0.55 + sev * 0.45);

    // Blend crimson glow smoothly toward emerald as boosted healing seals the seam
    const healBlend = phys.isHealingBoosted ? clamp01(1 - sev * 0.85) : clamp01((1 - sev) * 0.45);
    refs.cutCoreMat.emissive.copy(_cutPulseColor).lerp(_cutHealColor, healBlend);
    refs.cutCoreMat.emissiveIntensity = 1.45 + sev * 1.1 + pulse * 0.45;
    refs.cutCoreMat.userData.lodBaseOpacity = clamp01(0.2 + sev * 0.8);
    refs.cutLipMat.userData.lodBaseOpacity = clamp01(sev * 0.92);

    // Emerald repair particles converge inward onto the wound seam as it heals
    const repairActivity = phys.isHealingBoosted
      ? 1.0
      : clamp01(0.35 + (1 - sev) * 0.75);
    refs.repairParticleMat.userData.lodBaseOpacity = clamp01(
      repairActivity * Math.min(1, sev * 2.4),
    );

    const posAttr = refs.repairParticles.geometry.attributes.position as THREE.BufferAttribute;
    const speedMult = phys.isHealingBoosted ? 3.2 : 1.15;
    for (let i = 0; i < refs.repairParticleData.length; i += 1) {
      const p = refs.repairParticleData[i];
      const converge = 0.5 + 0.5 * Math.sin(refs.elapsed * p.speed * speedMult + p.phase);
      const zSpread = (0.12 + sev * 0.88) * (1 - converge * 0.72);
      const yHover = Math.sin(refs.elapsed * 2.4 + p.phase) * 0.004;
      posAttr.setXYZ(
        i,
        p.baseX * (0.55 + sev * 0.45),
        p.baseY + yHover + (1 - zSpread) * 0.008,
        p.baseZ * zSpread,
      );
    }
    posAttr.needsUpdate = true;
  } else {
    refs.cutCoreMat.userData.lodBaseOpacity = 0;
    refs.cutLipMat.userData.lodBaseOpacity = 0;
    refs.repairParticleMat.userData.lodBaseOpacity = 0;
  }

  // =========================================================================
  // DYNAMIC BURN THERMAL TINT & RISING HEAT PARTICLES
  // =========================================================================
  const burnActive = refs.visualBurn > 0.008;
  refs.burnOverlayMesh.visible = burnActive;
  refs.heatParticles.visible = burnActive;

  // Smoothly tint upper epidermis amber-red during burn and cool back to healthy translucent tone
  const burnAmt = refs.visualBurn;
  refs.epidermisMat.color
    .copy(refs.healthyEpidermisColor)
    .lerp(_burnSurfaceColor, burnAmt * 0.92);
  refs.epidermisMat.emissive
    .copy(refs.healthyEpidermisEmissive)
    .lerp(_burnSurfaceEmissive, burnAmt * 0.95);

  if (phys.isHealingBoosted && (burnActive || cutActive)) {
    refs.epidermisMat.emissive.lerp(_healTintColor, 0.28);
  }
  refs.epidermisMat.emissiveIntensity =
    0.46 + burnAmt * (1.25 + Math.sin(refs.elapsed * 5.2) * 0.18) + pulse * 0.12;

  refs.dermisMat.emissive
    .copy(refs.healthyDermisEmissive)
    .lerp(_burnDermisEmissive, burnAmt * 0.55);
  refs.dermisMat.emissiveIntensity = 0.5 + burnAmt * 0.48 + pulse * 0.1;

  if (burnActive) {
    const heatShimmer = 0.86 + Math.sin(refs.elapsed * 6.4) * 0.14;
    refs.burnOverlayMat.userData.lodBaseOpacity = clamp01(burnAmt * 0.68 * heatShimmer);
    refs.heatParticleMat.userData.lodBaseOpacity = clamp01(burnAmt * 0.95);
    refs.heatParticleMat.color
      .setHex(0xfb923c)
      .lerp(_healTintColor, phys.isHealingBoosted ? 0.35 : 0);

    const heatPos = refs.heatParticles.geometry.attributes.position as THREE.BufferAttribute;
    const riseRate = (0.35 + burnAmt * 0.55) * (phys.isHealingBoosted ? 0.65 : 1.0);
    for (let i = 0; i < refs.heatParticleData.length; i += 1) {
      const hp = refs.heatParticleData[i];
      const progress = (hp.heightOffset + refs.elapsed * hp.speed * riseRate) % 1;
      const swayX = Math.sin(refs.elapsed * 3.1 + hp.swayPhase) * hp.swayAmp;
      const swayZ = Math.cos(refs.elapsed * 2.6 + hp.swayPhase) * hp.swayAmp;
      heatPos.setXYZ(
        i,
        hp.baseX + swayX,
        EPIDERMIS_TOP_Y + 0.005 + progress * (0.04 + burnAmt * 0.085),
        hp.baseZ + swayZ,
      );
    }
    heatPos.needsUpdate = true;
  } else {
    refs.burnOverlayMat.userData.lodBaseOpacity = 0;
    refs.heatParticleMat.userData.lodBaseOpacity = 0;
  }
}
