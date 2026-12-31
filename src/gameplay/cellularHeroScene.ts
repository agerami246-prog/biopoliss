import * as THREE from 'three';
import { type GraphicsQuality, gameStore } from '../store/gameStore';
import {
  SCRATCH_COLOR,
  SCRATCH_VEC3,
  disposeObject3D,
} from '../scene/memoryUtils';
import {
  HERO_CONFIGS,
  type HeroInputState,
  type HeroType,
  heroArenaRuntimeStats,
} from './heroTypes';
import {
  type ActiveHeroMission,
  type AbcdeMissionFrameEffect,
  type AbcdeMissionSnapshot,
  type CprAedMissionFrameEffect,
  type CprAedMissionSnapshot,
  type BossFightMissionFrameEffect,
  type BossFightSnapshot,
  type BossId,
  type ImmuneMissionFrameEffect,
  type ImmuneMissionSnapshot,
  type OxygenMissionFrameEffect,
  type OxygenMissionSnapshot,
  type PlateletMissionFrameEffect,
  type PlateletMissionSnapshot,
  type WaveDefenseMissionFrameEffect,
  type WaveDefenseSnapshot,
  consumePlateletAnchorSnap,
  createAbcdeMissionFrameEffect,
  createCprAedMissionFrameEffect,
  createBossFightMissionFrameEffect,
  createImmuneMissionFrameEffect,
  createOxygenMissionFrameEffect,
  createPlateletMissionFrameEffect,
  createWaveDefenseMissionFrameEffect,
  resetPlateletAnchorSnap,
} from './missionTypes';
import { AbcdeGoldenMinuteMission } from './abcdeGoldenMinuteMission';
import { CprAedMission } from './cprAedMission';
import { BossFightMission } from './bossFightMission';
import { ImmunePatrolMission } from './immunePatrolMission';
import { OxygenCourierMission } from './oxygenCourierMission';
import { PlateletRescueMission } from './plateletRescueMission';
import { WaveDefenseMission } from './waveDefenseMission';
import {
  type SkillLevels,
  type SkillModifiers,
  createDefaultSkillModifiers,
  fillSkillModifiers,
} from './skillTree';

// Vessel tunnel geometry & kinematic constants
const VESSEL_RADIUS = 3.35;
const HERO_MAX_RADIUS = 2.05;
const TUNNEL_LENGTH = 63.0;
const TUNNEL_FRONT_Z = 10.5;
const TUNNEL_BACK_Z = TUNNEL_FRONT_Z - TUNNEL_LENGTH; // -52.5
const RING_COUNT = 18;
const RING_SPACING = TUNNEL_LENGTH / RING_COUNT; // 3.5

const BASE_CAMERA_FOV = 50;
const BOOST_CAMERA_FOV = 61;

// Pre-allocated module-scoped scratch helpers (ZERO per-frame GC allocations)
const _instDummy = new THREE.Object3D();
const _camDesiredPos = new THREE.Vector3();
const _camLookTarget = new THREE.Vector3();
const _rbcVenousColor = new THREE.Color('#881337');
const _rbcArterialColor = new THREE.Color('#ef4444');
const _rbcVenousEmissive = new THREE.Color('#3b0718');
const _rbcArterialEmissive = new THREE.Color('#dc2626');
const _rbcDefaultEmissive = new THREE.Color('#7f1d1d');
const _rbcHaloVenousColor = new THREE.Color('#9f1239');
const _rbcHaloArterialColor = new THREE.Color('#fca5a5');
const _missionWarningColor = new THREE.Color('#f43f5e');
const _missionCelebrateColor = new THREE.Color('#38bdf8');
const _immuneEmeraldColor = new THREE.Color('#10b981');
const _wbcDefaultAuraColor = new THREE.Color('#38bdf8');
const _plateletGoldColor = new THREE.Color('#f59e0b');
const _plateletSealBrightColor = new THREE.Color('#fde047');

interface AmbientParticleRecord {
  angle: number;
  radius: number;
  z: number;
  speedFactor: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  spinX: number;
  spinY: number;
  scale: number;
}

interface HeroArenaUserData {
  elapsed: number;
  pulsePhase: number;
  scrollOffset: number;
  heroPosX: number;
  heroPosY: number;
  heroVelX: number;
  heroVelY: number;
  heroBankZ: number;
  heroPitchX: number;
  heroLungeZ: number;
  currentSpeed: number;
  activeHero: HeroType;
  abilityTimer: number;
  abilityDuration: number;
  cooldownRemaining: number;
  cooldownDuration: number;
  abilityWasPressed: boolean;
  cameraInitialized: boolean;
  // Scene object references
  vesselWallMesh: THREE.Mesh;
  vesselTexture: THREE.CanvasTexture;
  vesselRings: THREE.Mesh[];
  ambientRbcMesh: THREE.InstancedMesh;
  ambientRbcData: AmbientParticleRecord[];
  plasmaMesh: THREE.InstancedMesh;
  plasmaData: AmbientParticleRecord[];
  heroRoot: THREE.Group;
  heroVisuals: Record<HeroType, THREE.Group>;
  heroAuraLight: THREE.PointLight;
  leadLight: THREE.PointLight;
  // Ability FX references
  rbcFxGroup: THREE.Group;
  rbcStreaks: THREE.Mesh[];
  rbcO2Cluster: THREE.Group;
  rbcO2Nodes: THREE.Mesh[];
  rbcDiscMat: THREE.MeshPhysicalMaterial;
  rbcHaloMat: THREE.MeshStandardMaterial;
  wbcFxGroup: THREE.Group;
  wbcPulseRingOuter: THREE.Mesh;
  wbcPulseRingInner: THREE.Mesh;
  wbcAuraShell: THREE.Mesh;
  wbcPseudopods: THREE.Mesh[];
  wbcGranulesGroup: THREE.Group;
  plateletFxGroup: THREE.Group;
  plateletSpikes: THREE.Mesh[];
  plateletFibrinStrands: THREE.Mesh[];
  plateletFibrinWeb: THREE.Mesh;
  // Phase 62, 63, 64, 67 & 68: Optional playable mission controllers
  missionController: OxygenCourierMission | null;
  immuneController: ImmunePatrolMission | null;
  plateletController: PlateletRescueMission | null;
  waveDefenseController: WaveDefenseMission | null;
  bossFightController: BossFightMission | null;
  bossFightBossId: BossId;
  missionType: ActiveHeroMission;
  missionRunNonce: number;
  missionEffect: OxygenMissionFrameEffect;
  immuneEffect: ImmuneMissionFrameEffect;
  plateletEffect: PlateletMissionFrameEffect;
  waveDefenseEffect: WaveDefenseMissionFrameEffect;
  bossFightEffect: BossFightMissionFrameEffect;
  abcdeController: AbcdeGoldenMinuteMission | null;
  abcdeEffect: AbcdeMissionFrameEffect;
  cprAedController: CprAedMission | null;
  cprAedEffect: CprAedMissionFrameEffect;
  // Phase 65: Cached zero-allocation skill modifiers
  cachedSkillLevels: SkillLevels | null;
  skillModifiers: SkillModifiers;
}

/**
 * Generates a seamless procedural crimson-rose vascular endothelial texture on an offscreen 2D canvas.
 */
function createEndothelialTexture(quality: GraphicsQuality): THREE.CanvasTexture {
  const size = quality === 'low' ? 256 : 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Rich warm arterial crimson-rose gradient backdrop
    const baseGrad = ctx.createLinearGradient(0, 0, size, size);
    baseGrad.addColorStop(0, '#5a0e22');
    baseGrad.addColorStop(0.5, '#7c142e');
    baseGrad.addColorStop(1, '#4c0b1c');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, size, size);

    // Subtle longitudinal endothelial ridge striations (flow-aligned)
    const cols = 8;
    const rows = 12;
    const cellW = size / cols;
    const cellH = size / rows;

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const offsetX = (r % 2) * (cellW * 0.5);
        const cx = (c * cellW + offsetX) % size;
        const cy = r * cellH + cellH * 0.5;
        const rx = cellW * 0.48;
        const ry = cellH * 0.56;

        // Soft luminous rose-pink endothelial cell pillow
        const cellGrad = ctx.createRadialGradient(
          cx,
          cy,
          rx * 0.1,
          cx,
          cy,
          Math.max(rx, ry),
        );
        cellGrad.addColorStop(0, 'rgba(244, 114, 152, 0.28)');
        cellGrad.addColorStop(0.6, 'rgba(190, 24, 68, 0.16)');
        cellGrad.addColorStop(1, 'rgba(60, 6, 20, 0.35)');

        ctx.fillStyle = cellGrad;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();

        // Fine intercellular junction border
        ctx.strokeStyle = 'rgba(255, 175, 195, 0.14)';
        ctx.lineWidth = Math.max(1, size / 256);
        ctx.stroke();

        // Wrap-around duplicate if crossing X seam
        if (cx + rx > size) {
          ctx.beginPath();
          ctx.ellipse(cx - size, cy, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    }

    // Organic fine capillary highlights
    ctx.strokeStyle = 'rgba(251, 113, 133, 0.16)';
    ctx.lineWidth = Math.max(1.2, size / 240);
    for (let i = 0; i < 6; i += 1) {
      const startX = ((i + 0.5) / 6) * size;
      ctx.beginPath();
      ctx.moveTo(startX, 0);
      for (let y = 0; y <= size; y += size / 8) {
        const wave = Math.sin((y / size) * Math.PI * 2 + i * 1.4) * (size * 0.035);
        ctx.lineTo(startX + wave, y);
      }
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 12);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates an anatomically accurate biconcave erythrocyte (RBC) BufferGeometry via LatheGeometry.
 */
function createBiconcaveRbcGeometry(
  radius: number,
  radialSegments: number,
): THREE.BufferGeometry {
  const points: THREE.Vector2[] = [];
  const steps = 18;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps; // 0 = top center dimple -> 0.5 = outer rim -> 1 = bottom center dimple
    const theta = t * Math.PI;
    const rNorm = Math.sin(theta);
    const signY = Math.cos(theta);
    // Evans-Fung biconcave disc profile equation
    const halfThickness =
      0.5 *
      Math.sqrt(Math.max(0.0001, 1 - rNorm * rNorm)) *
      (0.207 + 2.003 * rNorm * rNorm - 1.123 * Math.pow(rNorm, 4));
    const y = (signY >= 0 ? 1 : -1) * halfThickness * radius * 0.72;
    const x = Math.max(0.001, rNorm * radius);
    points.push(new THREE.Vector2(x, y));
  }
  const geo = new THREE.LatheGeometry(points, radialSegments);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a sculpted lenticular golden disc geometry for the Platelet hero body.
 */
function createPlateletDiscGeometry(
  radius: number,
  radialSegments: number,
): THREE.BufferGeometry {
  const points: THREE.Vector2[] = [];
  const steps = 12;
  for (let i = 0; i <= steps; i += 1) {
    const theta = (i / steps) * Math.PI;
    const r = Math.max(0.001, Math.sin(theta) * radius);
    const y = Math.cos(theta) * radius * 0.34;
    points.push(new THREE.Vector2(r, y));
  }
  const geo = new THREE.LatheGeometry(points, radialSegments);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the composite procedural Red Blood Cell (Oxygen Courier) 3D hero mesh + Flow Boost FX.
 */
function buildRbcHeroMesh(quality: GraphicsQuality) {
  const group = new THREE.Group();
  const segs = quality === 'low' ? 20 : 32;

  // 1. Primary silhouette: sculpted biconcave erythrocyte disc
  const discGeo = createBiconcaveRbcGeometry(0.56, segs);
  const discMat = new THREE.MeshPhysicalMaterial({
    color: 0xef4444,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.45,
    roughness: 0.24,
    metalness: 0.04,
    clearcoat: 0.72,
    clearcoatRoughness: 0.2,
  });
  const discMesh = new THREE.Mesh(discGeo, discMat);
  // Tilt forward slightly so the iconic biconcave dimple is prominently readable from the chase cam
  discMesh.rotation.x = Math.PI * 0.32;
  group.add(discMesh);

  // 2. Secondary read: translucent oxygenated hemoglobin rim halo
  const haloGeo = new THREE.TorusGeometry(0.56, 0.032, 10, segs);
  const haloMat = new THREE.MeshStandardMaterial({
    color: 0xfca5a5,
    emissive: 0xf87171,
    emissiveIntensity: 0.9,
    roughness: 0.15,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  haloMesh.rotation.x = Math.PI * 0.5 + Math.PI * 0.32;
  group.add(haloMesh);

  // 3. Accent detail: 4 luminous O2 carrier molecular clusters nestled in the dimple
  const rbcO2Cluster = new THREE.Group();
  const o2Geo = new THREE.SphereGeometry(0.068, 10, 10);
  const o2Mat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.3,
    roughness: 0.15,
  });
  const rbcO2Nodes: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i += 1) {
    const angle = (i / 4) * Math.PI * 2;
    const o2Node = new THREE.Mesh(o2Geo, o2Mat);
    o2Node.position.set(Math.cos(angle) * 0.16, 0.1, Math.sin(angle) * 0.16);
    rbcO2Cluster.add(o2Node);
    rbcO2Nodes.push(o2Node);
  }
  rbcO2Cluster.rotation.x = Math.PI * 0.32;
  group.add(rbcO2Cluster);

  // 4. Ability FX: Hydrodynamic crimson-gold speed streaks trailing behind (+Z)
  const rbcFxGroup = new THREE.Group();
  rbcFxGroup.visible = false;
  const streakGeo = new THREE.ConeGeometry(0.035, 1.85, 6, 1, true);
  streakGeo.rotateX(Math.PI * 0.5);
  const streakMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const rbcStreaks: THREE.Mesh[] = [];
  const streakCount = quality === 'low' ? 6 : 10;
  for (let i = 0; i < streakCount; i += 1) {
    const angle = (i / streakCount) * Math.PI * 2;
    const radius = 0.42 + (i % 2) * 0.24;
    const streak = new THREE.Mesh(streakGeo, streakMat);
    streak.position.set(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius,
      0.85 + (i % 3) * 0.22,
    );
    rbcFxGroup.add(streak);
    rbcStreaks.push(streak);
  }
  group.add(rbcFxGroup);

  return {
    group,
    rbcFxGroup,
    rbcStreaks,
    rbcO2Cluster,
    rbcO2Nodes,
    rbcDiscMat: discMat,
    rbcHaloMat: haloMat,
  };
}

/**
 * Builds the composite procedural Neutrophil / WBC (Immune Patrol) 3D hero mesh + Chemotaxis Pulse FX.
 */
function buildWbcHeroMesh(quality: GraphicsQuality) {
  const group = new THREE.Group();
  const detail = quality === 'low' ? 2 : 3;

  // 1. Primary silhouette: translucent luminous white-cyan amoeboid membrane with organic undulation
  const membraneGeo = new THREE.IcosahedronGeometry(0.54, detail);
  const posAttr = membraneGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i += 1) {
    const vx = posAttr.getX(i);
    const vy = posAttr.getY(i);
    const vz = posAttr.getZ(i);
    const ripple =
      1 +
      0.065 * Math.sin(vx * 7.5 + vy * 5.2) * Math.cos(vz * 6.8) +
      0.04 * Math.cos(vy * 9.0 - vz * 4.5);
    posAttr.setXYZ(i, vx * ripple, vy * ripple, vz * ripple);
  }
  membraneGeo.computeVertexNormals();

  const membraneMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.48,
    roughness: 0.18,
    metalness: 0.05,
    clearcoat: 0.9,
    clearcoatRoughness: 0.15,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const membraneMesh = new THREE.Mesh(membraneGeo, membraneMat);
  membraneMesh.renderOrder = 2;
  group.add(membraneMesh);

  // 2. Secondary read: iconic 3-lobed Neutrophil nucleus + chromatin bridges
  const nucleusGroup = new THREE.Group();
  const lobeGeo = new THREE.SphereGeometry(0.175, 14, 14);
  const lobeMat = new THREE.MeshStandardMaterial({
    color: 0x60a5fa,
    emissive: 0x0284c7,
    emissiveIntensity: 0.95,
    roughness: 0.32,
  });

  const lobePositions: [number, number, number][] = [
    [-0.17, 0.09, -0.04],
    [0.18, 0.07, 0.05],
    [0.01, -0.16, -0.02],
  ];
  for (let i = 0; i < lobePositions.length; i += 1) {
    const lobe = new THREE.Mesh(lobeGeo, lobeMat);
    lobe.position.set(
      lobePositions[i][0],
      lobePositions[i][1],
      lobePositions[i][2],
    );
    lobe.scale.set(1.12, 0.94, 0.96);
    nucleusGroup.add(lobe);
  }

  // Slender chromatin bridges connecting the 3 lobes
  const bridgeGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.28, 8);
  const bridge1 = new THREE.Mesh(bridgeGeo, lobeMat);
  bridge1.position.set(0.0, 0.08, 0.0);
  bridge1.rotation.z = Math.PI * 0.48;
  nucleusGroup.add(bridge1);

  const bridge2 = new THREE.Mesh(bridgeGeo, lobeMat);
  bridge2.position.set(0.09, -0.05, 0.01);
  bridge2.rotation.z = -Math.PI * 0.24;
  nucleusGroup.add(bridge2);

  group.add(nucleusGroup);

  // 3. Accent detail: 6 orbiting lysosome granules + 6 subtle pulsing pseudopod buds
  const wbcGranulesGroup = new THREE.Group();
  const granuleGeo = new THREE.SphereGeometry(0.045, 8, 8);
  const granuleMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.25,
    roughness: 0.2,
  });
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const gran = new THREE.Mesh(granuleGeo, granuleMat);
    gran.position.set(
      Math.cos(a) * 0.31,
      Math.sin(a * 2) * 0.14,
      Math.sin(a) * 0.31,
    );
    wbcGranulesGroup.add(gran);
  }
  group.add(wbcGranulesGroup);

  const wbcPseudopods: THREE.Mesh[] = [];
  const podGeo = new THREE.SphereGeometry(0.14, 10, 10);
  const podMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.55,
    roughness: 0.25,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
  });
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const pod = new THREE.Mesh(podGeo, podMat);
    pod.position.set(
      Math.cos(a) * 0.48,
      Math.sin(a) * 0.48,
      (i % 2 === 0 ? 1 : -1) * 0.14,
    );
    pod.renderOrder = 2;
    group.add(pod);
    wbcPseudopods.push(pod);
  }

  // 4. Ability FX: Expanding cyan Chemotaxis Pulse rings + luminous phagocytic aura
  const wbcFxGroup = new THREE.Group();
  wbcFxGroup.visible = false;

  const ringOuterGeo = new THREE.TorusGeometry(0.75, 0.045, 10, 32);
  const ringOuterMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const wbcPulseRingOuter = new THREE.Mesh(ringOuterGeo, ringOuterMat);
  wbcFxGroup.add(wbcPulseRingOuter);

  const ringInnerGeo = new THREE.TorusGeometry(0.55, 0.032, 10, 28);
  const ringInnerMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const wbcPulseRingInner = new THREE.Mesh(ringInnerGeo, ringInnerMat);
  wbcFxGroup.add(wbcPulseRingInner);

  const auraShellGeo = new THREE.IcosahedronGeometry(0.65, 2);
  const auraShellMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: 0.4,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const wbcAuraShell = new THREE.Mesh(auraShellGeo, auraShellMat);
  wbcFxGroup.add(wbcAuraShell);

  group.add(wbcFxGroup);

  return {
    group,
    wbcFxGroup,
    wbcPulseRingOuter,
    wbcPulseRingInner,
    wbcAuraShell,
    wbcPseudopods,
    wbcGranulesGroup,
  };
}

/**
 * Builds the composite procedural Platelet (Repair Medic) 3D hero mesh + Fibrin Anchor FX.
 */
function buildPlateletHeroMesh(quality: GraphicsQuality) {
  const group = new THREE.Group();
  const segs = quality === 'low' ? 16 : 24;

  // 1. Primary silhouette: sculpted lenticular golden-amber disc
  const coreGeo = createPlateletDiscGeometry(0.42, segs);
  const coreMat = new THREE.MeshPhysicalMaterial({
    color: 0xf59e0b,
    emissive: 0xb45309,
    emissiveIntensity: 0.55,
    roughness: 0.24,
    metalness: 0.18,
    clearcoat: 0.78,
    clearcoatRoughness: 0.18,
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.rotation.x = Math.PI * 0.28;
  group.add(coreMesh);

  // 2. Secondary read: dense glowing inner alpha-granule crystal core
  const innerGeo = new THREE.OctahedronGeometry(0.2, 0);
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfbbf24,
    emissiveIntensity: 1.2,
    roughness: 0.15,
    metalness: 0.25,
  });
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  group.add(innerMesh);

  // 3. Accent detail: 8 star-shaped radiating pseudopod spikes with receptor tips
  const spikeGeo = new THREE.ConeGeometry(0.068, 0.44, 7);
  spikeGeo.translate(0, 0.22, 0);
  const spikeMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.65,
    roughness: 0.28,
    metalness: 0.12,
  });
  const tipGeo = new THREE.SphereGeometry(0.042, 8, 8);
  const tipMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfde047,
    emissiveIntensity: 1.2,
    roughness: 0.15,
  });

  const plateletSpikes: THREE.Mesh[] = [];
  const spikeDirs: [number, number, number][] = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0.72, 0.72, 0.25],
    [-0.72, 0.72, -0.25],
    [0.72, -0.72, -0.25],
    [-0.72, -0.72, 0.25],
  ];
  const upVec = new THREE.Vector3(0, 1, 0);
  const dirVec = new THREE.Vector3();

  for (let i = 0; i < spikeDirs.length; i += 1) {
    const spike = new THREE.Mesh(spikeGeo, spikeMat);
    dirVec.set(spikeDirs[i][0], spikeDirs[i][1], spikeDirs[i][2]).normalize();
    spike.quaternion.setFromUnitVectors(upVec, dirVec);
    spike.position.copy(dirVec).multiplyScalar(0.24);

    const tip = new THREE.Mesh(tipGeo, tipMat);
    tip.position.set(0, 0.44, 0);
    spike.add(tip);

    group.add(spike);
    plateletSpikes.push(spike);
  }

  // 4. Ability FX: Glowing golden Fibrin Anchor filaments & geodesic fibrin net flash
  const plateletFxGroup = new THREE.Group();
  plateletFxGroup.visible = false;

  const fibrinStrandGeo = new THREE.CylinderGeometry(0.016, 0.024, 2.2, 6);
  fibrinStrandGeo.translate(0, 1.1, 0);
  const fibrinMat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const plateletFibrinStrands: THREE.Mesh[] = [];
  const strandCount = 12;
  for (let i = 0; i < strandCount; i += 1) {
    const angle = (i / strandCount) * Math.PI * 2;
    const zTilt = (i % 2 === 0 ? 1 : -1) * 0.22;
    dirVec.set(Math.cos(angle), Math.sin(angle), zTilt).normalize();

    const strand = new THREE.Mesh(fibrinStrandGeo, fibrinMat);
    strand.quaternion.setFromUnitVectors(upVec, dirVec);
    plateletFxGroup.add(strand);
    plateletFibrinStrands.push(strand);
  }

  const webGeo = new THREE.TorusGeometry(1.18, 0.028, 6, 6);
  const webMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const plateletFibrinWeb = new THREE.Mesh(webGeo, webMat);
  plateletFxGroup.add(plateletFibrinWeb);

  group.add(plateletFxGroup);

  return {
    group,
    plateletFxGroup,
    plateletSpikes,
    plateletFibrinStrands,
    plateletFibrinWeb,
  };
}

/**
 * Builds the entire Phase 61 Cellular Hero 3D Blood Vessel Arena as an isolated, self-contained THREE.Group.
 */
export function buildCellularHeroScene(quality: GraphicsQuality): THREE.Group {
  const root = new THREE.Group();
  root.name = 'CellularHeroArenaRoot';

  const radialSegs = quality === 'low' ? 18 : quality === 'medium' ? 28 : 36;

  // 1. Procedural 3D Translucent Blood Vessel Tunnel
  const vesselTexture = createEndothelialTexture(quality);

  const wallGeo = new THREE.CylinderGeometry(
    VESSEL_RADIUS,
    VESSEL_RADIUS,
    TUNNEL_LENGTH,
    radialSegs,
    1,
    true,
  );
  wallGeo.rotateX(Math.PI * 0.5);

  const wallMat = new THREE.MeshPhysicalMaterial({
    map: vesselTexture,
    color: 0xd9385a,
    emissive: 0x450a18,
    emissiveIntensity: 0.55,
    roughness: 0.36,
    metalness: 0.04,
    clearcoat: 0.45,
    clearcoatRoughness: 0.3,
    transparent: true,
    opacity: 0.92,
    side: THREE.BackSide,
  });
  const vesselWallMesh = new THREE.Mesh(wallGeo, wallMat);
  vesselWallMesh.position.z = (TUNNEL_FRONT_Z + TUNNEL_BACK_Z) * 0.5;
  root.add(vesselWallMesh);

  // Outer translucent vascular serosa sheath for layered organic depth
  const outerGeo = new THREE.CylinderGeometry(
    VESSEL_RADIUS + 0.42,
    VESSEL_RADIUS + 0.42,
    TUNNEL_LENGTH,
    Math.max(14, Math.floor(radialSegs * 0.65)),
    1,
    true,
  );
  outerGeo.rotateX(Math.PI * 0.5);
  const outerMat = new THREE.MeshBasicMaterial({
    color: 0x7f1d38,
    transparent: true,
    opacity: 0.22,
    side: THREE.BackSide,
    depthWrite: false,
  });
  const outerSheath = new THREE.Mesh(outerGeo, outerMat);
  outerSheath.position.z = vesselWallMesh.position.z;
  root.add(outerSheath);

  // Looping organic endothelial mucosal wall rings
  const ringGeo = new THREE.TorusGeometry(VESSEL_RADIUS - 0.08, 0.14, 8, radialSegs);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xbe1848,
    emissive: 0x5c0b22,
    emissiveIntensity: 0.6,
    roughness: 0.38,
    metalness: 0.05,
    transparent: true,
    opacity: 0.72,
  });

  const vesselRings: THREE.Mesh[] = [];
  for (let i = 0; i < RING_COUNT; i += 1) {
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.z = TUNNEL_FRONT_Z - i * RING_SPACING;
    ring.rotation.z = (i * Math.PI) / 9;
    root.add(ring);
    vesselRings.push(ring);
  }

  // 2. Instanced Ambient Background RBCs (authentic Poiseuille arterial flow)
  const rbcCount = quality === 'low' ? 40 : quality === 'medium' ? 76 : 116;
  const ambientRbcGeo = createBiconcaveRbcGeometry(0.24, quality === 'low' ? 12 : 16);
  const ambientRbcMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x5f0d1b,
    emissiveIntensity: 0.42,
    roughness: 0.32,
    metalness: 0.04,
  });
  const ambientRbcMesh = new THREE.InstancedMesh(
    ambientRbcGeo,
    ambientRbcMat,
    rbcCount,
  );
  ambientRbcMesh.frustumCulled = false;

  const ambientRbcData: AmbientParticleRecord[] = [];
  for (let i = 0; i < rbcCount; i += 1) {
    const angle = (i * 2.399963) % (Math.PI * 2);
    // Keep outer lanes denser so center flight lane stays clean and dramatic
    const radius = 0.85 + Math.sqrt((i % 29) / 29) * (VESSEL_RADIUS - 1.25);
    const z = TUNNEL_BACK_Z + (i / rbcCount) * TUNNEL_LENGTH;
    const radialRatio = radius / VESSEL_RADIUS;
    // Laminar flow: particles closer to center move slightly faster than near the vessel wall
    const speedFactor = 0.65 + (1 - radialRatio * radialRatio) * 0.55;

    ambientRbcData.push({
      angle,
      radius,
      z,
      speedFactor,
      rotX: (i * 1.13) % (Math.PI * 2),
      rotY: (i * 0.77) % (Math.PI * 2),
      rotZ: (i * 0.41) % (Math.PI * 2),
      spinX: 0.7 + (i % 5) * 0.28,
      spinY: 0.5 + (i % 7) * 0.22,
      scale: 0.78 + (i % 6) * 0.08,
    });

    // Subtle per-instance arterial crimson-scarlet oxygenation variation
    const tint = 0.82 + (i % 5) * 0.045;
    SCRATCH_COLOR.setRGB(tint, 0.13 + (i % 3) * 0.03, 0.18 + (i % 4) * 0.02);
    ambientRbcMesh.setColorAt(i, SCRATCH_COLOR);
  }
  if (ambientRbcMesh.instanceColor) {
    ambientRbcMesh.instanceColor.needsUpdate = true;
  }
  root.add(ambientRbcMesh);

  // 3. Instanced Luminous Plasma & O2 Micro-Particles
  const plasmaCount = quality === 'low' ? 60 : quality === 'medium' ? 115 : 180;
  const plasmaGeo = new THREE.IcosahedronGeometry(0.052, 0);
  const plasmaMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const plasmaMesh = new THREE.InstancedMesh(plasmaGeo, plasmaMat, plasmaCount);
  plasmaMesh.frustumCulled = false;

  const plasmaData: AmbientParticleRecord[] = [];
  for (let i = 0; i < plasmaCount; i += 1) {
    const angle = (i * 3.719) % (Math.PI * 2);
    const radius = 0.35 + ((i * 17) % 100) * 0.01 * (VESSEL_RADIUS - 0.55);
    const z = TUNNEL_BACK_Z + (i / plasmaCount) * TUNNEL_LENGTH;
    plasmaData.push({
      angle,
      radius,
      z,
      speedFactor: 1.05 + (i % 5) * 0.16,
      rotX: 0,
      rotY: 0,
      rotZ: 0,
      spinX: 0.8,
      spinY: 1.1,
      scale: 0.55 + (i % 5) * 0.22,
    });

    if (i % 3 === 0) {
      SCRATCH_COLOR.setHex(0x7dd3fc); // Dissolved O2 cyan shimmer
    } else if (i % 3 === 1) {
      SCRATCH_COLOR.setHex(0xfde68a); // Warm golden plasma lipids
    } else {
      SCRATCH_COLOR.setHex(0xfda4af); // Soft rose plasma glow
    }
    plasmaMesh.setColorAt(i, SCRATCH_COLOR);
  }
  if (plasmaMesh.instanceColor) {
    plasmaMesh.instanceColor.needsUpdate = true;
  }
  root.add(plasmaMesh);

  // 4. Dedicated Vascular Tunnel Local Lighting
  const leadLight = new THREE.PointLight(0xffccd5, 4.2, 26, 1.35);
  leadLight.position.set(0, 0.8, -5.5);
  root.add(leadLight);

  const backRimLight = new THREE.PointLight(0x38bdf8, 2.2, 18, 1.4);
  backRimLight.position.set(0, 1.8, 4.2);
  root.add(backRimLight);

  // 5. Switchable Procedural 3D Cellular Heroes
  const heroRoot = new THREE.Group();
  heroRoot.name = 'CellularHeroContainer';

  const rbcBuilt = buildRbcHeroMesh(quality);
  const wbcBuilt = buildWbcHeroMesh(quality);
  const plateletBuilt = buildPlateletHeroMesh(quality);

  rbcBuilt.group.visible = false;
  wbcBuilt.group.visible = true;
  plateletBuilt.group.visible = false;

  heroRoot.add(rbcBuilt.group);
  heroRoot.add(wbcBuilt.group);
  heroRoot.add(plateletBuilt.group);

  const heroAuraLight = new THREE.PointLight(0x38bdf8, 2.4, 8.5, 1.5);
  heroAuraLight.position.set(0, 0.35, 0.65);
  heroRoot.add(heroAuraLight);

  root.add(heroRoot);

  // Store mutable animation/physics state inside root.userData (zero per-frame allocations)
  const state: HeroArenaUserData = {
    elapsed: 0,
    pulsePhase: 0,
    scrollOffset: 0,
    heroPosX: 0,
    heroPosY: 0,
    heroVelX: 0,
    heroVelY: 0,
    heroBankZ: 0,
    heroPitchX: 0,
    heroLungeZ: 0,
    currentSpeed: HERO_CONFIGS.wbc.baseSpeed,
    activeHero: 'wbc',
    abilityTimer: 0,
    abilityDuration: HERO_CONFIGS.wbc.abilityDurationSec,
    cooldownRemaining: 0,
    cooldownDuration: HERO_CONFIGS.wbc.abilityCooldownSec,
    abilityWasPressed: false,
    cameraInitialized: false,
    vesselWallMesh,
    vesselTexture,
    vesselRings,
    ambientRbcMesh,
    ambientRbcData,
    plasmaMesh,
    plasmaData,
    heroRoot,
    heroVisuals: {
      rbc: rbcBuilt.group,
      wbc: wbcBuilt.group,
      platelet: plateletBuilt.group,
    },
    heroAuraLight,
    leadLight,
    rbcFxGroup: rbcBuilt.rbcFxGroup,
    rbcStreaks: rbcBuilt.rbcStreaks,
    rbcO2Cluster: rbcBuilt.rbcO2Cluster,
    rbcO2Nodes: rbcBuilt.rbcO2Nodes,
    rbcDiscMat: rbcBuilt.rbcDiscMat,
    rbcHaloMat: rbcBuilt.rbcHaloMat,
    wbcFxGroup: wbcBuilt.wbcFxGroup,
    wbcPulseRingOuter: wbcBuilt.wbcPulseRingOuter,
    wbcPulseRingInner: wbcBuilt.wbcPulseRingInner,
    wbcAuraShell: wbcBuilt.wbcAuraShell,
    wbcPseudopods: wbcBuilt.wbcPseudopods,
    wbcGranulesGroup: wbcBuilt.wbcGranulesGroup,
    plateletFxGroup: plateletBuilt.plateletFxGroup,
    plateletSpikes: plateletBuilt.plateletSpikes,
    plateletFibrinStrands: plateletBuilt.plateletFibrinStrands,
    plateletFibrinWeb: plateletBuilt.plateletFibrinWeb,
    missionController: null,
    immuneController: null,
    plateletController: null,
    waveDefenseController: null,
    bossFightController: null,
    abcdeController: null,
    cprAedController: null,
    bossFightBossId: 'thrombus_clot',
    missionType: 'free_roam',
    missionRunNonce: -1,
    missionEffect: createOxygenMissionFrameEffect(),
    immuneEffect: createImmuneMissionFrameEffect(),
    plateletEffect: createPlateletMissionFrameEffect(),
    waveDefenseEffect: createWaveDefenseMissionFrameEffect(),
    bossFightEffect: createBossFightMissionFrameEffect(),
    abcdeEffect: createAbcdeMissionFrameEffect(),
    cprAedEffect: createCprAedMissionFrameEffect(),
    cachedSkillLevels: null,
    skillModifiers: createDefaultSkillModifiers(),
  };

  const initialLevels = gameStore.getState().skillLevels;
  state.cachedSkillLevels = initialLevels;
  fillSkillModifiers(initialLevels, state.skillModifiers);

  root.userData.heroArenaState = state;
  return root;
}

/**
 * Restores the Red Blood Cell material and bound O₂ visuals to default Free Roam arterial state.
 */
function restoreDefaultRbcAppearance(state: HeroArenaUserData): void {
  state.rbcDiscMat.color.copy(_rbcArterialColor);
  state.rbcDiscMat.emissive.copy(_rbcDefaultEmissive);
  state.rbcDiscMat.emissiveIntensity = 0.45;
  state.rbcHaloMat.color.copy(_rbcHaloArterialColor);
  state.rbcHaloMat.opacity = 0.55;
  for (let i = 0; i < state.rbcO2Nodes.length; i += 1) {
    state.rbcO2Nodes[i].visible = true;
    state.rbcO2Nodes[i].scale.setScalar(1);
  }
}

export interface HeroMissionCallbacks {
  onOxygenSnapshot: (snapshot: OxygenMissionSnapshot) => void;
  onImmuneSnapshot: (snapshot: ImmuneMissionSnapshot) => void;
  onPlateletSnapshot: (snapshot: PlateletMissionSnapshot) => void;
  onWaveDefenseSnapshot: (snapshot: WaveDefenseSnapshot) => void;
  onBossFightSnapshot: (snapshot: BossFightSnapshot) => void;
  onAbcdeSnapshot: (snapshot: AbcdeMissionSnapshot) => void;
  onCprAedSnapshot: (snapshot: CprAedMissionSnapshot) => void;
}

/**
 * Mounts, restarts, or cleanly disposes the Phase 62 Oxygen Courier, Phase 63 Immune Patrol,
 * Phase 64 Platelet Rescue, Phase 67 Pathogen Wave Defense, and Phase 68 Biological Boss Fights.
 */
export function syncCellularHeroMission(
  group: THREE.Group,
  mission: ActiveHeroMission,
  runNonce: number,
  quality: GraphicsQuality,
  callbacks: HeroMissionCallbacks,
  bossId: BossId = gameStore.getState().selectedBossId,
): void {
  const state = group.userData.heroArenaState as HeroArenaUserData | undefined;
  if (!state) return;

  const latestLevels = gameStore.getState().skillLevels;
  state.cachedSkillLevels = latestLevels;
  fillSkillModifiers(latestLevels, state.skillModifiers);

  const disposeAllMissionControllers = () => {
    if (state.missionController) {
      state.missionController.dispose();
      state.missionController = null;
    }
    if (state.immuneController) {
      state.immuneController.dispose();
      state.immuneController = null;
    }
    if (state.plateletController) {
      state.plateletController.dispose();
      state.plateletController = null;
    }
    if (state.waveDefenseController) {
      state.waveDefenseController.dispose();
      state.waveDefenseController = null;
    }
    if (state.bossFightController) {
      state.bossFightController.dispose();
      state.bossFightController = null;
    }
    if (state.abcdeController) {
      state.abcdeController.dispose();
      state.abcdeController = null;
    }
    if (state.cprAedController) {
      state.cprAedController.dispose();
      state.cprAedController = null;
    }
    resetPlateletAnchorSnap();
  };

  if (mission === 'free_roam') {
    disposeAllMissionControllers();
    state.missionType = 'free_roam';
    state.missionRunNonce = runNonce;
    state.missionEffect.oxygenationLevel = 1;
    state.missionEffect.speedModifier = 0;
    state.missionEffect.lungeOffsetZ = 0;
    state.missionEffect.warningFlash = 0;
    state.missionEffect.celebrationFlash = 0;
    state.missionEffect.isPlaying = false;
    state.immuneEffect.speedModifier = 0;
    state.immuneEffect.lungeOffsetZ = 0;
    state.immuneEffect.warningFlash = 0;
    state.immuneEffect.celebrationFlash = 0;
    state.immuneEffect.nearbyTargetGlow = 0;
    state.immuneEffect.isPlaying = false;
    state.plateletEffect.holdTunnelScroll = false;
    state.plateletEffect.speedModifier = 0;
    state.plateletEffect.lungeOffsetZ = 0;
    state.plateletEffect.warningFlash = 0;
    state.plateletEffect.celebrationFlash = 0;
    state.plateletEffect.anchorReadyGlow = 0;
    state.plateletEffect.isPlaying = false;
    state.waveDefenseEffect.speedModifier = 0;
    state.waveDefenseEffect.lungeOffsetZ = 0;
    state.waveDefenseEffect.warningFlash = 0;
    state.waveDefenseEffect.celebrationFlash = 0;
    state.waveDefenseEffect.nearbyTargetGlow = 0;
    state.waveDefenseEffect.isPlaying = false;
    state.bossFightEffect.holdTunnelScroll = false;
    state.bossFightEffect.speedModifier = 0;
    state.bossFightEffect.lungeOffsetZ = 0;
    state.bossFightEffect.warningFlash = 0;
    state.bossFightEffect.celebrationFlash = 0;
    state.bossFightEffect.actionReadyGlow = 0;
    state.bossFightEffect.isPlaying = false;
    state.abcdeEffect.oxygenationLevel = 1;
    state.abcdeEffect.speedModifier = 0;
    state.abcdeEffect.lungeOffsetZ = 0;
    state.abcdeEffect.warningFlash = 0;
    state.abcdeEffect.celebrationFlash = 0;
    state.abcdeEffect.isPlaying = false;
    restoreDefaultRbcAppearance(state);
    return;
  }

  if (mission === 'oxygen_courier') {
    if (
      state.missionController &&
      state.missionType === 'oxygen_courier' &&
      state.missionRunNonce === runNonce
    ) {
      return;
    }

    disposeAllMissionControllers();

    state.missionType = 'oxygen_courier';
    state.missionRunNonce = runNonce;
    state.heroPosX = 0;
    state.heroPosY = 0;
    state.heroVelX = 0;
    state.heroVelY = 0;
    state.cooldownRemaining = 0;
    state.abilityTimer = 0;
    state.missionEffect.oxygenationLevel = 0;
    state.missionEffect.speedModifier = 0;
    state.missionEffect.lungeOffsetZ = 0;
    state.missionEffect.warningFlash = 0;
    state.missionEffect.celebrationFlash = 0;
    state.missionEffect.isPlaying = true;
    state.immuneEffect.isPlaying = false;
    state.plateletEffect.holdTunnelScroll = false;
    state.plateletEffect.isPlaying = false;
    state.waveDefenseEffect.isPlaying = false;
    state.bossFightEffect.holdTunnelScroll = false;
    state.bossFightEffect.isPlaying = false;
    state.abcdeEffect.isPlaying = false;

    // Initialize RBC in venous dark crimson before lung O₂ pickup
    state.rbcDiscMat.color.copy(_rbcVenousColor);
    state.rbcDiscMat.emissive.copy(_rbcVenousEmissive);
    state.rbcDiscMat.emissiveIntensity = 0.25;
    state.rbcHaloMat.color.copy(_rbcHaloVenousColor);
    state.rbcHaloMat.opacity = 0.22;
    for (let i = 0; i < state.rbcO2Nodes.length; i += 1) {
      state.rbcO2Nodes[i].visible = false;
      state.rbcO2Nodes[i].scale.setScalar(0.01);
    }

    const controller = new OxygenCourierMission(
      quality,
      callbacks.onOxygenSnapshot,
    );
    group.add(controller.root);
    state.missionController = controller;
    return;
  }

  if (mission === 'immune_patrol') {
    // Immune Patrol mission (Phase 63): create or cleanly restart when runNonce advances
    if (
      state.immuneController &&
      state.missionType === 'immune_patrol' &&
      state.missionRunNonce === runNonce
    ) {
      return;
    }

    disposeAllMissionControllers();
    restoreDefaultRbcAppearance(state);

    state.missionType = 'immune_patrol';
    state.missionRunNonce = runNonce;
    state.heroPosX = 0;
    state.heroPosY = 0;
    state.heroVelX = 0;
    state.heroVelY = 0;
    state.cooldownRemaining = 0;
    state.abilityTimer = 0;
    state.missionEffect.isPlaying = false;
    state.plateletEffect.holdTunnelScroll = false;
    state.plateletEffect.isPlaying = false;
    state.waveDefenseEffect.isPlaying = false;
    state.bossFightEffect.holdTunnelScroll = false;
    state.bossFightEffect.isPlaying = false;
    state.abcdeEffect.isPlaying = false;
    state.immuneEffect.speedModifier = 0;
    state.immuneEffect.lungeOffsetZ = 0;
    state.immuneEffect.warningFlash = 0;
    state.immuneEffect.celebrationFlash = 0;
    state.immuneEffect.nearbyTargetGlow = 0;
    state.immuneEffect.isPlaying = true;
    state.heroAuraLight.color.copy(_wbcDefaultAuraColor);

    const immuneController = new ImmunePatrolMission(
      quality,
      callbacks.onImmuneSnapshot,
    );
    group.add(immuneController.root);
    state.immuneController = immuneController;
    return;
  }

  if (mission === 'wave_defense') {
    // Pathogen Wave Defense mission (Phase 67): create or cleanly restart when runNonce advances
    if (
      state.waveDefenseController &&
      state.missionType === 'wave_defense' &&
      state.missionRunNonce === runNonce
    ) {
      return;
    }

    disposeAllMissionControllers();
    restoreDefaultRbcAppearance(state);

    state.missionType = 'wave_defense';
    state.missionRunNonce = runNonce;
    state.heroPosX = 0;
    state.heroPosY = 0;
    state.heroVelX = 0;
    state.heroVelY = 0;
    state.cooldownRemaining = 0;
    state.abilityTimer = 0;
    state.missionEffect.isPlaying = false;
    state.immuneEffect.isPlaying = false;
    state.plateletEffect.holdTunnelScroll = false;
    state.plateletEffect.isPlaying = false;
    state.bossFightEffect.holdTunnelScroll = false;
    state.bossFightEffect.isPlaying = false;
    state.abcdeEffect.isPlaying = false;
    state.waveDefenseEffect.speedModifier = 0;
    state.waveDefenseEffect.lungeOffsetZ = 0;
    state.waveDefenseEffect.warningFlash = 0;
    state.waveDefenseEffect.celebrationFlash = 0;
    state.waveDefenseEffect.nearbyTargetGlow = 0;
    state.waveDefenseEffect.isPlaying = true;
    state.heroAuraLight.color.copy(_wbcDefaultAuraColor);

    const waveDefenseController = new WaveDefenseMission(
      quality,
      callbacks.onWaveDefenseSnapshot,
    );
    group.add(waveDefenseController.root);
    state.waveDefenseController = waveDefenseController;
    return;
  }

  if (mission === 'boss_fight') {
    // Biological Boss Fight (Phase 68): create or cleanly restart when runNonce or bossId changes
    if (
      state.bossFightController &&
      state.missionType === 'boss_fight' &&
      state.missionRunNonce === runNonce &&
      state.bossFightBossId === bossId
    ) {
      return;
    }

    disposeAllMissionControllers();
    restoreDefaultRbcAppearance(state);

    state.missionType = 'boss_fight';
    state.missionRunNonce = runNonce;
    state.bossFightBossId = bossId;
    state.heroPosX = 0;
    state.heroPosY = 0;
    state.heroVelX = 0;
    state.heroVelY = 0;
    state.cooldownRemaining = 0;
    state.abilityTimer = 0;
    state.missionEffect.isPlaying = false;
    state.immuneEffect.isPlaying = false;
    state.plateletEffect.holdTunnelScroll = false;
    state.plateletEffect.isPlaying = false;
    state.waveDefenseEffect.isPlaying = false;
    state.abcdeEffect.isPlaying = false;
    state.bossFightEffect.holdTunnelScroll = true;
    state.bossFightEffect.speedModifier = 0;
    state.bossFightEffect.lungeOffsetZ = 0;
    state.bossFightEffect.warningFlash = 0;
    state.bossFightEffect.celebrationFlash = 0;
    state.bossFightEffect.actionReadyGlow = 0;
    state.bossFightEffect.isPlaying = true;
    state.heroAuraLight.color.copy(_wbcDefaultAuraColor);

    const bossController = new BossFightMission(
      bossId,
      quality,
      callbacks.onBossFightSnapshot,
    );
    group.add(bossController.root);
    state.bossFightController = bossController;
    return;
  }

  // Phase 72: 60-Second Golden Minute (ABCDE) rapid primary assessment
  if (mission === 'abcde') {
    if (
      state.abcdeController &&
      state.missionType === 'abcde' &&
      state.missionRunNonce === runNonce
    ) {
      return;
    }

    disposeAllMissionControllers();
    restoreDefaultRbcAppearance(state);

    state.missionType = 'abcde';
    state.missionRunNonce = runNonce;
    state.heroPosX = 0;
    state.heroPosY = 0;
    state.heroVelX = 0;
    state.heroVelY = 0;
    state.cooldownRemaining = 0;
    state.abilityTimer = 0;
    state.missionEffect.isPlaying = false;
    state.immuneEffect.isPlaying = false;
    state.plateletEffect.holdTunnelScroll = false;
    state.plateletEffect.isPlaying = false;
    state.waveDefenseEffect.isPlaying = false;
    state.bossFightEffect.holdTunnelScroll = false;
    state.bossFightEffect.isPlaying = false;
    state.abcdeEffect.oxygenationLevel = 1;
    state.abcdeEffect.speedModifier = 0;
    state.abcdeEffect.lungeOffsetZ = 0;
    state.abcdeEffect.warningFlash = 0;
    state.abcdeEffect.celebrationFlash = 0;
    state.abcdeEffect.isPlaying = true;
    state.heroAuraLight.color.copy(_immuneEmeraldColor);

    const controller = new AbcdeGoldenMinuteMission(
      quality,
      callbacks.onAbcdeSnapshot,
    );
    group.add(controller.root);
    state.abcdeController = controller;
    return;
  }

  if (mission === 'cpr_aed') {
    if (
      state.cprAedController &&
      state.missionType === 'cpr_aed' &&
      state.missionRunNonce === runNonce
    ) return;
    disposeAllMissionControllers();
    restoreDefaultRbcAppearance(state);
    state.missionType = 'cpr_aed';
    state.missionRunNonce = runNonce;
    state.heroPosX = 0;
    state.heroPosY = 0;
    state.heroVelX = 0;
    state.heroVelY = 0;
    state.cooldownRemaining = 0;
    state.abilityTimer = 0;
    state.cprAedEffect.compressionPulse = 0;
    state.cprAedEffect.warningFlash = 0;
    state.cprAedEffect.shockFlash = 0;
    state.cprAedEffect.recoveryFlash = 0;
    state.cprAedEffect.isPlaying = true;
    const controller = new CprAedMission(quality, callbacks.onCprAedSnapshot);
    group.add(controller.root);
    state.cprAedController = controller;
    return;
  }

  // Platelet Rescue mission (Phase 64): create or cleanly restart when runNonce advances
  if (
    state.plateletController &&
    state.missionType === 'platelet_rescue' &&
    state.missionRunNonce === runNonce
  ) {
    return;
  }

  disposeAllMissionControllers();
  restoreDefaultRbcAppearance(state);

  state.missionType = 'platelet_rescue';
  state.missionRunNonce = runNonce;
  state.heroPosX = 0;
  state.heroPosY = 0;
  state.heroVelX = 0;
  state.heroVelY = 0;
  state.cooldownRemaining = 0;
  state.abilityTimer = 0;
  state.missionEffect.isPlaying = false;
  state.immuneEffect.isPlaying = false;
  state.waveDefenseEffect.isPlaying = false;
  state.bossFightEffect.holdTunnelScroll = false;
  state.bossFightEffect.isPlaying = false;
  state.abcdeEffect.isPlaying = false;
  state.plateletEffect.holdTunnelScroll = false;
  state.plateletEffect.speedModifier = 0;
  state.plateletEffect.lungeOffsetZ = 0;
  state.plateletEffect.warningFlash = 0;
  state.plateletEffect.celebrationFlash = 0;
  state.plateletEffect.anchorReadyGlow = 0;
  state.plateletEffect.isPlaying = true;
  state.heroAuraLight.color.copy(_plateletGoldColor);

  const plateletController = new PlateletRescueMission(
    quality,
    callbacks.onPlateletSnapshot,
  );
  group.add(plateletController.root);
  state.plateletController = plateletController;
}

/**
 * Per-frame zero-allocation update for the Phase 61 3D Blood Vessel Tunnel & Cellular Hero.
 */
export function updateCellularHeroScene(
  group: THREE.Group,
  dt: number,
  heroType: HeroType,
  input: HeroInputState,
  camera: THREE.PerspectiveCamera,
): void {
  const state = group.userData.heroArenaState as HeroArenaUserData | undefined;
  if (!state) return;

  const safeDt = Math.min(Math.max(dt, 0), 0.1);
  const cfg = HERO_CONFIGS[heroType];

  // Zero-allocation refresh of skill modifiers only when skillLevels reference changes
  const storeSkillLevels = gameStore.getState().skillLevels;
  if (state.cachedSkillLevels !== storeSkillLevels) {
    state.cachedSkillLevels = storeSkillLevels;
    fillSkillModifiers(storeSkillLevels, state.skillModifiers);
  }
  const mods = state.skillModifiers;
  const heroSpeedMult = heroType === 'rbc' ? mods.rbcSpeedMult : 1.0;

  // 1. Handle instant hero switching cleanly
  if (state.activeHero !== heroType) {
    state.activeHero = heroType;
    state.heroVisuals.rbc.visible = heroType === 'rbc';
    state.heroVisuals.wbc.visible = heroType === 'wbc';
    state.heroVisuals.platelet.visible = heroType === 'platelet';
    state.cooldownRemaining = 0;
    state.abilityTimer = 0;
    state.abilityDuration = cfg.abilityDurationSec;
    state.cooldownDuration =
      cfg.abilityCooldownSec *
      mods.abilityCooldownMult *
      (heroType === 'rbc' ? mods.rbcBoostCooldownMult : 1.0);
    state.rbcFxGroup.visible = false;
    state.wbcFxGroup.visible = false;
    state.plateletFxGroup.visible = false;
    SCRATCH_COLOR.set(cfg.colorHex);
    state.heroAuraLight.color.copy(SCRATCH_COLOR);
  }

  state.elapsed += safeDt;
  state.pulsePhase += safeDt * 4.4; // ~70 BPM organic arterial systolic wave

  // 2. Trigger Hero Special Ability (edge or press while ready)
  if (state.cooldownRemaining > 0) {
    state.cooldownRemaining = Math.max(0, state.cooldownRemaining - safeDt);
  }
  if (state.abilityTimer > 0) {
    state.abilityTimer = Math.max(0, state.abilityTimer - safeDt);
  }

  let abilityJustTriggered = false;
  if (input.abilityPressed && !state.abilityWasPressed && state.cooldownRemaining <= 0) {
    const isImmuneWbc =
      (state.immuneController !== null || state.waveDefenseController !== null) &&
      heroType === 'wbc';
    const isPlateletRescue =
      state.plateletController !== null && heroType === 'platelet';
    const isBossFight = state.bossFightController !== null;
    const baseCooldown = isPlateletRescue
      ? 0.8
      : isBossFight
        ? 0.95
        : isImmuneWbc
          ? 1.85
          : cfg.abilityCooldownSec;
    const effectiveCooldown =
      baseCooldown *
      mods.abilityCooldownMult *
      (heroType === 'rbc' ? mods.rbcBoostCooldownMult : 1.0);
    const effectiveDuration = isPlateletRescue
      ? 0.68
      : isBossFight
        ? 0.72
        : cfg.abilityDurationSec;
    state.abilityDuration = effectiveDuration;
    state.abilityTimer = effectiveDuration;
    state.cooldownDuration = effectiveCooldown;
    state.cooldownRemaining = effectiveCooldown;
    abilityJustTriggered = true;
  }
  state.abilityWasPressed = input.abilityPressed;

  // Phase 64: Fast touch-puzzle assist trigger from HUD mini-puzzle strip
  const plateletAssistSnap =
    state.plateletController !== null ? consumePlateletAnchorSnap() : false;
  if (plateletAssistSnap && heroType === 'platelet') {
    state.abilityDuration = 0.68;
    state.abilityTimer = 0.68;
  }

  const abilityActiveRatio =
    state.abilityTimer > 0 && state.abilityDuration > 0
      ? state.abilityTimer / state.abilityDuration
      : 0;
  const abilityProgress = abilityActiveRatio > 0 ? 1 - abilityActiveRatio : 0;

  // 3. Forward Flow Kinematics & Hero Steering
  const clampedForward = THREE.MathUtils.clamp(input.forward, -1, 1);
  let targetSpeed = cfg.baseSpeed * heroSpeedMult;
  if (clampedForward > 0) {
    targetSpeed = THREE.MathUtils.lerp(
      cfg.baseSpeed * heroSpeedMult,
      cfg.maxSpeed * heroSpeedMult * 0.84,
      clampedForward,
    );
  } else if (clampedForward < 0) {
    targetSpeed = THREE.MathUtils.lerp(
      cfg.baseSpeed * heroSpeedMult,
      cfg.baseSpeed * heroSpeedMult * 0.36,
      -clampedForward,
    );
  }

  // Hero-specific ability speed/lunge modifiers
  let targetLungeZ = 0;
  if (abilityActiveRatio > 0) {
    if (heroType === 'rbc') {
      targetSpeed =
        cfg.maxSpeed *
        heroSpeedMult *
        (0.95 + 0.25 * Math.sin(abilityProgress * Math.PI));
      targetLungeZ = -0.65 * Math.sin(abilityProgress * Math.PI);
    } else if (heroType === 'wbc') {
      targetSpeed = cfg.baseSpeed * 1.45;
      // Crisp phagocytic forward lunge
      targetLungeZ = -0.95 * Math.sin(abilityProgress * Math.PI);
    } else if (heroType === 'platelet') {
      // Fibrin anchor briefly stabilizes flow velocity
      targetSpeed = cfg.baseSpeed * 0.72;
      targetLungeZ = 0.15 * Math.sin(abilityProgress * Math.PI);
    }
  }

  // Phase 62, 63 & 64: Apply active mission speed/lunge modifiers
  if (state.missionController) {
    if (!state.missionEffect.isPlaying) {
      targetSpeed = cfg.baseSpeed * 0.48;
      targetLungeZ = 0;
    } else {
      targetSpeed = Math.max(
        3.2,
        targetSpeed + state.missionEffect.speedModifier,
      );
      targetLungeZ += state.missionEffect.lungeOffsetZ;
    }
  } else if (state.immuneController) {
    if (!state.immuneEffect.isPlaying) {
      targetSpeed = cfg.baseSpeed * 0.48;
      targetLungeZ = 0;
    } else {
      targetSpeed = Math.max(
        4.0,
        targetSpeed + state.immuneEffect.speedModifier,
      );
      targetLungeZ += state.immuneEffect.lungeOffsetZ;
    }
  } else if (state.waveDefenseController) {
    if (!state.waveDefenseEffect.isPlaying) {
      targetSpeed = cfg.baseSpeed * 0.48;
      targetLungeZ = 0;
    } else {
      targetSpeed = Math.max(
        4.0,
        targetSpeed + state.waveDefenseEffect.speedModifier,
      );
      targetLungeZ += state.waveDefenseEffect.lungeOffsetZ;
    }
  } else if (state.plateletController) {
    if (!state.plateletEffect.isPlaying) {
      targetSpeed = state.plateletEffect.holdTunnelScroll
        ? 0.14
        : cfg.baseSpeed * 0.45;
      targetLungeZ = 0;
    } else if (state.plateletEffect.holdTunnelScroll) {
      // Stage 2 (fibrin_weave): gently hold tunnel drift near zero right at the breach
      targetSpeed = 0.28;
      targetLungeZ = state.plateletEffect.lungeOffsetZ;
    } else {
      // Stage 1 (rush_to_breach): responsive rush + optional vWF Boost Rings
      targetSpeed = Math.max(
        4.5,
        targetSpeed + state.plateletEffect.speedModifier,
      );
      targetLungeZ += state.plateletEffect.lungeOffsetZ;
    }
  } else if (state.bossFightController) {
    if (!state.bossFightEffect.isPlaying) {
      targetSpeed = 0.14;
      targetLungeZ = 0;
    } else if (state.bossFightEffect.holdTunnelScroll) {
      // Hold tunnel forward drift steady in Boss Arena so player focuses on dodging & mechanism nodes
      targetSpeed = 0.28;
      targetLungeZ = state.bossFightEffect.lungeOffsetZ;
    }
  } else if (state.abcdeController) {
    if (!state.abcdeEffect.isPlaying) {
      targetSpeed = cfg.baseSpeed * 0.48;
      targetLungeZ = 0;
    } else {
      targetSpeed = Math.max(
        4.0,
        targetSpeed + state.abcdeEffect.speedModifier,
      );
      targetLungeZ += state.abcdeEffect.lungeOffsetZ;
    }
  }

  state.currentSpeed = THREE.MathUtils.damp(
    state.currentSpeed,
    targetSpeed,
    5.5,
    safeDt,
  );
  state.heroLungeZ = THREE.MathUtils.damp(
    state.heroLungeZ,
    targetLungeZ,
    9.0,
    safeDt,
  );

  // Smooth lateral X/Y steering inside the vessel cross-section
  const steerX = THREE.MathUtils.clamp(input.moveX, -1, 1);
  const steerY = THREE.MathUtils.clamp(input.moveY, -1, 1);
  const accelLambda = 7.5 + cfg.mobility * 5.0;

  state.heroVelX = THREE.MathUtils.damp(
    state.heroVelX,
    steerX * cfg.lateralSpeed,
    accelLambda,
    safeDt,
  );
  state.heroVelY = THREE.MathUtils.damp(
    state.heroVelY,
    steerY * cfg.lateralSpeed,
    accelLambda,
    safeDt,
  );

  state.heroPosX += state.heroVelX * safeDt;
  state.heroPosY += state.heroVelY * safeDt;

  // Clean radial vessel-wall clamping so hero never clips outside the endothelial wall
  const radialDistSq =
    state.heroPosX * state.heroPosX + state.heroPosY * state.heroPosY;
  if (radialDistSq > HERO_MAX_RADIUS * HERO_MAX_RADIUS) {
    const radialDist = Math.sqrt(radialDistSq);
    const inv = HERO_MAX_RADIUS / radialDist;
    state.heroPosX *= inv;
    state.heroPosY *= inv;
    // Gently damp outward radial velocity along wall contact
    state.heroVelX *= 0.85;
    state.heroVelY *= 0.85;
  }

  // Gentle organic buoyancy hover + responsive banking roll/pitch
  const hoverY = Math.sin(state.elapsed * 2.6) * 0.045;
  const hoverX = Math.cos(state.elapsed * 1.9) * 0.025;

  state.heroBankZ = THREE.MathUtils.damp(
    state.heroBankZ,
    -steerX * (0.34 + cfg.mobility * 0.16),
    8.0,
    safeDt,
  );
  state.heroPitchX = THREE.MathUtils.damp(
    state.heroPitchX,
    steerY * 0.28,
    8.0,
    safeDt,
  );

  state.heroRoot.position.set(
    state.heroPosX + hoverX,
    state.heroPosY + hoverY,
    state.heroLungeZ,
  );
  state.heroRoot.rotation.set(state.heroPitchX, -steerX * 0.14, state.heroBankZ);

  // 4. Hero-specific idle & ability animations + visual FX
  state.heroAuraLight.intensity = 2.3 + abilityActiveRatio * 3.8;

  if (heroType === 'rbc') {
    const rbcGroup = state.heroVisuals.rbc;
    // Aerodynamic gentle tumble/spin
    rbcGroup.rotation.y = Math.sin(state.elapsed * 1.4) * 0.18;
    state.rbcO2Cluster.rotation.y = state.elapsed * (1.8 + abilityActiveRatio * 5.0);

    const showStreaks = abilityActiveRatio > 0.01 || clampedForward > 0.4;
    state.rbcFxGroup.visible = showStreaks;
    if (showStreaks) {
      const intensity = Math.max(abilityActiveRatio, clampedForward * 0.55);
      for (let i = 0; i < state.rbcStreaks.length; i += 1) {
        const streak = state.rbcStreaks[i];
        const pulse = 0.75 + 0.35 * Math.sin(state.elapsed * 24 + i * 1.3);
        streak.scale.set(
          0.7 + intensity * 0.7,
          0.7 + intensity * 0.7,
          (0.45 + intensity * 1.35) * pulse,
        );
      }
    }
  } else if (heroType === 'wbc') {
    // Organic amoeboid pseudopod breathing & internal granule orbit
    state.wbcGranulesGroup.rotation.y = state.elapsed * 1.3;
    state.wbcGranulesGroup.rotation.x = Math.sin(state.elapsed * 0.9) * 0.35;

    for (let i = 0; i < state.wbcPseudopods.length; i += 1) {
      const pod = state.wbcPseudopods[i];
      const breathe =
        0.85 +
        0.24 * Math.sin(state.elapsed * 3.2 + i * 1.1) +
        abilityActiveRatio * 0.35;
      pod.scale.setScalar(breathe);
    }

    const showPulse = abilityActiveRatio > 0.01;
    state.wbcFxGroup.visible = showPulse;
    if (showPulse) {
      const expandOuter = 0.8 + abilityProgress * 3.2;
      const expandInner = 0.65 + abilityProgress * 2.25;
      state.wbcPulseRingOuter.scale.setScalar(expandOuter);
      state.wbcPulseRingOuter.position.z = -abilityProgress * 2.6;
      state.wbcPulseRingInner.scale.setScalar(expandInner);
      state.wbcPulseRingInner.position.z = -abilityProgress * 1.4;
      state.wbcAuraShell.scale.setScalar(1.0 + Math.sin(abilityProgress * Math.PI) * 0.65);
      state.wbcAuraShell.rotation.y = state.elapsed * 3.5;
      state.wbcAuraShell.rotation.x = state.elapsed * 2.2;

      const fade = Math.sin(abilityProgress * Math.PI);
      (state.wbcPulseRingOuter.material as THREE.MeshBasicMaterial).opacity =
        0.88 * fade;
      (state.wbcPulseRingInner.material as THREE.MeshBasicMaterial).opacity =
        0.92 * fade;
      (state.wbcAuraShell.material as THREE.MeshBasicMaterial).opacity =
        0.42 * fade;
    }
  } else {
    // Platelet agile spin + extending fibrin spikes & golden web
    state.heroVisuals.platelet.rotation.z =
      state.elapsed * (0.9 + abilityActiveRatio * 2.4);

    const spikeExtension = 1.0 + abilityActiveRatio * 0.72;
    for (let i = 0; i < state.plateletSpikes.length; i += 1) {
      state.plateletSpikes[i].scale.set(1, spikeExtension, 1);
    }

    const showFibrin = abilityActiveRatio > 0.01;
    state.plateletFxGroup.visible = showFibrin;
    if (showFibrin) {
      const envelope = Math.sin(abilityProgress * Math.PI);
      const reach = 0.45 + envelope * 1.25;
      for (let i = 0; i < state.plateletFibrinStrands.length; i += 1) {
        state.plateletFibrinStrands[i].scale.set(1, reach, 1);
      }
      state.plateletFibrinWeb.scale.setScalar(0.65 + envelope * 1.05);
      state.plateletFibrinWeb.rotation.z = -state.elapsed * 1.8;
      (state.plateletFibrinWeb.material as THREE.MeshBasicMaterial).opacity =
        0.78 * envelope;
    }
  }

  // 5. Infinite Scrolling Blood Vessel Corridor & Arterial Systolic Pulse
  const travelDelta = state.currentSpeed * safeDt;
  state.scrollOffset += travelDelta;

  // Phase 62: Step Oxygen Courier 3D mission and apply live hemoglobin oxygenation tint
  if (state.missionController) {
    state.missionController.update(
      safeDt,
      state.heroRoot.position,
      travelDelta,
      state.missionEffect,
    );

    const oxy = state.missionEffect.oxygenationLevel;
    state.rbcDiscMat.color
      .copy(_rbcVenousColor)
      .lerp(_rbcArterialColor, oxy);
    state.rbcDiscMat.emissive
      .copy(_rbcVenousEmissive)
      .lerp(_rbcArterialEmissive, oxy);
    state.rbcDiscMat.emissiveIntensity =
      0.25 + oxy * 0.52 + state.missionEffect.celebrationFlash * 0.48;
    state.rbcHaloMat.color
      .copy(_rbcHaloVenousColor)
      .lerp(_rbcHaloArterialColor, oxy);
    state.rbcHaloMat.opacity = 0.22 + oxy * 0.48;

    for (let i = 0; i < state.rbcO2Nodes.length; i += 1) {
      const threshold = (i + 1) * 0.22;
      const nodeFill = THREE.MathUtils.clamp(
        (oxy - (threshold - 0.22)) / 0.22,
        0,
        1,
      );
      const node = state.rbcO2Nodes[i];
      node.visible = nodeFill > 0.04;
      node.scale.setScalar(Math.max(0.01, nodeFill * 1.12));
    }

    if (state.missionEffect.warningFlash > 0.02) {
      state.heroAuraLight.color.copy(_missionWarningColor);
      state.heroAuraLight.intensity = 3.2 + state.missionEffect.warningFlash * 4.5;
    } else if (state.missionEffect.celebrationFlash > 0.02) {
      state.heroAuraLight.color.copy(_missionCelebrateColor);
      state.heroAuraLight.intensity =
        2.8 + state.missionEffect.celebrationFlash * 4.2;
    } else {
      SCRATCH_COLOR.copy(_rbcVenousColor).lerp(_rbcArterialColor, oxy);
      state.heroAuraLight.color.copy(SCRATCH_COLOR);
    }
  } else if (state.immuneController) {
    // Phase 63: Step Immune Patrol 3D mission with Neutrophil position & Chemotaxis Pulse state
    state.immuneController.update(
      safeDt,
      state.heroRoot.position,
      travelDelta,
      abilityActiveRatio > 0.01,
      abilityJustTriggered,
      state.immuneEffect,
    );

    if (state.immuneEffect.celebrationFlash > 0.02) {
      state.heroAuraLight.color.copy(_immuneEmeraldColor);
      state.heroAuraLight.intensity =
        3.0 + state.immuneEffect.celebrationFlash * 4.4;
    } else if (state.immuneEffect.warningFlash > 0.05) {
      state.heroAuraLight.color.copy(_missionWarningColor);
      state.heroAuraLight.intensity =
        2.6 + state.immuneEffect.warningFlash * 3.0;
    } else if (state.immuneEffect.nearbyTargetGlow > 0.05) {
      SCRATCH_COLOR.copy(_wbcDefaultAuraColor).lerp(
        _immuneEmeraldColor,
        state.immuneEffect.nearbyTargetGlow * 0.72,
      );
      state.heroAuraLight.color.copy(SCRATCH_COLOR);
      state.heroAuraLight.intensity =
        2.5 + state.immuneEffect.nearbyTargetGlow * 1.8;
    } else {
      state.heroAuraLight.color.copy(_wbcDefaultAuraColor);
    }
  } else if (state.waveDefenseController) {
    // Phase 67: Step 4-Wave Pathogen Defense mission with Neutrophil position & Chemotaxis Pulse state
    state.waveDefenseController.update(
      safeDt,
      state.heroRoot.position,
      travelDelta,
      abilityActiveRatio > 0.01,
      abilityJustTriggered,
      state.waveDefenseEffect,
    );

    if (state.waveDefenseEffect.celebrationFlash > 0.02) {
      state.heroAuraLight.color.copy(_immuneEmeraldColor);
      state.heroAuraLight.intensity =
        3.0 + state.waveDefenseEffect.celebrationFlash * 4.4;
    } else if (state.waveDefenseEffect.warningFlash > 0.05) {
      state.heroAuraLight.color.copy(_plateletGoldColor);
      state.heroAuraLight.intensity =
        2.7 + state.waveDefenseEffect.warningFlash * 3.4;
    } else if (state.waveDefenseEffect.nearbyTargetGlow > 0.05) {
      SCRATCH_COLOR.copy(_wbcDefaultAuraColor).lerp(
        _immuneEmeraldColor,
        state.waveDefenseEffect.nearbyTargetGlow * 0.72,
      );
      state.heroAuraLight.color.copy(SCRATCH_COLOR);
      state.heroAuraLight.intensity =
        2.5 + state.waveDefenseEffect.nearbyTargetGlow * 1.8;
    } else {
      state.heroAuraLight.color.copy(_wbcDefaultAuraColor);
    }
  } else if (state.plateletController) {
    // Phase 64: Step Platelet Rescue 3D mission with Platelet position & Fibrin Anchor state
    state.plateletController.update(
      safeDt,
      state.heroRoot.position,
      travelDelta,
      abilityActiveRatio > 0.01,
      abilityJustTriggered,
      plateletAssistSnap,
      state.plateletEffect,
    );

    if (state.plateletEffect.celebrationFlash > 0.02) {
      state.heroAuraLight.color.copy(_plateletSealBrightColor);
      state.heroAuraLight.intensity =
        3.1 + state.plateletEffect.celebrationFlash * 4.5;
    } else if (state.plateletEffect.warningFlash > 0.05) {
      state.heroAuraLight.color.copy(_missionWarningColor);
      state.heroAuraLight.intensity =
        2.6 + state.plateletEffect.warningFlash * 2.8;
    } else if (state.plateletEffect.anchorReadyGlow > 0.05) {
      SCRATCH_COLOR.copy(_plateletGoldColor).lerp(
        _plateletSealBrightColor,
        state.plateletEffect.anchorReadyGlow * 0.85,
      );
      state.heroAuraLight.color.copy(SCRATCH_COLOR);
      state.heroAuraLight.intensity =
        2.6 + state.plateletEffect.anchorReadyGlow * 2.2;
    } else {
      state.heroAuraLight.color.copy(_plateletGoldColor);
    }
  } else if (state.bossFightController) {
    // Phase 68: Step Biological Boss Fight 3D engine
    state.bossFightController.update(
      safeDt,
      state.heroRoot.position,
      abilityActiveRatio > 0.01,
      abilityJustTriggered,
      state.bossFightEffect,
    );

    if (state.bossFightEffect.celebrationFlash > 0.02) {
      state.heroAuraLight.color.copy(_immuneEmeraldColor);
      state.heroAuraLight.intensity =
        3.2 + state.bossFightEffect.celebrationFlash * 4.6;
    } else if (state.bossFightEffect.warningFlash > 0.05) {
      state.heroAuraLight.color.copy(_missionWarningColor);
      state.heroAuraLight.intensity =
        2.8 + state.bossFightEffect.warningFlash * 3.8;
    } else if (state.bossFightEffect.actionReadyGlow > 0.05) {
      SCRATCH_COLOR.copy(_wbcDefaultAuraColor).lerp(
        _plateletSealBrightColor,
        state.bossFightEffect.actionReadyGlow * 0.78,
      );
      state.heroAuraLight.color.copy(SCRATCH_COLOR);
      state.heroAuraLight.intensity =
        2.6 + state.bossFightEffect.actionReadyGlow * 2.0;
    } else {
      SCRATCH_COLOR.set(cfg.colorHex);
      state.heroAuraLight.color.copy(SCRATCH_COLOR);
    }
  } else if (state.abcdeController) {
    // Phase 72: Step 60-Second Golden Minute (ABCDE) primary survey mission
    state.abcdeController.update(
      safeDt,
      state.heroRoot.position,
      travelDelta,
      state.abcdeEffect,
    );

    const oxy = state.abcdeEffect.oxygenationLevel;
    state.rbcDiscMat.color
      .copy(_rbcVenousColor)
      .lerp(_rbcArterialColor, oxy);
    state.rbcDiscMat.emissive
      .copy(_rbcVenousEmissive)
      .lerp(_rbcArterialEmissive, oxy);
    state.rbcDiscMat.emissiveIntensity =
      0.28 + oxy * 0.48 + state.abcdeEffect.celebrationFlash * 0.45;
    state.rbcHaloMat.color
      .copy(_rbcHaloVenousColor)
      .lerp(_rbcHaloArterialColor, oxy);
    state.rbcHaloMat.opacity = 0.24 + oxy * 0.45;

    if (state.abcdeEffect.warningFlash > 0.02) {
      state.heroAuraLight.color.copy(_missionWarningColor);
      state.heroAuraLight.intensity = 3.0 + state.abcdeEffect.warningFlash * 4.2;
    } else if (state.abcdeEffect.celebrationFlash > 0.02) {
      state.heroAuraLight.color.copy(_immuneEmeraldColor);
      state.heroAuraLight.intensity =
        2.8 + state.abcdeEffect.celebrationFlash * 4.2;
    } else {
      SCRATCH_COLOR.copy(_rbcVenousColor).lerp(_immuneEmeraldColor, oxy);
      state.heroAuraLight.color.copy(SCRATCH_COLOR);
    }
  } else if (state.cprAedController) {
    state.cprAedController.update(safeDt, input.abilityPressed, state.cprAedEffect);
    state.rbcDiscMat.emissiveIntensity =
      0.45 + state.cprAedEffect.compressionPulse * 0.8 + state.cprAedEffect.recoveryFlash * 1.2;
    if (state.cprAedEffect.shockFlash > 0.02) {
      state.heroAuraLight.color.setHex(0x67e8f9);
      state.heroAuraLight.intensity = 4 + state.cprAedEffect.shockFlash * 5;
    } else if (state.cprAedEffect.warningFlash > 0.02) {
      state.heroAuraLight.color.copy(_missionWarningColor);
      state.heroAuraLight.intensity = 3 + state.cprAedEffect.warningFlash * 4;
    } else {
      state.heroAuraLight.color.copy(_immuneEmeraldColor);
      state.heroAuraLight.intensity = 2.4 + state.cprAedEffect.recoveryFlash * 3;
    }
  }

  // Scroll endothelial canvas texture seamlessly in lockstep with tunnel ring speed
  const texRepeatY = state.vesselTexture.repeat.y;
  state.vesselTexture.offset.y =
    (state.scrollOffset / TUNNEL_LENGTH) * texRepeatY;

  // Subtle arterial wall systolic radial expansion
  const arterialPulse = 1 + Math.sin(state.pulsePhase) * 0.026;
  state.vesselWallMesh.scale.set(arterialPulse, arterialPulse, 1);

  for (let i = 0; i < state.vesselRings.length; i += 1) {
    const ring = state.vesselRings[i];
    ring.position.z += travelDelta;
    if (ring.position.z > TUNNEL_FRONT_Z) {
      ring.position.z -= TUNNEL_LENGTH;
    }
    const wavePulse =
      1 + Math.sin(state.pulsePhase - ring.position.z * 0.22) * 0.032;
    ring.scale.set(wavePulse, wavePulse, 1);
  }

  // Keep lead arterial illumination smoothly centered ahead of the hero
  state.leadLight.position.set(
    state.heroPosX * 0.55,
    state.heroPosY * 0.55 + 0.5,
    -6.0,
  );

  // 6. Seamless Wrapping Ambient RBC & Plasma InstancedMeshes (Zero Allocations)
  const rbcData = state.ambientRbcData;
  for (let i = 0; i < rbcData.length; i += 1) {
    const item = rbcData[i];
    item.z += travelDelta * item.speedFactor;
    if (item.z > TUNNEL_FRONT_Z) {
      item.z -= TUNNEL_LENGTH;
    }
    item.rotX += item.spinX * safeDt;
    item.rotY += item.spinY * safeDt;

    const rPulse = item.radius * arterialPulse;
    _instDummy.position.set(
      Math.cos(item.angle) * rPulse,
      Math.sin(item.angle) * rPulse,
      item.z,
    );
    _instDummy.rotation.set(item.rotX, item.rotY, item.rotZ);
    _instDummy.scale.setScalar(item.scale);
    _instDummy.updateMatrix();
    state.ambientRbcMesh.setMatrixAt(i, _instDummy.matrix);
  }
  state.ambientRbcMesh.instanceMatrix.needsUpdate = true;

  const plasmaData = state.plasmaData;
  for (let i = 0; i < plasmaData.length; i += 1) {
    const item = plasmaData[i];
    item.z += travelDelta * item.speedFactor;
    if (item.z > TUNNEL_FRONT_Z) {
      item.z -= TUNNEL_LENGTH;
    }
    _instDummy.position.set(
      Math.cos(item.angle) * item.radius,
      Math.sin(item.angle) * item.radius,
      item.z,
    );
    _instDummy.rotation.set(
      state.elapsed * item.spinX,
      state.elapsed * item.spinY,
      0,
    );
    // Elongate plasma particles subtly at high velocity for crisp motion speed lines
    const stretchZ = 1 + (state.currentSpeed / 25) * 3.2;
    _instDummy.scale.set(item.scale, item.scale, item.scale * stretchZ);
    _instDummy.updateMatrix();
    state.plasmaMesh.setMatrixAt(i, _instDummy.matrix);
  }
  state.plasmaMesh.instanceMatrix.needsUpdate = true;

  // 7. Smooth Third-Person Chase Camera with Gentle Turn Banking & Dynamic Speed FOV
  const speedNorm = THREE.MathUtils.clamp(
    (state.currentSpeed - 4.0) / 21.0,
    0,
    1,
  );
  const desiredFov = THREE.MathUtils.lerp(
    BASE_CAMERA_FOV,
    BOOST_CAMERA_FOV,
    speedNorm,
  );
  if (Math.abs(camera.fov - desiredFov) > 0.04) {
    camera.fov = THREE.MathUtils.damp(camera.fov, desiredFov, 6.0, safeDt);
    camera.updateProjectionMatrix();
  }

  const isBossArenaHold =
    state.bossFightController !== null && state.bossFightEffect.holdTunnelScroll;
  const isWeavingBreach =
    (state.plateletController !== null && state.plateletEffect.holdTunnelScroll) ||
    isBossArenaHold;
  _camDesiredPos.set(
    state.heroPosX * (isWeavingBreach ? 0.34 : 0.62),
    state.heroPosY * (isWeavingBreach ? 0.34 : 0.62) +
      (isWeavingBreach ? 0.32 : 0.56),
    isBossArenaHold ? 3.95 : isWeavingBreach ? 3.85 : 3.55 + speedNorm * 0.25,
  );
  _camLookTarget.set(
    state.heroPosX * (isWeavingBreach ? 0.42 : 0.88),
    state.heroPosY * (isWeavingBreach ? 0.42 : 0.88),
    isBossArenaHold ? -2.9 : isWeavingBreach ? -2.4 : -8.5,
  );

  if (!state.cameraInitialized || safeDt <= 0) {
    camera.position.copy(_camDesiredPos);
    state.cameraInitialized = true;
  } else {
    const camLerp = 1 - Math.exp(-7.2 * safeDt);
    camera.position.lerp(_camDesiredPos, camLerp);
    const activeWarningFlash =
      state.missionController
        ? state.missionEffect.warningFlash
        : state.bossFightController
          ? state.bossFightEffect.warningFlash
          : state.abcdeController
            ? state.abcdeEffect.warningFlash
            : 0;
    if (activeWarningFlash > 0.02) {
      const shake = activeWarningFlash * 0.085;
      camera.position.x += Math.sin(state.elapsed * 46) * shake;
      camera.position.y += Math.cos(state.elapsed * 39) * shake;
    }
  }

  // Ensure up-vector banks smoothly with horizontal turns without gimbal issues
  const bankAngle = state.heroBankZ * 0.22;
  SCRATCH_VEC3.set(Math.sin(bankAngle), Math.cos(bankAngle), 0).normalize();
  camera.up.lerp(SCRATCH_VEC3, safeDt > 0 ? 1 - Math.exp(-8.0 * safeDt) : 1);
  camera.lookAt(_camLookTarget);

  // 8. Publish zero-allocation live telemetry for HeroControlHUD
  heroArenaRuntimeStats.speedMmPerSec = Math.round(state.currentSpeed * 2.2);
  heroArenaRuntimeStats.speedRatio = speedNorm;
  heroArenaRuntimeStats.cooldownRemaining = state.cooldownRemaining;
  heroArenaRuntimeStats.cooldownDuration = state.cooldownDuration;
  heroArenaRuntimeStats.abilityActiveRatio = abilityActiveRatio;
  heroArenaRuntimeStats.distanceMm = Math.round(state.scrollOffset * 0.6);
}

/**
 * Cleanly disposes every geometry, material, instanced buffer, and procedural canvas texture
 * allocated inside the Cellular Hero Arena.
 */
export function disposeCellularHeroScene(group: THREE.Group): void {
  const state = group.userData.heroArenaState as HeroArenaUserData | undefined;
  if (state?.missionController) {
    state.missionController.dispose();
    state.missionController = null;
  }
  if (state?.immuneController) {
    state.immuneController.dispose();
    state.immuneController = null;
  }
  if (state?.plateletController) {
    state.plateletController.dispose();
    state.plateletController = null;
  }
  if (state?.waveDefenseController) {
    state.waveDefenseController.dispose();
    state.waveDefenseController = null;
  }
  if (state?.bossFightController) {
    state.bossFightController.dispose();
    state.bossFightController = null;
  }
  if (state?.abcdeController) {
    state.abcdeController.dispose();
    state.abcdeController = null;
  }
  if (state?.cprAedController) {
    state.cprAedController.dispose();
    state.cprAedController = null;
  }
  resetPlateletAnchorSnap();
  if (group.userData.heroArenaState) {
    delete group.userData.heroArenaState;
  }
  disposeObject3D(group);
}
