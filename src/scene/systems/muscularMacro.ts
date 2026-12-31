import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';
import {
  SCRATCH_COLOR,
  SCRATCH_VEC3,
  freezeStaticTransforms,
} from '../memoryUtils';

interface MuscularQualityPreset {
  bellyWidthSegs: number;
  bellyHeightSegs: number;
  latheRadialSegs: number;
  tubeSegs: number;
  tubeRadialSegs: number;
  capsuleCapSegs: number;
  capsuleRadialSegs: number;
  fiberTextureSize: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, MuscularQualityPreset> = {
  low: {
    bellyWidthSegs: 12,
    bellyHeightSegs: 10,
    latheRadialSegs: 10,
    tubeSegs: 14,
    tubeRadialSegs: 8,
    capsuleCapSegs: 4,
    capsuleRadialSegs: 8,
    fiberTextureSize: 128,
  },
  medium: {
    bellyWidthSegs: 18,
    bellyHeightSegs: 14,
    latheRadialSegs: 14,
    tubeSegs: 20,
    tubeRadialSegs: 10,
    capsuleCapSegs: 6,
    capsuleRadialSegs: 12,
    fiberTextureSize: 256,
  },
  high: {
    bellyWidthSegs: 24,
    bellyHeightSegs: 18,
    latheRadialSegs: 20,
    tubeSegs: 28,
    tubeRadialSegs: 12,
    capsuleCapSegs: 8,
    capsuleRadialSegs: 16,
    fiberTextureSize: 512,
  },
};

interface MuscularSexSpec {
  upperVolumeScale: number;
  lowerVolumeScale: number;

  // Neck (Sternocleidomastoid origin/insertion coordinates)
  neckBaseY: number;
  neckTopY: number;
  neckMastoidX: number;
  neckMastoidZ: number;
  clavicleMidX: number;
  clavicleY: number;
  clavicleZ: number;

  // Torso anterior pectoral coordinates (aligned over ribcage & sternum, inside skin shell)
  pecTopY: number;
  pecBotY: number;
  pecInnerX: number;
  pecOuterX: number;
  pecFrontZ: number;
  pecThickness: number;
  pecInsertionX: number;
  pecInsertionY: number;
  pecInsertionZ: number;

  // Abdominals (rectus abdominis + waist-contour obliques)
  abTopY: number;
  abBotY: number;
  abHalfWidth: number;
  abFrontZ: number;
  abThickness: number;
  waistHalfW: number;
  waistY: number;
  obliqueIliacHalfW: number;
  obliqueIliacY: number;
  obliqueTopHalfW: number;

  // Back & dorsals (trapezius slope + latissimus dorsi wings)
  neckTrapY: number;
  neckTrapX: number;
  neckTrapZ: number;
  trapOuterX: number;
  trapOuterY: number;
  trapOuterZ: number;
  trapLowerY: number;
  trapBackZ: number;
  trapThickness: number;
  latTopY: number;
  latBotY: number;
  latOuterX: number;
  latWaistX: number;
  latBackZ: number;
  latThickness: number;

  // Upper limbs (exact pivot match with integumentaryMacro & skeletalAppendicular)
  shoulderX: number;
  shoulderY: number;
  shoulderZ: number;
  armAbduction: number;
  upperArmLength: number;
  forearmLength: number;
  deltoidR: number;
  bicepR: number;
  tricepR: number;
  forearmTopR: number;
  forearmMidR: number;
  forearmWristR: number;

  // Lower limbs (exact hip->knee->ankle Q-angle match with skin & skeleton)
  hipSocketX: number;
  hipSocketY: number;
  kneeX: number;
  kneeY: number;
  ankleX: number;
  ankleY: number;
  thighTopR: number;
  thighMidR: number;
  thighBotR: number;
  gluteR: number;
  gluteBackZ: number;
  calfPeakR: number;
  ankleTendonR: number;
}

const MALE_MUSCULAR_SPEC: MuscularSexSpec = {
  upperVolumeScale: 1.22,
  lowerVolumeScale: 1.14,

  neckBaseY: 1.392,
  neckTopY: 1.542,
  neckMastoidX: 0.056,
  neckMastoidZ: -0.022,
  clavicleMidX: 0.064,
  clavicleY: 1.396,
  clavicleZ: 0.044,

  pecTopY: 1.378,
  pecBotY: 1.216,
  pecInnerX: 0.014,
  pecOuterX: 0.164,
  pecFrontZ: 0.097,
  pecThickness: 0.024,
  pecInsertionX: 0.198,
  pecInsertionY: 1.324,
  pecInsertionZ: 0.012,

  abTopY: 1.202,
  abBotY: 0.858,
  abHalfWidth: 0.062,
  abFrontZ: 0.082,
  abThickness: 0.0155,
  waistHalfW: 0.128,
  waistY: 1.032,
  obliqueIliacHalfW: 0.132,
  obliqueIliacY: 0.942,
  obliqueTopHalfW: 0.146,

  neckTrapY: 1.482,
  neckTrapX: 0.036,
  neckTrapZ: -0.044,
  trapOuterX: 0.188,
  trapOuterY: 1.384,
  trapOuterZ: -0.03,
  trapLowerY: 1.142,
  trapBackZ: -0.088,
  trapThickness: 0.021,
  latTopY: 1.3,
  latBotY: 0.976,
  latOuterX: 0.168,
  latWaistX: 0.118,
  latBackZ: -0.091,
  latThickness: 0.02,

  shoulderX: 0.214,
  shoulderY: 1.375,
  shoulderZ: -0.008,
  armAbduction: 0.145,
  upperArmLength: 0.285,
  forearmLength: 0.26,
  deltoidR: 0.048,
  bicepR: 0.0245,
  tricepR: 0.0255,
  forearmTopR: 0.034,
  forearmMidR: 0.0275,
  forearmWristR: 0.0165,

  hipSocketX: 0.098,
  hipSocketY: 0.855,
  kneeX: 0.102,
  kneeY: 0.475,
  ankleX: 0.104,
  ankleY: 0.082,
  thighTopR: 0.068,
  thighMidR: 0.061,
  thighBotR: 0.042,
  gluteR: 0.056,
  gluteBackZ: -0.064,
  calfPeakR: 0.045,
  ankleTendonR: 0.02,
};

const FEMALE_MUSCULAR_SPEC: MuscularSexSpec = {
  upperVolumeScale: 0.96,
  lowerVolumeScale: 0.96,

  neckBaseY: 1.344,
  neckTopY: 1.488,
  neckMastoidX: 0.047,
  neckMastoidZ: -0.018,
  clavicleMidX: 0.052,
  clavicleY: 1.348,
  clavicleZ: 0.036,

  pecTopY: 1.328,
  pecBotY: 1.186,
  pecInnerX: 0.012,
  pecOuterX: 0.134,
  pecFrontZ: 0.08,
  pecThickness: 0.0165,
  pecInsertionX: 0.158,
  pecInsertionY: 1.292,
  pecInsertionZ: 0.006,

  abTopY: 1.17,
  abBotY: 0.85,
  abHalfWidth: 0.048,
  abFrontZ: 0.066,
  abThickness: 0.0115,
  waistHalfW: 0.098,
  waistY: 1.028,
  obliqueIliacHalfW: 0.138,
  obliqueIliacY: 0.935,
  obliqueTopHalfW: 0.12,

  neckTrapY: 1.43,
  neckTrapX: 0.029,
  neckTrapZ: -0.036,
  trapOuterX: 0.15,
  trapOuterY: 1.338,
  trapOuterZ: -0.026,
  trapLowerY: 1.115,
  trapBackZ: -0.074,
  trapThickness: 0.015,
  latTopY: 1.258,
  latBotY: 0.968,
  latOuterX: 0.136,
  latWaistX: 0.092,
  latBackZ: -0.075,
  latThickness: 0.0145,

  shoulderX: 0.172,
  shoulderY: 1.335,
  shoulderZ: -0.008,
  armAbduction: 0.185,
  upperArmLength: 0.265,
  forearmLength: 0.242,
  deltoidR: 0.038,
  bicepR: 0.0185,
  tricepR: 0.0192,
  forearmTopR: 0.0265,
  forearmMidR: 0.0215,
  forearmWristR: 0.0135,

  hipSocketX: 0.114,
  hipSocketY: 0.845,
  kneeX: 0.094,
  kneeY: 0.468,
  ankleX: 0.092,
  ankleY: 0.078,
  thighTopR: 0.064,
  thighMidR: 0.055,
  thighBotR: 0.037,
  gluteR: 0.057,
  gluteBackZ: -0.066,
  calfPeakR: 0.038,
  ankleTendonR: 0.017,
};

const BODY_GROUND_OFFSET_Y = 0.018;

// Rich fibrous anatomical crimson-burgundy muscle palette + crisp pale-ivory/silver tendons (#e2e8f0)
const BASE_MUSCLE_COLOR = new THREE.Color('#be123c');
const DEEP_MUSCLE_COLOR = new THREE.Color('#9f1239');
const HYPOXIC_MUSCLE_COLOR = new THREE.Color('#7f1d3d');
const SELECTED_MUSCLE_COLOR = new THREE.Color('#e11d48');
const REST_MUSCLE_EMISSIVE = new THREE.Color('#4c0519');
const REST_MUSCLE_RIM = new THREE.Color('#fb7185');
const REST_MUSCLE_SHEEN = new THREE.Color('#fecdd3');

// Crisp silvery-ivory collagen tendon & aponeurosis palette (#e2e8f0) for unmistakable origin/insertion continuity
const BASE_TENDON_COLOR = new THREE.Color('#e2e8f0');
const SELECTED_TENDON_COLOR = new THREE.Color('#ecfeff');
const REST_TENDON_EMISSIVE = new THREE.Color('#334155');
const REST_TENDON_SHEEN = new THREE.Color('#f8fafc');

const SELECT_RIM_CYAN = new THREE.Color('#22d3ee');
const SELECT_RIM_EMERALD = new THREE.Color('#10b981');
const SELECT_EMISSIVE_TEAL = new THREE.Color('#14b8a6');

// Phase 20: Exercise crimson metabolic glow, amber-orange/violet lactic fatigue, & cyan-emerald recovery
const EXERCISE_MUSCLE_COLOR = new THREE.Color('#e11d48');
const EXERCISE_EMISSIVE_CRIMSON = new THREE.Color('#f43f5e');
const EXERCISE_RIM_WARM = new THREE.Color('#fb7185');
const EXERCISE_SHEEN_WARM = new THREE.Color('#ffe4e6');

const FATIGUE_AMBER_COLOR = new THREE.Color('#ea580c');
const FATIGUE_VIOLET_COLOR = new THREE.Color('#9333ea');
const FATIGUE_EMISSIVE_AMBER = new THREE.Color('#f59e0b');
const FATIGUE_EMISSIVE_VIOLET = new THREE.Color('#a855f7');
const FATIGUE_RIM_ORANGE = new THREE.Color('#fbbf24');
const FATIGUE_TENDON_TINT = new THREE.Color('#fef3c7');

const RECOVERY_MUSCLE_TINT = new THREE.Color('#14b8a6');
const RECOVERY_EMISSIVE_CYAN = new THREE.Color('#06b6d4');
const RECOVERY_EMISSIVE_EMERALD = new THREE.Color('#10b981');
const RECOVERY_RIM_CYAN = new THREE.Color('#34d399');
const RECOVERY_TENDON_TINT = new THREE.Color('#d1fae5');

// Pre-allocated module-level scratch colors (zero per-frame GC allocations)
const _targetMuscleEmissive = new THREE.Color();
const _targetRimColor = new THREE.Color();
const _targetSheenColor = new THREE.Color();
const _targetTendonColor = new THREE.Color();
const _targetTendonEmissive = new THREE.Color();
const _fatigueColorScratch = new THREE.Color();
const _fatigueEmissiveScratch = new THREE.Color();
const _recoveryEmissiveScratch = new THREE.Color();

export type MuscleGroupKey =
  | 'pectorals'
  | 'abdominals'
  | 'back_dorsals'
  | 'deltoids_arms'
  | 'quadriceps';

const MUSCLE_GROUP_KEYS: readonly MuscleGroupKey[] = [
  'pectorals',
  'abdominals',
  'back_dorsals',
  'deltoids_arms',
  'quadriceps',
];

interface MuscleRimUniforms {
  uMuscleRimColor: { value: THREE.Color };
  uMuscleRimStrength: { value: number };
}

interface MuscleMaterialSet {
  muscleMat: THREE.MeshPhysicalMaterial;
  tendonMat: THREE.MeshPhysicalMaterial;
  rimUniforms: MuscleRimUniforms;
}

interface MuscularMacroRefs {
  elapsed: number;
  contractionPhase: number;
  visualExercise: number;
  visualFatigue: number;
  visualRecovery: number;
  visualHypoxia: number;
  pectoralBreathGroup: THREE.Group;
  abdominalBreathGroup: THREE.Group;
  backBreathGroup: THREE.Group;
  leftShoulderPivot: THREE.Group;
  rightShoulderPivot: THREE.Group;
  leftElbowPivot: THREE.Group;
  rightElbowPivot: THREE.Group;
  legsFlexGroup: THREE.Group;
  baseArmAbduction: number;
  materialsByGroup: Record<MuscleGroupKey, MuscleMaterialSet>;
}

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

/**
 * Generates paired procedural striated skeletal myofibril textures:
 * 1) High-contrast longitudinal fascicle color map (sRGB) so muscles show unmistakable
 *    bundled crimson fiber grain (#e11d48 / #be123c) + fine pale perimysium septa.
 * 2) Matching linear striated bump map so studio lighting rakes across every muscle fiber.
 */
function createStriatedMuscleTextures(size: number): {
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
    // Rich warm base modulated by material crimson (#be123c / #e11d48)
    cCtx.fillStyle = '#e7cbd2';
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    // Primary longitudinal fascicle bundles (flowing along V / vertical texture axis)
    const bundleCount = Math.max(20, Math.floor(size * 0.22));
    for (let i = 0; i < bundleCount; i += 1) {
      const x = (i / bundleCount) * size;
      const bw = size / bundleCount;
      const hash = ((i * 73 + 19) % 100) / 100;

      // Dark endomysium groove between fascicles
      const grooveGrad = cCtx.createLinearGradient(x, 0, x + bw, 0);
      grooveGrad.addColorStop(0.0, 'rgba(72, 6, 22, 0.44)');
      grooveGrad.addColorStop(0.18, 'rgba(170, 22, 58, 0.18)');
      grooveGrad.addColorStop(0.52, 'rgba(255, 226, 234, 0.28)');
      grooveGrad.addColorStop(0.84, 'rgba(145, 16, 48, 0.22)');
      grooveGrad.addColorStop(1.0, 'rgba(72, 6, 22, 0.44)');
      cCtx.fillStyle = grooveGrad;
      cCtx.fillRect(x, 0, bw + 0.5, size);

      // Matching bump ridge (dark valley at edges, bright rounded fiber ridge in middle)
      const bumpGrad = bCtx.createLinearGradient(x, 0, x + bw, 0);
      bumpGrad.addColorStop(0.0, 'rgb(42, 42, 42)');
      bumpGrad.addColorStop(0.22, 'rgb(138, 138, 138)');
      bumpGrad.addColorStop(0.5, `rgb(${Math.round(208 + hash * 36)}, ${Math.round(208 + hash * 36)}, ${Math.round(208 + hash * 36)})`);
      bumpGrad.addColorStop(0.78, 'rgb(132, 132, 132)');
      bumpGrad.addColorStop(1.0, 'rgb(42, 42, 42)');
      bCtx.fillStyle = bumpGrad;
      bCtx.fillRect(x, 0, bw + 0.5, size);
    }

    // Fine wavy secondary myofibril striations & silvery-rose perimysium sheen threads
    const fineCount = Math.max(36, Math.floor(size * 0.42));
    for (let i = 0; i < fineCount; i += 1) {
      const baseX = ((i + 0.35) / fineCount) * size;
      const sway = (i % 2 === 0 ? 1 : -1) * size * 0.008;
      const isSeptum = i % 5 === 0;

      cCtx.strokeStyle = isSeptum
        ? 'rgba(241, 245, 249, 0.26)'
        : i % 2 === 0
          ? 'rgba(92, 10, 30, 0.24)'
          : 'rgba(255, 212, 224, 0.18)';
      cCtx.lineWidth = Math.max(0.75, size / (isSeptum ? 210 : 280));
      cCtx.beginPath();
      cCtx.moveTo(baseX, 0);
      cCtx.bezierCurveTo(
        baseX + sway,
        size * 0.33,
        baseX - sway,
        size * 0.66,
        baseX,
        size,
      );
      cCtx.stroke();

      bCtx.strokeStyle = isSeptum
        ? 'rgba(28, 28, 28, 0.42)'
        : 'rgba(235, 235, 235, 0.25)';
      bCtx.lineWidth = Math.max(0.75, size / 240);
      bCtx.beginPath();
      bCtx.moveTo(baseX, 0);
      bCtx.bezierCurveTo(
        baseX + sway,
        size * 0.33,
        baseX - sway,
        size * 0.66,
        baseX,
        size,
      );
      bCtx.stroke();
    }

    // Subtle microscopic sarcomere cross-banding along the fibers (faint horizontal Z-disc grain)
    const crossCount = Math.max(24, Math.floor(size * 0.18));
    for (let j = 0; j < crossCount; j += 1) {
      const y = (j / crossCount) * size;
      cCtx.fillStyle =
        j % 2 === 0 ? 'rgba(85, 8, 28, 0.045)' : 'rgba(255, 235, 240, 0.035)';
      cCtx.fillRect(0, y, size, Math.max(1, size / (crossCount * 2)));
    }
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(2.5, 1.5);
  colorMap.anisotropy = 4;
  colorMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2.5, 1.5);
  bumpMap.anisotropy = 4;
  bumpMap.needsUpdate = true;

  return { colorMap, bumpMap };
}

/**
 * Generates a delicate longitudinal collagen grain texture for pale-ivory/silver tendons (#e2e8f0).
 */
function createTendonGrainTexture(size: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#e8eef5';
    ctx.fillRect(0, 0, size, size);

    const lines = Math.max(20, Math.floor(size * 0.25));
    for (let i = 0; i < lines; i += 1) {
      const x = (i / lines) * size;
      ctx.fillStyle =
        i % 2 === 0 ? 'rgba(148, 163, 184, 0.22)' : 'rgba(255, 255, 255, 0.34)';
      ctx.fillRect(x, 0, Math.max(1, size / (lines * 1.4)), size);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.5, 1.5);
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates independent fibrous crimson-burgundy muscle & silvery-ivory collagen tendon materials
 * per anatomical group, with Fresnel rim emissive shader and clear roughness contrast (>= 0.28).
 */
function createMuscleMaterialSet(
  fiberTextures: { colorMap: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture },
  tendonTexture: THREE.CanvasTexture,
  tintDeep = false,
): MuscleMaterialSet {
  const rimUniforms: MuscleRimUniforms = {
    uMuscleRimColor: { value: REST_MUSCLE_RIM.clone() },
    uMuscleRimStrength: { value: 0.16 },
  };

  const baseColor = tintDeep ? DEEP_MUSCLE_COLOR.clone() : BASE_MUSCLE_COLOR.clone();

  const muscleMat = new THREE.MeshPhysicalMaterial({
    color: baseColor,
    map: fiberTextures.colorMap,
    bumpMap: fiberTextures.bumpMap,
    bumpScale: 0.0042,
    emissive: REST_MUSCLE_EMISSIVE.clone(),
    emissiveIntensity: 0.13,
    roughness: 0.44,
    metalness: 0.03,
    clearcoat: 0.28,
    clearcoatRoughness: 0.38,
    sheen: 0.85,
    sheenRoughness: 0.42,
    sheenColor: REST_MUSCLE_SHEEN.clone(),
    transparent: true,
    opacity: 0.88,
    depthWrite: true,
    side: THREE.FrontSide,
  });

  muscleMat.userData = {
    lodBaseOpacity: 0.88,
    lodSolidDepthWrite: true,
  };

  muscleMat.customProgramCacheKey = () => 'biopolis-muscular-rim-v2';
  muscleMat.onBeforeCompile = (shader) => {
    shader.uniforms.uMuscleRimColor = rimUniforms.uMuscleRimColor;
    shader.uniforms.uMuscleRimStrength = rimUniforms.uMuscleRimStrength;

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uMuscleRimColor;
        uniform float uMuscleRimStrength;`,
      )
      .replace(
        '#include <opaque_fragment>',
        `float muscleNdotV = saturate(abs(dot(normalize(geometryNormal), normalize(geometryViewDir))));
        float muscleRim = pow(1.0 - muscleNdotV, 2.25);
        outgoingLight += uMuscleRimColor * (muscleRim * uMuscleRimStrength);
        #include <opaque_fragment>`,
      );
  };

  // Pale-ivory / silver collagen tendon & aponeurosis material (#e2e8f0)
  // Distinct higher roughness & subtle pearlescent sheen so tendons contrast cleanly against crimson fibers
  const tendonMat = new THREE.MeshPhysicalMaterial({
    color: BASE_TENDON_COLOR.clone(),
    map: tendonTexture,
    emissive: REST_TENDON_EMISSIVE.clone(),
    emissiveIntensity: 0.07,
    roughness: 0.72,
    metalness: 0.04,
    clearcoat: 0.14,
    clearcoatRoughness: 0.48,
    sheen: 0.65,
    sheenRoughness: 0.36,
    sheenColor: REST_TENDON_SHEEN.clone(),
    transparent: true,
    opacity: 0.9,
    depthWrite: true,
    side: THREE.FrontSide,
  });
  tendonMat.userData = {
    lodBaseOpacity: 0.9,
    lodSolidDepthWrite: true,
  };

  return { muscleMat, tendonMat, rimUniforms };
}

/**
 * Safely merges heterogeneous BufferGeometries while preserving position, normal,
 * and uv attributes so procedural myofibril striations wrap seamlessly with minimal draw calls.
 */
function mergeMuscleGeometries(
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
    if (!g.attributes.uv) {
      const count = g.attributes.position.count;
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }
    for (const key of Object.keys(g.attributes)) {
      if (key !== 'position' && key !== 'normal' && key !== 'uv') {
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
 * Creates a tightly fitted, anatomically sculpted fusiform muscle belly or tapered tendon strap
 * along a 3D CatmullRom curve with smooth closed end-caps, optional dorsal flattening,
 * longitudinal fiber-aligned UVs (u around cross-section, v along fiber length), and optional
 * custom width/depth profiles.
 */
function createFusiformBellyAlongCurve(options: {
  points: THREE.Vector3[];
  radiusX: number;
  radiusZ: number;
  tubularSegs: number;
  radialSegs: number;
  peakT?: number;
  taperPower?: number;
  minEndScale?: number;
  startScale?: number;
  endScale?: number;
  widthBias?: number;
  ribPinch?: number;
  uvRepeatU?: number;
}): THREE.BufferGeometry {
  const {
    points,
    radiusX,
    radiusZ,
    tubularSegs,
    radialSegs,
    peakT = 0.45,
    taperPower = 0.72,
    minEndScale = 0.16,
    startScale,
    endScale,
    widthBias = 0,
    ribPinch = 0,
    uvRepeatU = 1,
  } = options;

  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegs, false);

  const ringStride = radialSegs + 1;
  const vertexCount = (tubularSegs + 1) * ringStride;
  const positions = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const indices: number[] = [];

  const pt = new THREE.Vector3();
  const normalVec = new THREE.Vector3();
  const binormalVec = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i += 1) {
    const t = i / tubularSegs;
    curve.getPointAt(t, pt);

    const warpedT =
      t < peakT
        ? 0.5 * (t / Math.max(1e-4, peakT))
        : 0.5 + 0.5 * ((t - peakT) / Math.max(1e-4, 1 - peakT));
    const envelope = Math.pow(Math.max(0, Math.sin(warpedT * Math.PI)), taperPower);

    let scale: number;
    if (startScale !== undefined || endScale !== undefined) {
      const baseEnd = lerp(startScale ?? minEndScale, endScale ?? minEndScale, t);
      scale = baseEnd + (1 - baseEnd) * envelope;
    } else {
      scale = minEndScale + (1 - minEndScale) * envelope;
    }

    // Optional width taper from origin to insertion (e.g. fan-shaped fibers narrowing into tendon)
    const widthFactor = 1 + widthBias * (0.5 - t);
    const depthFactor = 1 - ribPinch * Math.pow(Math.abs(t - 0.5) * 2, 1.5);

    normalVec.copy(frames.normals[i]);
    binormalVec.copy(frames.binormals[i]);

    for (let j = 0; j <= radialSegs; j += 1) {
      const uFrac = j / radialSegs;
      const theta = uFrac * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      // Subtle anatomical ridge modulation so muscles feel sinewy rather than smooth cylinders
      const sinewMod = 1 + 0.045 * Math.cos(theta * 2);
      const rx = radiusX * scale * widthFactor * sinewMod;
      const rz = radiusZ * scale * depthFactor;

      const vx = pt.x + normalVec.x * cosT * rx + binormalVec.x * sinT * rz;
      const vy = pt.y + normalVec.y * cosT * rx + binormalVec.y * sinT * rz;
      const vz = pt.z + normalVec.z * cosT * rx + binormalVec.z * sinT * rz;

      const idx = i * ringStride + j;
      positions[idx * 3] = vx;
      positions[idx * 3 + 1] = vy;
      positions[idx * 3 + 2] = vz;
      // U wraps circumference, V runs strictly along muscle fiber pull direction
      uvs[idx * 2] = uFrac * uvRepeatU;
      uvs[idx * 2 + 1] = t;
    }
  }

  for (let i = 0; i < tubularSegs; i += 1) {
    for (let j = 0; j < radialSegs; j += 1) {
      const a = i * ringStride + j;
      const b = (i + 1) * ringStride + j;
      const c = (i + 1) * ringStride + (j + 1);
      const d = i * ringStride + (j + 1);
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Helper: Creates a cohesive muscle-tendon unit along a full origin->insertion curve:
 * - Pale-ivory origin tendon (`0 -> originTendonEnd`)
 * - Striated fusiform muscle belly (`originTendonEnd - overlap -> insertionTendonStart + overlap`)
 * - Pale-ivory insertion tendon (`insertionTendonStart -> 1`)
 * Guarantees zero floating gaps and unmistakable anatomical tendon continuity.
 */
function addAnchoredMuscleUnit(options: {
  muscleGeos: THREE.BufferGeometry[];
  tendonGeos: THREE.BufferGeometry[];
  points: THREE.Vector3[];
  radiusX: number;
  radiusZ: number;
  tubularSegs: number;
  radialSegs: number;
  originTendonFrac?: number;
  insertionTendonFrac?: number;
  peakT?: number;
  taperPower?: number;
  tendonRadiusScale?: number;
  matrix?: THREE.Matrix4;
}): void {
  const {
    muscleGeos,
    tendonGeos,
    points,
    radiusX,
    radiusZ,
    tubularSegs,
    radialSegs,
    originTendonFrac = 0.14,
    insertionTendonFrac = 0.18,
    peakT = 0.45,
    taperPower = 0.72,
    tendonRadiusScale = 0.48,
    matrix,
  } = options;

  const fullCurve = new THREE.CatmullRomCurve3(points);
  const sampleSubCurve = (t0: number, t1: number, count: number): THREE.Vector3[] => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= count; i += 1) {
      pts.push(fullCurve.getPointAt(lerp(t0, t1, i / count)));
    }
    return pts;
  };

  const overlap = 0.055;
  const bellyStart = Math.max(0, originTendonFrac - overlap);
  const bellyEnd = Math.min(1, 1 - insertionTendonFrac + overlap);

  const bellyGeo = createFusiformBellyAlongCurve({
    points: sampleSubCurve(bellyStart, bellyEnd, 6),
    radiusX,
    radiusZ,
    tubularSegs,
    radialSegs,
    peakT,
    taperPower,
    minEndScale: 0.24,
  });
  if (matrix) bellyGeo.applyMatrix4(matrix);
  muscleGeos.push(bellyGeo);

  if (originTendonFrac > 0.02) {
    const origGeo = createFusiformBellyAlongCurve({
      points: sampleSubCurve(0, Math.min(1, originTendonFrac + overlap * 0.75), 4),
      radiusX: radiusX * tendonRadiusScale,
      radiusZ: radiusZ * tendonRadiusScale * 0.82,
      tubularSegs: Math.max(6, Math.floor(tubularSegs * 0.35)),
      radialSegs: Math.max(6, radialSegs - 2),
      startScale: 0.72,
      endScale: 0.85,
      taperPower: 0.5,
    });
    if (matrix) origGeo.applyMatrix4(matrix);
    tendonGeos.push(origGeo);
  }

  if (insertionTendonFrac > 0.02) {
    const insGeo = createFusiformBellyAlongCurve({
      points: sampleSubCurve(Math.max(0, 1 - insertionTendonFrac - overlap * 0.75), 1, 4),
      radiusX: radiusX * tendonRadiusScale,
      radiusZ: radiusZ * tendonRadiusScale * 0.82,
      tubularSegs: Math.max(6, Math.floor(tubularSegs * 0.35)),
      radialSegs: Math.max(6, radialSegs - 2),
      startScale: 0.85,
      endScale: 0.68,
      taperPower: 0.5,
    });
    if (matrix) insGeo.applyMatrix4(matrix);
    tendonGeos.push(insGeo);
  }
}

/**
 * 1. PECTORALS & STERNOCLEIDOMASTOID ('pectorals'):
 * Fan-shaped multi-fascicle Pectoralis Major tapering smoothly into the humerus via pale-ivory
 * sternal/clavicular origins & humeral insertion tendon, plus crisp V-shaped Sternocleidomastoid
 * neck bands anchored from sternum/clavicle up to the mastoid process.
 */
function buildPectoralsGroup(
  preset: MuscularQualityPreset,
  spec: MuscularSexSpec,
  sex: AnatomySex,
  mats: MuscleMaterialSet,
): { pectoralsGroup: THREE.Group; pectoralBreathGroup: THREE.Group } {
  const pectoralsGroup = new THREE.Group();
  pectoralsGroup.name = 'MuscularPectorals';
  pectoralsGroup.userData.anatomyId = 'pectorals';

  const isMale = sex === 'male';
  const pivotY = (spec.pecTopY + spec.pecBotY) * 0.5;
  const pivotZ = 0.01;

  const pectoralBreathGroup = new THREE.Group();
  pectoralBreathGroup.name = 'PectoralsBreathPivot';
  pectoralBreathGroup.userData.isDynamic = true;
  pectoralBreathGroup.position.set(0, pivotY, pivotZ);
  pectoralsGroup.add(pectoralBreathGroup);

  const toLocal = (x: number, y: number, z: number) =>
    new THREE.Vector3(x, y - pivotY, z - pivotZ);

  const muscleGeos: THREE.BufferGeometry[] = [];
  const tendonGeos: THREE.BufferGeometry[] = [];

  const pecH = spec.pecTopY - spec.pecBotY;
  const centerY = (spec.pecTopY + spec.pecBotY) * 0.5;

  for (const side of [-1, 1] as const) {
    // A. Sculpted Fan-Shaped Pectoralis Major Core Plate (UVs oriented radially from sternum -> humerus!)
    const uSegs = preset.bellyWidthSegs;
    const vSegs = preset.bellyHeightSegs;
    const fanGeo = new THREE.SphereGeometry(1, uSegs, vSegs);
    const pPos = fanGeo.attributes.position;
    const pUv = fanGeo.attributes.uv;

    for (let i = 0; i < pPos.count; i += 1) {
      const ux = pPos.getX(i); // -1 medial sternum -> +1 lateral humerus convergence
      const uy = pPos.getY(i); // -1 inferior costal border -> +1 superior clavicular border
      const uz = pPos.getZ(i); // -1 deep rib side -> +1 anterior chest face

      const latFrac = clamp01((ux + 1) * 0.5);
      // Fan narrows steeply into the humeral insertion tendon laterally
      const fanNarrow = lerp(1.02, 0.34, Math.pow(latFrac, 1.45));
      // Inferior border sweeps cleanly upward toward the anterior axillary fold
      const axillaSweepY = Math.pow(latFrac, 1.15) * pecH * 0.2;
      // Athletic chest shelf on male, graceful tapered contour on female
      const shelf =
        isMale && uy < 0
          ? 1 + 0.14 * (1 - latFrac) * Math.abs(uy)
          : 1;

      const worldX = side * lerp(spec.pecInnerX, spec.pecInsertionX - 0.008, latFrac);
      const worldY =
        lerp(centerY, spec.pecInsertionY, Math.pow(latFrac, 1.65)) +
        uy * (pecH * 0.52) * fanNarrow * shelf +
        axillaSweepY * (1 - latFrac);

      // Hug curved anterior thoracic wall and sweep posteriorly into humeral bicipital groove
      const ribCurveZ =
        lerp(spec.pecFrontZ, spec.pecInsertionZ + 0.012, Math.pow(latFrac, 1.55)) -
        Math.pow(uy, 2) * (isMale ? 0.014 : 0.011);
      // Flatten deep side so plate hugs ribcage tightly without ballooning
      const thick =
        spec.pecThickness *
        lerp(0.92, 0.48, latFrac) *
        (uz > 0 ? 1.0 : 0.32);
      const worldZ = ribCurveZ + uz * thick;

      const local = toLocal(worldX, worldY, worldZ);
      pPos.setXYZ(i, local.x, local.y, local.z);

      // Align fiber striation UVs radially from sternum/clavicle into the humeral insertion!
      pUv.setXY(i, (uy + 1) * 0.5 * 1.4, latFrac * 1.15);
    }
    pPos.needsUpdate = true;
    pUv.needsUpdate = true;

    if (side < 0) {
      const idx = fanGeo.index;
      if (idx) {
        const arr = idx.array;
        for (let i = 0; i < arr.length; i += 3) {
          const tmp = arr[i + 1];
          arr[i + 1] = arr[i + 2];
          arr[i + 2] = tmp;
        }
        idx.needsUpdate = true;
      }
    }
    fanGeo.computeVertexNormals();
    muscleGeos.push(fanGeo);

    // B. Layered Superficial Pectoral Fan Fascicles (5 radiating bundles converging tightly into humerus)
    const fascicleSpecs = [
      { startX: spec.clavicleMidX * 0.82, startY: spec.pecTopY + 0.006, startZ: spec.pecFrontZ - 0.022, endYOff: 0.01, rScale: 0.92 },
      { startX: spec.pecInnerX + 0.006, startY: spec.pecTopY - 0.024, startZ: spec.pecFrontZ - 0.004, endYOff: 0.005, rScale: 1.0 },
      { startX: spec.pecInnerX + 0.004, startY: centerY + 0.006, startZ: spec.pecFrontZ + 0.006, endYOff: 0.0, rScale: 1.06 },
      { startX: spec.pecInnerX + 0.008, startY: spec.pecBotY + pecH * 0.28, startZ: spec.pecFrontZ + 0.002, endYOff: -0.005, rScale: 0.98 },
      { startX: spec.pecInnerX + 0.028, startY: spec.pecBotY + 0.006, startZ: spec.pecFrontZ - 0.008, endYOff: -0.008, rScale: 0.86 },
    ];

    for (let f = 0; f < fascicleSpecs.length; f += 1) {
      const fs = fascicleSpecs[f];
      const midX = lerp(fs.startX, spec.pecInsertionX, 0.56);
      const midY = lerp(fs.startY, spec.pecInsertionY + fs.endYOff, 0.44);
      const midZ = lerp(fs.startZ, spec.pecInsertionZ + 0.008, 0.42) + (isMale ? 0.01 : 0.006);

      addAnchoredMuscleUnit({
        muscleGeos,
        tendonGeos,
        points: [
          toLocal(side * fs.startX, fs.startY, fs.startZ),
          toLocal(side * midX, midY, midZ),
          toLocal(
            side * (spec.pecInsertionX - 0.014),
            spec.pecInsertionY + fs.endYOff * 0.7,
            spec.pecInsertionZ + 0.009,
          ),
          toLocal(
            side * (spec.pecInsertionX + 0.012),
            spec.pecInsertionY + fs.endYOff * 0.4,
            spec.pecInsertionZ - 0.003,
          ),
        ],
        radiusX: (isMale ? 0.014 : 0.0102) * fs.rScale,
        radiusZ: (isMale ? 0.0088 : 0.0065) * fs.rScale,
        tubularSegs: Math.max(10, Math.floor(preset.tubeSegs * 0.72)),
        radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
        originTendonFrac: 0.1,
        insertionTendonFrac: 0.2,
        peakT: 0.42,
        tendonRadiusScale: 0.55,
      });
    }

    // C. Clavicular origin aponeurosis strip along medial-to-mid clavicle
    const clavTendon = createFusiformBellyAlongCurve({
      points: [
        toLocal(side * 0.012, spec.clavicleY - 0.006, spec.clavicleZ + 0.014),
        toLocal(side * spec.clavicleMidX, spec.clavicleY - 0.003, spec.clavicleZ + 0.002),
        toLocal(side * (spec.pecOuterX * 0.82), spec.clavicleY - 0.008, spec.clavicleZ - 0.022),
      ],
      radiusX: isMale ? 0.0065 : 0.005,
      radiusZ: isMale ? 0.0045 : 0.0036,
      tubularSegs: 10,
      radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
      minEndScale: 0.55,
    });
    tendonGeos.push(clavTendon);

    // D. Sternocleidomastoid (SCM) Neck Bands (Sternal + Clavicular heads -> Mastoid Process)
    // Sternal head (prominent anterior V-band defining the neck contour)
    addAnchoredMuscleUnit({
      muscleGeos,
      tendonGeos,
      points: [
        toLocal(side * 0.008, spec.neckBaseY - 0.004, spec.clavicleZ + 0.022),
        toLocal(side * (spec.neckMastoidX * 0.52), lerp(spec.neckBaseY, spec.neckTopY, 0.42), spec.clavicleZ * 0.42),
        toLocal(side * (spec.neckMastoidX * 0.88), lerp(spec.neckBaseY, spec.neckTopY, 0.76), -0.005),
        toLocal(side * spec.neckMastoidX, spec.neckTopY, spec.neckMastoidZ),
      ],
      radiusX: isMale ? 0.0105 : 0.0082,
      radiusZ: isMale ? 0.0072 : 0.0058,
      tubularSegs: Math.max(10, Math.floor(preset.tubeSegs * 0.72)),
      radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
      originTendonFrac: 0.16,
      insertionTendonFrac: 0.15,
      peakT: 0.48,
      tendonRadiusScale: 0.56,
    });

    // Clavicular head (slightly deeper, flatter posterior-lateral slip)
    addAnchoredMuscleUnit({
      muscleGeos,
      tendonGeos,
      points: [
        toLocal(side * (spec.clavicleMidX * 0.62), spec.neckBaseY, spec.clavicleZ + 0.006),
        toLocal(side * (spec.neckMastoidX * 0.78), lerp(spec.neckBaseY, spec.neckTopY, 0.52), -0.002),
        toLocal(side * spec.neckMastoidX, spec.neckTopY - 0.004, spec.neckMastoidZ - 0.004),
      ],
      radiusX: isMale ? 0.0092 : 0.0072,
      radiusZ: isMale ? 0.0058 : 0.0046,
      tubularSegs: Math.max(8, Math.floor(preset.tubeSegs * 0.6)),
      radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
      originTendonFrac: 0.15,
      insertionTendonFrac: 0.14,
      peakT: 0.46,
      tendonRadiusScale: 0.54,
    });
  }

  // Pale-ivory Sternal Aponeurosis midline sheet anchoring left & right pectorals over sternum
  const sternalFascia = new THREE.CapsuleGeometry(
    isMale ? 0.011 : 0.0088,
    pecH * 0.84,
    preset.capsuleCapSegs,
    preset.capsuleRadialSegs,
  );
  sternalFascia.scale(1.15, 1.0, 0.34);
  const sfPos = toLocal(0, centerY + 0.002, spec.pecFrontZ - 0.002);
  sternalFascia.translate(sfPos.x, sfPos.y, sfPos.z);
  tendonGeos.push(sternalFascia);

  const mergedMuscleGeo = mergeMuscleGeometries(muscleGeos);
  if (mergedMuscleGeo) {
    const pecMesh = new THREE.Mesh(mergedMuscleGeo, mats.muscleMat);
    pecMesh.name = 'PectoralsAndSCMBellies';
    pecMesh.userData.isStatic = true;
    pecMesh.renderOrder = 1;
    pectoralBreathGroup.add(pecMesh);
  }

  const mergedTendonGeo = mergeMuscleGeometries(tendonGeos);
  if (mergedTendonGeo) {
    const pecTendonMesh = new THREE.Mesh(mergedTendonGeo, mats.tendonMat);
    pecTendonMesh.name = 'PectoralsAndSCMTendons';
    pecTendonMesh.userData.isStatic = true;
    pecTendonMesh.renderOrder = 1;
    pectoralBreathGroup.add(pecTendonMesh);
  }

  return { pectoralsGroup, pectoralBreathGroup };
}

/**
 * 2. ABDOMINALS ('abdominals'):
 * Continuous sculpted Rectus Abdominis muscle sheets (with carved horizontal tendinous intersections
 * instead of floating oval balls), pale-ivory Linea Alba / Linea Semilunaris / Tendinous Intersections,
 * angled External Obliques wrapping the waist to the iliac crest, and Serratus Anterior slips.
 */
function buildAbdominalsGroup(
  preset: MuscularQualityPreset,
  spec: MuscularSexSpec,
  sex: AnatomySex,
  mats: MuscleMaterialSet,
): { abdominalsGroup: THREE.Group; abdominalBreathGroup: THREE.Group } {
  const abdominalsGroup = new THREE.Group();
  abdominalsGroup.name = 'MuscularAbdominals';
  abdominalsGroup.userData.anatomyId = 'abdominals';

  const isMale = sex === 'male';
  const pivotY = (spec.abTopY + spec.abBotY) * 0.5;
  const pivotZ = 0.0;

  const abdominalBreathGroup = new THREE.Group();
  abdominalBreathGroup.name = 'AbdominalsBreathPivot';
  abdominalBreathGroup.userData.isDynamic = true;
  abdominalBreathGroup.position.set(0, pivotY, pivotZ);
  abdominalsGroup.add(abdominalBreathGroup);

  const toLocal = (x: number, y: number, z: number) =>
    new THREE.Vector3(x, y - pivotY, z - pivotZ);

  const muscleGeos: THREE.BufferGeometry[] = [];
  const tendonGeos: THREE.BufferGeometry[] = [];

  const abSpan = spec.abTopY - spec.abBotY;
  const intersectionFracs = [0.76, 0.55, 0.34];

  for (const side of [-1, 1] as const) {
    // A. Continuous Sculpted Rectus Abdominis Strap (carved tendinous intersections, zero floating ovals!)
    const rectusGeo = new THREE.SphereGeometry(
      1,
      Math.max(12, preset.bellyWidthSegs - 2),
      Math.max(16, preset.bellyHeightSegs + 6),
    );
    const rPos = rectusGeo.attributes.position;
    const rUv = rectusGeo.attributes.uv;

    for (let i = 0; i < rPos.count; i += 1) {
      const ux = rPos.getX(i); // -1..+1 width
      const uy = rPos.getY(i); // -1 pubic insertion -> +1 costal origin
      const uz = rPos.getZ(i); // -1 deep -> +1 anterior

      const vFrac = clamp01((uy + 1) * 0.5);
      const worldY = spec.abBotY + vFrac * abSpan;

      // Natural anatomical taper: broader superiorly at ribs, narrowing cleanly into pubic tendon
      const widthTaper = lerp(0.56, 1.04, Math.pow(vFrac, 0.65));
      const stripHalfW = spec.abHalfWidth * 0.45 * widthTaper;
      const stripCenterX = side * (stripHalfW + 0.0055);

      // Carve crisp horizontal tendinous intersection grooves directly into the continuous sheet
      let grooveDepth = 0;
      for (let k = 0; k < intersectionFracs.length; k += 1) {
        grooveDepth += gaussian(vFrac, intersectionFracs[k], 0.028) * 0.48;
      }

      // Gentle anatomical convexity of anterior abdominal wall
      const wallArchZ =
        spec.abFrontZ +
        Math.sin(vFrac * Math.PI) * 0.006 -
        (1 - vFrac) * 0.011 -
        ux * ux * 0.004;

      const thick =
        spec.abThickness *
        (1 - grooveDepth) *
        lerp(0.75, 1.04, Math.sin(vFrac * Math.PI * 0.85 + 0.15)) *
        (uz > 0 ? 1.0 : 0.32);

      const worldX = stripCenterX + ux * stripHalfW;
      const worldZ = wallArchZ + uz * thick;

      const lp = toLocal(worldX, worldY, worldZ);
      rPos.setXYZ(i, lp.x, lp.y, lp.z);
      rUv.setXY(i, (ux + 1) * 0.5, vFrac * 1.6);
    }
    rPos.needsUpdate = true;
    rUv.needsUpdate = true;
    rectusGeo.computeVertexNormals();
    muscleGeos.push(rectusGeo);

    // Pale-ivory pubic insertion tendon + costal origin aponeurosis for Rectus Abdominis
    const pubicTendon = createFusiformBellyAlongCurve({
      points: [
        toLocal(side * (spec.abHalfWidth * 0.36), spec.abBotY + 0.028, spec.abFrontZ - 0.01),
        toLocal(side * (spec.abHalfWidth * 0.24), spec.abBotY - 0.016, spec.abFrontZ - 0.014),
      ],
      radiusX: isMale ? 0.013 : 0.01,
      radiusZ: isMale ? 0.0055 : 0.0044,
      tubularSegs: 6,
      radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
      startScale: 0.9,
      endScale: 0.65,
    });
    tendonGeos.push(pubicTendon);

    // Linea Semilunaris (curved pale-ivory lateral border tendon separating Rectus from Obliques)
    const semilunaris = createFusiformBellyAlongCurve({
      points: [
        toLocal(side * (spec.abHalfWidth * 0.98), spec.abTopY - 0.008, spec.abFrontZ - 0.006),
        toLocal(side * (spec.abHalfWidth * 1.02), spec.waistY + 0.02, spec.abFrontZ - 0.004),
        toLocal(side * (spec.abHalfWidth * 0.86), spec.obliqueIliacY, spec.abFrontZ - 0.008),
        toLocal(side * (spec.abHalfWidth * 0.52), spec.abBotY + 0.004, spec.abFrontZ - 0.012),
      ],
      radiusX: isMale ? 0.0048 : 0.0038,
      radiusZ: isMale ? 0.0035 : 0.0028,
      tubularSegs: Math.max(10, Math.floor(preset.tubeSegs * 0.65)),
      radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
      minEndScale: 0.55,
    });
    tendonGeos.push(semilunaris);

    // B. Angled External Obliques (4 layered oblique fascicles angling down-and-forward from ribs to iliac crest/aponeurosis)
    const obliqueSlips = [
      { ribY: 0.96, zTop: 0.44, zMid: 0.56, zBot: 0.64, xBotFrac: 0.86, rScale: 0.92 },
      { ribY: 0.86, zTop: 0.2, zMid: 0.34, zBot: 0.42, xBotFrac: 0.96, rScale: 1.05 },
      { ribY: 0.74, zTop: -0.04, zMid: 0.08, zBot: 0.16, xBotFrac: 1.02, rScale: 1.02 },
      { ribY: 0.62, zTop: -0.26, zMid: -0.18, zBot: -0.1, xBotFrac: 0.98, rScale: 0.88 },
    ];

    for (let k = 0; k < obliqueSlips.length; k += 1) {
      const slip = obliqueSlips[k];
      const topY = spec.abBotY + slip.ribY * abSpan;
      const midY = lerp(topY, spec.obliqueIliacY, 0.52);
      const botY = lerp(spec.obliqueIliacY, spec.abBotY + 0.015, k === 0 ? 0.65 : 0.25);

      const xInsetTop = Math.abs(slip.zTop) * 0.022;
      const xInsetMid = Math.abs(slip.zMid) * 0.02;
      const xInsetBot = Math.abs(slip.zBot) * 0.02;

      addAnchoredMuscleUnit({
        muscleGeos,
        tendonGeos,
        points: [
          toLocal(side * (spec.obliqueTopHalfW - xInsetTop), topY, spec.abFrontZ * slip.zTop),
          toLocal(side * (spec.waistHalfW - xInsetMid), midY, spec.abFrontZ * slip.zMid),
          toLocal(
            side * (spec.obliqueIliacHalfW * slip.xBotFrac - xInsetBot),
            botY,
            spec.abFrontZ * slip.zBot,
          ),
          toLocal(
            side * (spec.abHalfWidth * (0.85 + k * 0.14)),
            botY - 0.025,
            spec.abFrontZ * (slip.zBot * 0.85 + 0.06),
          ),
        ],
        radiusX: (isMale ? 0.0155 : 0.0115) * slip.rScale,
        radiusZ: (isMale ? 0.0098 : 0.0074) * slip.rScale,
        tubularSegs: Math.max(10, Math.floor(preset.tubeSegs * 0.72)),
        radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
        originTendonFrac: 0.12,
        insertionTendonFrac: 0.22,
        peakT: 0.42,
        tendonRadiusScale: 0.54,
      });
    }

    // Pale-ivory Inguinal Ligament & Iliac Crest Aponeurosis anchoring lower obliques to pelvis
    const iliacAponeurosis = createFusiformBellyAlongCurve({
      points: [
        toLocal(side * (spec.obliqueIliacHalfW * 0.96), spec.obliqueIliacY + 0.008, -0.02),
        toLocal(side * spec.obliqueIliacHalfW, spec.obliqueIliacY - 0.004, spec.abFrontZ * 0.48),
        toLocal(side * (spec.abHalfWidth * 0.45), spec.abBotY - 0.004, spec.abFrontZ - 0.008),
      ],
      radiusX: isMale ? 0.0075 : 0.006,
      radiusZ: isMale ? 0.0048 : 0.0038,
      tubularSegs: 12,
      radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
      minEndScale: 0.55,
    });
    tendonGeos.push(iliacAponeurosis);

    // C. Serratus Anterior digitations interlocking cleanly below pectorals over lateral ribs
    for (let s = 0; s < 4; s += 1) {
      const f = s / 3;
      const sy = lerp(spec.abTopY + 0.044, spec.abTopY - 0.036, f);
      const serratusGeo = createFusiformBellyAlongCurve({
        points: [
          toLocal(side * (spec.obliqueTopHalfW * 0.92), sy + 0.008, -0.022),
          toLocal(side * (spec.obliqueTopHalfW * 1.02), sy + 0.001, 0.018),
          toLocal(side * (spec.obliqueTopHalfW * 0.84), sy - 0.01, 0.052),
        ],
        radiusX: isMale ? 0.0082 : 0.0062,
        radiusZ: isMale ? 0.0052 : 0.004,
        tubularSegs: 8,
        radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
        peakT: 0.48,
      });
      muscleGeos.push(serratusGeo);
    }
  }

  // D. Crisp Pale-Ivory Linea Alba & Horizontal Tendinous Intersections
  const lineaAlba = new THREE.CapsuleGeometry(
    isMale ? 0.0058 : 0.0046,
    abSpan * 0.92,
    preset.capsuleCapSegs,
    Math.max(6, preset.capsuleRadialSegs - 2),
  );
  lineaAlba.scale(1.0, 1.0, 0.36);
  const laPos = toLocal(0, pivotY, spec.abFrontZ + 0.001);
  lineaAlba.translate(laPos.x, laPos.y, laPos.z);
  tendonGeos.push(lineaAlba);

  for (let i = 0; i < intersectionFracs.length; i += 1) {
    const frac = intersectionFracs[i];
    const iy = spec.abBotY + frac * abSpan;
    const widthTaper = lerp(0.62, 1.0, frac);
    const bandZ = spec.abFrontZ + Math.sin(frac * Math.PI) * 0.006 - (1 - frac) * 0.011;
    const bandGeo = createFusiformBellyAlongCurve({
      points: [
        toLocal(-spec.abHalfWidth * 0.96 * widthTaper, iy, bandZ - 0.002),
        toLocal(0, iy, bandZ + 0.0065),
        toLocal(spec.abHalfWidth * 0.96 * widthTaper, iy, bandZ - 0.002),
      ],
      radiusX: isMale ? 0.0046 : 0.0036,
      radiusZ: isMale ? 0.0038 : 0.003,
      tubularSegs: 12,
      radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
      minEndScale: 0.55,
    });
    tendonGeos.push(bandGeo);
  }

  const mergedMuscleGeo = mergeMuscleGeometries(muscleGeos);
  if (mergedMuscleGeo) {
    const abMesh = new THREE.Mesh(mergedMuscleGeo, mats.muscleMat);
    abMesh.name = 'AbdominalsBellies';
    abMesh.userData.isStatic = true;
    abMesh.renderOrder = 1;
    abdominalBreathGroup.add(abMesh);
  }

  const mergedTendonGeo = mergeMuscleGeometries(tendonGeos);
  if (mergedTendonGeo) {
    const abTendonMesh = new THREE.Mesh(mergedTendonGeo, mats.tendonMat);
    abTendonMesh.name = 'AbdominalsAponeurosis';
    abTendonMesh.userData.isStatic = true;
    abTendonMesh.renderOrder = 1;
    abdominalBreathGroup.add(abTendonMesh);
  }

  return { abdominalsGroup, abdominalBreathGroup };
}

/**
 * 3. BACK & DORSALS ('back_dorsals'):
 * Layered Trapezius hood, broad Latissimus Dorsi dorsal wings anchored cleanly into the
 * pale-ivory Thoracolumbar Aponeurosis & supraspinous ligament, dorsal scapular Infraspinatus
 * & Teres Major bands, and paraspinal Erector Spinae columns.
 */
function buildBackDorsalsGroup(
  preset: MuscularQualityPreset,
  spec: MuscularSexSpec,
  sex: AnatomySex,
  mats: MuscleMaterialSet,
): { backGroup: THREE.Group; backBreathGroup: THREE.Group } {
  const backGroup = new THREE.Group();
  backGroup.name = 'MuscularBackDorsals';
  backGroup.userData.anatomyId = 'back_dorsals';

  const isMale = sex === 'male';
  const pivotY = (spec.latTopY + spec.latBotY) * 0.55;
  const pivotZ = -0.02;

  const backBreathGroup = new THREE.Group();
  backBreathGroup.name = 'BackDorsalsBreathPivot';
  backBreathGroup.userData.isDynamic = true;
  backBreathGroup.position.set(0, pivotY, pivotZ);
  backGroup.add(backBreathGroup);

  const toLocal = (x: number, y: number, z: number) =>
    new THREE.Vector3(x, y - pivotY, z - pivotZ);

  const muscleGeos: THREE.BufferGeometry[] = [];
  const tendonGeos: THREE.BufferGeometry[] = [];

  for (const side of [-1, 1] as const) {
    // A. Upper Trapezius Slope (occiput/nuchal ligament -> lateral clavicle/acromion)
    addAnchoredMuscleUnit({
      muscleGeos,
      tendonGeos,
      points: [
        toLocal(side * 0.012, spec.neckTrapY + 0.042, spec.neckTrapZ - 0.002),
        toLocal(side * (spec.neckTrapX * 0.9), spec.neckTrapY + 0.006, spec.neckTrapZ - 0.006),
        toLocal(
          side * lerp(spec.neckTrapX, spec.trapOuterX, 0.5),
          lerp(spec.neckTrapY, spec.trapOuterY, 0.5) + (isMale ? 0.012 : 0.004),
          lerp(spec.neckTrapZ, spec.trapOuterZ, 0.48) - 0.008,
        ),
        toLocal(side * (spec.trapOuterX + 0.014), spec.trapOuterY - 0.004, spec.trapOuterZ + 0.006),
      ],
      radiusX: spec.trapThickness * (isMale ? 1.12 : 0.88),
      radiusZ: spec.trapThickness * (isMale ? 0.78 : 0.64),
      tubularSegs: preset.tubeSegs,
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.14,
      insertionTendonFrac: 0.16,
      peakT: 0.48,
      tendonRadiusScale: 0.52,
    });

    // B. Middle & Lower Trapezius Fan converging onto Scapular Spine
    addAnchoredMuscleUnit({
      muscleGeos,
      tendonGeos,
      points: [
        toLocal(side * 0.014, spec.trapOuterY + 0.018, spec.trapBackZ - 0.002),
        toLocal(side * (spec.trapOuterX * 0.52), spec.trapOuterY - 0.036, spec.trapBackZ - 0.011),
        toLocal(side * (spec.trapOuterX * 0.9), spec.trapOuterY - 0.018, spec.trapOuterZ - 0.012),
      ],
      radiusX: spec.trapThickness * 1.05,
      radiusZ: spec.trapThickness * 0.56,
      tubularSegs: Math.max(10, Math.floor(preset.tubeSegs * 0.75)),
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.14,
      insertionTendonFrac: 0.16,
      peakT: 0.48,
    });

    addAnchoredMuscleUnit({
      muscleGeos,
      tendonGeos,
      points: [
        toLocal(side * 0.012, spec.trapLowerY, spec.trapBackZ + 0.008),
        toLocal(
          side * (spec.trapOuterX * 0.42),
          lerp(spec.trapLowerY, spec.trapOuterY, 0.52),
          spec.trapBackZ - 0.01,
        ),
        toLocal(
          side * (spec.trapOuterX * 0.76),
          spec.trapOuterY - 0.036,
          lerp(spec.trapBackZ, spec.trapOuterZ, 0.58),
        ),
      ],
      radiusX: spec.trapThickness * 1.08,
      radiusZ: spec.trapThickness * 0.52,
      tubularSegs: Math.max(10, Math.floor(preset.tubeSegs * 0.75)),
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.16,
      insertionTendonFrac: 0.14,
      peakT: 0.54,
    });

    // C. Dorsal Scapular Infraspinatus & Teres Major straps (contoured to scapula -> posterior humerus)
    addAnchoredMuscleUnit({
      muscleGeos,
      tendonGeos,
      points: [
        toLocal(side * (spec.trapOuterX * 0.42), spec.latTopY + 0.042, spec.trapBackZ - 0.002),
        toLocal(side * (spec.trapOuterX * 0.72), spec.latTopY + 0.032, spec.trapBackZ + 0.01),
        toLocal(side * (spec.shoulderX - 0.012), spec.shoulderY - 0.022, spec.shoulderZ - 0.022),
      ],
      radiusX: isMale ? 0.019 : 0.0145,
      radiusZ: isMale ? 0.0105 : 0.0082,
      tubularSegs: Math.max(10, Math.floor(preset.tubeSegs * 0.65)),
      radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
      originTendonFrac: 0.12,
      insertionTendonFrac: 0.18,
      peakT: 0.44,
    });

    addAnchoredMuscleUnit({
      muscleGeos,
      tendonGeos,
      points: [
        toLocal(side * (spec.trapOuterX * 0.56), spec.latTopY - 0.012, spec.trapBackZ + 0.008),
        toLocal(side * (spec.latOuterX * 0.92), spec.latTopY + 0.006, -0.044),
        toLocal(side * (spec.shoulderX - 0.018), spec.shoulderY - 0.048, spec.shoulderZ - 0.008),
      ],
      radiusX: isMale ? 0.017 : 0.013,
      radiusZ: isMale ? 0.01 : 0.0078,
      tubularSegs: Math.max(10, Math.floor(preset.tubeSegs * 0.65)),
      radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
      originTendonFrac: 0.12,
      insertionTendonFrac: 0.18,
      peakT: 0.48,
    });

    // D. Broad Latissimus Dorsi Wings (3 overlapping V-taper fan bundles from thoracolumbar fascia -> humerus)
    const latSlips = [
      { y0: lerp(spec.latBotY, spec.latTopY, 0.36), xMid: spec.latOuterX * 0.76, yMid: lerp(spec.latBotY, spec.latTopY, 0.68), yIns: spec.shoulderY - 0.056, rMult: 1.24 },
      { y0: lerp(spec.latBotY, spec.latTopY, 0.12), xMid: spec.latOuterX * 0.92, yMid: lerp(spec.latBotY, spec.latTopY, 0.54), yIns: spec.shoulderY - 0.068, rMult: 1.18 },
      { y0: spec.latBotY - 0.02, xMid: spec.latWaistX * 1.04, yMid: lerp(spec.latBotY, spec.latTopY, 0.38), yIns: spec.shoulderY - 0.078, rMult: 1.0 },
    ];

    for (let l = 0; l < latSlips.length; l += 1) {
      const ls = latSlips[l];
      addAnchoredMuscleUnit({
        muscleGeos,
        tendonGeos,
        points: [
          toLocal(side * 0.024, ls.y0, spec.latBackZ + 0.014),
          toLocal(side * ls.xMid, ls.yMid, spec.latBackZ + 0.002),
          toLocal(side * spec.latOuterX, spec.latTopY - 0.014 - l * 0.012, -0.028),
          toLocal(side * (spec.shoulderX - 0.018), ls.yIns, -0.004),
        ],
        radiusX: spec.latThickness * (isMale ? 1.18 : 0.96) * ls.rMult,
        radiusZ: spec.latThickness * (isMale ? 0.58 : 0.48) * ls.rMult,
        tubularSegs: preset.tubeSegs,
        radialSegs: preset.tubeRadialSegs,
        originTendonFrac: 0.2,
        insertionTendonFrac: 0.16,
        peakT: 0.56,
        tendonRadiusScale: 0.56,
      });
    }

    // E. Erector Spinae paraspinal columns flanking the lumbar/lower-thoracic spine
    addAnchoredMuscleUnit({
      muscleGeos,
      tendonGeos,
      points: [
        toLocal(side * 0.024, spec.latBotY - 0.056, spec.latBackZ + 0.028),
        toLocal(side * 0.028, lerp(spec.latBotY, spec.trapLowerY, 0.5), spec.latBackZ + 0.018),
        toLocal(side * 0.024, spec.trapLowerY + 0.068, spec.trapBackZ + 0.004),
      ],
      radiusX: isMale ? 0.018 : 0.014,
      radiusZ: isMale ? 0.012 : 0.0095,
      tubularSegs: Math.max(10, Math.floor(preset.tubeSegs * 0.7)),
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.18,
      insertionTendonFrac: 0.16,
      peakT: 0.44,
    });
  }

  // F. Pale-Ivory Nuchal / Supraspinous Midline Aponeurosis & Thoracolumbar Fascia Diamond
  const spineAponeurosis = createFusiformBellyAlongCurve({
    points: [
      toLocal(0, spec.neckTrapY + 0.045, spec.neckTrapZ - 0.002),
      toLocal(0, spec.trapOuterY + 0.012, spec.trapBackZ - 0.004),
      toLocal(0, spec.trapLowerY, spec.trapBackZ + 0.006),
      toLocal(0, spec.latBotY + 0.032, spec.latBackZ + 0.014),
      toLocal(0, spec.latBotY - 0.062, spec.latBackZ + 0.024),
    ],
    radiusX: isMale ? 0.013 : 0.0105,
    radiusZ: 0.0048,
    tubularSegs: preset.tubeSegs,
    radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
    minEndScale: 0.65,
  });
  tendonGeos.push(spineAponeurosis);

  // Broad lower-back Thoracolumbar Fascia diamond sheet
  const fasciaGeo = new THREE.SphereGeometry(
    1,
    Math.max(10, preset.bellyWidthSegs - 4),
    Math.max(8, preset.bellyHeightSegs - 4),
  );
  const fPos = fasciaGeo.attributes.position;
  for (let i = 0; i < fPos.count; i += 1) {
    const ux = fPos.getX(i);
    const uy = fPos.getY(i);
    const uz = fPos.getZ(i);
    const diamond = 1 - Math.abs(uy) * 0.56;
    const x = ux * (isMale ? 0.056 : 0.046) * diamond;
    const y = uy * (isMale ? 0.092 : 0.08);
    const z = uz * 0.0055 + ux * ux * 0.007;
    fPos.setXYZ(i, x, y, z);
  }
  fPos.needsUpdate = true;
  fasciaGeo.computeVertexNormals();
  const lfPos = toLocal(0, spec.latBotY + 0.012, spec.latBackZ + 0.015);
  fasciaGeo.translate(lfPos.x, lfPos.y, lfPos.z);
  tendonGeos.push(fasciaGeo);

  const mergedMuscleGeo = mergeMuscleGeometries(muscleGeos);
  if (mergedMuscleGeo) {
    const backMesh = new THREE.Mesh(mergedMuscleGeo, mats.muscleMat);
    backMesh.name = 'BackDorsalsBellies';
    backMesh.userData.isStatic = true;
    backMesh.renderOrder = 1;
    backBreathGroup.add(backMesh);
  }

  const mergedTendonGeo = mergeMuscleGeometries(tendonGeos);
  if (mergedTendonGeo) {
    const backTendonMesh = new THREE.Mesh(mergedTendonGeo, mats.tendonMat);
    backTendonMesh.name = 'BackDorsalsFascia';
    backTendonMesh.userData.isStatic = true;
    backTendonMesh.renderOrder = 1;
    backBreathGroup.add(backTendonMesh);
  }

  return { backGroup, backBreathGroup };
}

/**
 * 4. DELTOIDS & ARMS ('deltoids_arms'):
 * Seamless multi-head Deltoid shoulder cap wrapping over the acromion into a tapered deltoid
 * tuberosity tendon, twin-headed Biceps Brachii + Brachialis, horseshoe Triceps Brachii with
 * broad olecranon tendon, and sculpted Brachioradialis / Flexor / Extensor forearm bellies
 * tapering into pale-ivory wrist tendons.
 */
function buildDeltoidsArmsGroup(
  preset: MuscularQualityPreset,
  spec: MuscularSexSpec,
  sex: AnatomySex,
  mats: MuscleMaterialSet,
): {
  armsGroup: THREE.Group;
  leftShoulderPivot: THREE.Group;
  rightShoulderPivot: THREE.Group;
  leftElbowPivot: THREE.Group;
  rightElbowPivot: THREE.Group;
} {
  const armsGroup = new THREE.Group();
  armsGroup.name = 'MuscularDeltoidsArms';
  armsGroup.userData.anatomyId = 'deltoids_arms';

  const isMale = sex === 'male';
  const shoulderPivots: Record<'left' | 'right', THREE.Group> = {
    left: new THREE.Group(),
    right: new THREE.Group(),
  };
  const elbowPivots: Record<'left' | 'right', THREE.Group> = {
    left: new THREE.Group(),
    right: new THREE.Group(),
  };

  for (const side of [-1, 1] as const) {
    const sideKey = side > 0 ? 'left' : 'right';
    const shoulderPivot = shoulderPivots[sideKey];
    shoulderPivot.name = `${sideKey === 'left' ? 'Left' : 'Right'}ArmMusclePivot`;
    shoulderPivot.userData.isDynamic = true;
    shoulderPivot.position.set(side * spec.shoulderX, spec.shoulderY, spec.shoulderZ);
    shoulderPivot.rotation.z = side * spec.armAbduction;
    shoulderPivot.rotation.x = 0.035;
    armsGroup.add(shoulderPivot);

    const upperArmGeos: THREE.BufferGeometry[] = [];
    const upperTendonGeos: THREE.BufferGeometry[] = [];

    // ---- A. SEAMLESS MULTI-HEAD DELTOID CAP WRAPPING OVER THE ACROMION ----
    // Acromioclavicular origin aponeurosis arch crowning the shoulder joint
    const acromionArch = createFusiformBellyAlongCurve({
      points: [
        new THREE.Vector3(-side * spec.deltoidR * 0.42, spec.deltoidR * 0.48, spec.deltoidR * 0.42),
        new THREE.Vector3(side * spec.deltoidR * 0.08, spec.deltoidR * 0.64, 0),
        new THREE.Vector3(-side * spec.deltoidR * 0.42, spec.deltoidR * 0.44, -spec.deltoidR * 0.46),
      ],
      radiusX: spec.deltoidR * 0.26,
      radiusZ: spec.deltoidR * 0.16,
      tubularSegs: 10,
      radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
      minEndScale: 0.62,
    });
    upperTendonGeos.push(acromionArch);

    // 5 tightly interlocked deltoid fascicles wrapping Anterior -> Lateral -> Posterior into the deltoid tuberosity
    const deltoidFascicles = [
      { zTop: 0.56, zMid: 0.66, xTop: -0.26, xMid: 0.14, rX: 0.44, rZ: 0.34 }, // Anterior head
      { zTop: 0.3, zMid: 0.42, xTop: -0.08, xMid: 0.42, rX: 0.48, rZ: 0.38 },  // Anterolateral slip
      { zTop: 0.0, zMid: 0.0, xTop: 0.04, xMid: 0.58, rX: 0.54, rZ: 0.44 },    // Main acromial lateral head
      { zTop: -0.32, zMid: -0.44, xTop: -0.1, xMid: 0.42, rX: 0.48, rZ: 0.38 },// Posterolateral slip
      { zTop: -0.58, zMid: -0.66, xTop: -0.3, xMid: 0.14, rX: 0.44, rZ: 0.34 },// Posterior head
    ];

    const deltoidInsertion = new THREE.Vector3(
      side * spec.deltoidR * 0.28,
      -spec.upperArmLength * 0.44,
      0,
    );

    for (let d = 0; d < deltoidFascicles.length; d += 1) {
      const df = deltoidFascicles[d];
      addAnchoredMuscleUnit({
        muscleGeos: upperArmGeos,
        tendonGeos: upperTendonGeos,
        points: [
          new THREE.Vector3(side * spec.deltoidR * df.xTop, spec.deltoidR * 0.54, spec.deltoidR * df.zTop),
          new THREE.Vector3(side * spec.deltoidR * df.xMid, -spec.deltoidR * 0.16, spec.deltoidR * df.zMid),
          new THREE.Vector3(
            side * spec.deltoidR * (df.xMid * 0.58 + 0.14),
            -spec.upperArmLength * 0.32,
            spec.deltoidR * df.zMid * 0.32,
          ),
          deltoidInsertion.clone(),
        ],
        radiusX: spec.deltoidR * df.rX,
        radiusZ: spec.deltoidR * df.rZ,
        tubularSegs: Math.max(10, Math.floor(preset.tubeSegs * 0.72)),
        radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
        originTendonFrac: 0.12,
        insertionTendonFrac: 0.2,
        peakT: 0.38,
        tendonRadiusScale: 0.48,
      });
    }

    // ---- B. BICEPS BRACHII (Long Lateral + Short Medial Heads) & BRACHIALIS ----
    // Biceps Long Head (anterolateral belly)
    addAnchoredMuscleUnit({
      muscleGeos: upperArmGeos,
      tendonGeos: upperTendonGeos,
      points: [
        new THREE.Vector3(side * spec.bicepR * 0.32, -spec.upperArmLength * 0.06, spec.bicepR * 0.52),
        new THREE.Vector3(side * spec.bicepR * 0.26, -spec.upperArmLength * 0.48, spec.bicepR * 0.94),
        new THREE.Vector3(side * spec.bicepR * 0.08, -spec.upperArmLength * 0.82, spec.bicepR * 0.58),
        new THREE.Vector3(0, -spec.upperArmLength * 1.02, spec.bicepR * 0.24),
      ],
      radiusX: spec.bicepR * 0.74,
      radiusZ: spec.bicepR * 0.78,
      tubularSegs: preset.tubeSegs,
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.18,
      insertionTendonFrac: 0.22,
      peakT: 0.5,
      tendonRadiusScale: 0.46,
    });

    // Biceps Short Head (anteromedial belly)
    addAnchoredMuscleUnit({
      muscleGeos: upperArmGeos,
      tendonGeos: upperTendonGeos,
      points: [
        new THREE.Vector3(-side * spec.bicepR * 0.36, -spec.upperArmLength * 0.08, spec.bicepR * 0.48),
        new THREE.Vector3(-side * spec.bicepR * 0.24, -spec.upperArmLength * 0.5, spec.bicepR * 0.88),
        new THREE.Vector3(-side * spec.bicepR * 0.08, -spec.upperArmLength * 0.82, spec.bicepR * 0.56),
        new THREE.Vector3(0, -spec.upperArmLength * 1.02, spec.bicepR * 0.24),
      ],
      radiusX: spec.bicepR * 0.72,
      radiusZ: spec.bicepR * 0.74,
      tubularSegs: preset.tubeSegs,
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.18,
      insertionTendonFrac: 0.22,
      peakT: 0.5,
      tendonRadiusScale: 0.46,
    });

    // Brachialis (deep lateral belly bridging between deltoid tuberosity & elbow joint)
    addAnchoredMuscleUnit({
      muscleGeos: upperArmGeos,
      tendonGeos: upperTendonGeos,
      points: [
        new THREE.Vector3(side * spec.bicepR * 0.72, -spec.upperArmLength * 0.36, 0.002),
        new THREE.Vector3(side * spec.bicepR * 0.84, -spec.upperArmLength * 0.66, 0.004),
        new THREE.Vector3(side * spec.bicepR * 0.38, -spec.upperArmLength * 0.98, 0.004),
      ],
      radiusX: spec.bicepR * 0.58,
      radiusZ: spec.bicepR * 0.66,
      tubularSegs: Math.max(10, Math.floor(preset.tubeSegs * 0.65)),
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.12,
      insertionTendonFrac: 0.18,
      peakT: 0.48,
    });

    // ---- C. TRICEPS BRACHII (Posterior Long & Lateral Horseshoe Heads -> Olecranon Tendon) ----
    addAnchoredMuscleUnit({
      muscleGeos: upperArmGeos,
      tendonGeos: upperTendonGeos,
      points: [
        new THREE.Vector3(-side * spec.tricepR * 0.32, -spec.upperArmLength * 0.1, -spec.tricepR * 0.56),
        new THREE.Vector3(-side * spec.tricepR * 0.34, -spec.upperArmLength * 0.44, -spec.tricepR * 0.94),
        new THREE.Vector3(-side * spec.tricepR * 0.12, -spec.upperArmLength * 0.74, -spec.tricepR * 0.68),
        new THREE.Vector3(0, -spec.upperArmLength * 1.0, -spec.tricepR * 0.48),
      ],
      radiusX: spec.tricepR * 0.74,
      radiusZ: spec.tricepR * 0.78,
      tubularSegs: preset.tubeSegs,
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.16,
      insertionTendonFrac: 0.28,
      peakT: 0.42,
      tendonRadiusScale: 0.54,
    });

    addAnchoredMuscleUnit({
      muscleGeos: upperArmGeos,
      tendonGeos: upperTendonGeos,
      points: [
        new THREE.Vector3(side * spec.tricepR * 0.4, -spec.upperArmLength * 0.14, -spec.tricepR * 0.48),
        new THREE.Vector3(side * spec.tricepR * 0.56, -spec.upperArmLength * 0.46, -spec.tricepR * 0.8),
        new THREE.Vector3(side * spec.tricepR * 0.18, -spec.upperArmLength * 0.74, -spec.tricepR * 0.64),
        new THREE.Vector3(0, -spec.upperArmLength * 1.0, -spec.tricepR * 0.48),
      ],
      radiusX: spec.tricepR * 0.7,
      radiusZ: spec.tricepR * 0.74,
      tubularSegs: preset.tubeSegs,
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.15,
      insertionTendonFrac: 0.28,
      peakT: 0.42,
      tendonRadiusScale: 0.54,
    });

    // Broad flat Triceps Olecranon Aponeurosis plate over distal posterior arm
    const olecranonPlate = createFusiformBellyAlongCurve({
      points: [
        new THREE.Vector3(0, -spec.upperArmLength * 0.66, -spec.tricepR * 0.72),
        new THREE.Vector3(0, -spec.upperArmLength * 0.84, -spec.tricepR * 0.62),
        new THREE.Vector3(0, -spec.upperArmLength * 1.01, -spec.tricepR * 0.46),
      ],
      radiusX: spec.tricepR * 0.62,
      radiusZ: spec.tricepR * 0.24,
      tubularSegs: 10,
      radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
      startScale: 0.85,
      endScale: 0.62,
    });
    upperTendonGeos.push(olecranonPlate);

    const mergedUpperArm = mergeMuscleGeometries(upperArmGeos);
    if (mergedUpperArm) {
      const mesh = new THREE.Mesh(mergedUpperArm, mats.muscleMat);
      mesh.name = `${sideKey === 'left' ? 'Left' : 'Right'}DeltoidBicepTricep`;
      mesh.userData.isStatic = true;
      mesh.renderOrder = 1;
      shoulderPivot.add(mesh);
    }

    const mergedUpperTendon = mergeMuscleGeometries(upperTendonGeos);
    if (mergedUpperTendon) {
      const mesh = new THREE.Mesh(mergedUpperTendon, mats.tendonMat);
      mesh.name = `${sideKey === 'left' ? 'Left' : 'Right'}UpperArmTendons`;
      mesh.userData.isStatic = true;
      mesh.renderOrder = 1;
      shoulderPivot.add(mesh);
    }

    // ---- D. FOREARM PIVOT (Brachioradialis + Anterior Flexors + Posterior Extensors -> Wrist Tendons) ----
    const elbowPivot = elbowPivots[sideKey];
    elbowPivot.name = `${sideKey === 'left' ? 'Left' : 'Right'}ForearmMusclePivot`;
    elbowPivot.userData.isDynamic = true;
    elbowPivot.position.set(0, -spec.upperArmLength, 0);
    elbowPivot.rotation.x = -0.14;
    elbowPivot.rotation.z = -side * 0.055;
    shoulderPivot.add(elbowPivot);

    const forearmGeos: THREE.BufferGeometry[] = [];
    const forearmTendonGeos: THREE.BufferGeometry[] = [];

    // 1. Brachioradialis (lateral sweep originating above lateral epicondyle -> radial styloid tendon)
    addAnchoredMuscleUnit({
      muscleGeos: forearmGeos,
      tendonGeos: forearmTendonGeos,
      points: [
        new THREE.Vector3(side * spec.forearmTopR * 0.48, spec.forearmLength * 0.09, spec.forearmTopR * 0.1),
        new THREE.Vector3(side * spec.forearmTopR * 0.56, -spec.forearmLength * 0.22, spec.forearmMidR * 0.3),
        new THREE.Vector3(side * spec.forearmMidR * 0.48, -spec.forearmLength * 0.56, spec.forearmWristR * 0.22),
        new THREE.Vector3(side * spec.forearmWristR * 0.44, -spec.forearmLength * 0.96, spec.forearmWristR * 0.12),
      ],
      radiusX: spec.forearmTopR * 0.5,
      radiusZ: spec.forearmTopR * 0.52,
      tubularSegs: preset.tubeSegs,
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.12,
      insertionTendonFrac: 0.34,
      peakT: 0.36,
      tendonRadiusScale: 0.42,
    });

    // 2. Anterior Flexor Carpi Mass (medial epicondyle -> anterior wrist flexor tendons)
    addAnchoredMuscleUnit({
      muscleGeos: forearmGeos,
      tendonGeos: forearmTendonGeos,
      points: [
        new THREE.Vector3(-side * spec.forearmTopR * 0.34, spec.forearmLength * 0.02, spec.forearmTopR * 0.3),
        new THREE.Vector3(-side * spec.forearmTopR * 0.34, -spec.forearmLength * 0.28, spec.forearmMidR * 0.44),
        new THREE.Vector3(-side * spec.forearmWristR * 0.24, -spec.forearmLength * 0.62, spec.forearmWristR * 0.38),
        new THREE.Vector3(-side * spec.forearmWristR * 0.18, -spec.forearmLength * 0.96, spec.forearmWristR * 0.3),
      ],
      radiusX: spec.forearmTopR * 0.58,
      radiusZ: spec.forearmTopR * 0.54,
      tubularSegs: preset.tubeSegs,
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.12,
      insertionTendonFrac: 0.34,
      peakT: 0.34,
      tendonRadiusScale: 0.44,
    });

    // 3. Posterior Extensor Digitorum & Carpi Belly (lateral epicondyle -> dorsal wrist tendons)
    addAnchoredMuscleUnit({
      muscleGeos: forearmGeos,
      tendonGeos: forearmTendonGeos,
      points: [
        new THREE.Vector3(side * spec.forearmTopR * 0.2, spec.forearmLength * 0.02, -spec.forearmTopR * 0.34),
        new THREE.Vector3(side * spec.forearmTopR * 0.12, -spec.forearmLength * 0.3, -spec.forearmMidR * 0.44),
        new THREE.Vector3(0, -spec.forearmLength * 0.62, -spec.forearmWristR * 0.38),
        new THREE.Vector3(0, -spec.forearmLength * 0.96, -spec.forearmWristR * 0.32),
      ],
      radiusX: spec.forearmTopR * 0.54,
      radiusZ: spec.forearmTopR * 0.48,
      tubularSegs: preset.tubeSegs,
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.12,
      insertionTendonFrac: 0.34,
      peakT: 0.36,
      tendonRadiusScale: 0.44,
    });

    // Pale-ivory Carpal Flexor/Extensor Retinaculum Wrist Cuff anchoring forearm tendons cleanly
    const wristCuff = new THREE.CylinderGeometry(
      spec.forearmWristR * (isMale ? 0.98 : 0.94),
      spec.forearmWristR * (isMale ? 0.92 : 0.88),
      spec.forearmLength * 0.12,
      preset.latheRadialSegs,
      1,
    );
    wristCuff.scale(1.08, 1.0, 0.76);
    wristCuff.translate(0, -spec.forearmLength * 0.94, 0);
    forearmTendonGeos.push(wristCuff);

    const mergedForearm = mergeMuscleGeometries(forearmGeos);
    if (mergedForearm) {
      const mesh = new THREE.Mesh(mergedForearm, mats.muscleMat);
      mesh.name = `${sideKey === 'left' ? 'Left' : 'Right'}ForearmFlexors`;
      mesh.userData.isStatic = true;
      mesh.renderOrder = 1;
      elbowPivot.add(mesh);
    }

    const mergedForearmTendon = mergeMuscleGeometries(forearmTendonGeos);
    if (mergedForearmTendon) {
      const mesh = new THREE.Mesh(mergedForearmTendon, mats.tendonMat);
      mesh.name = `${sideKey === 'left' ? 'Left' : 'Right'}WristTendons`;
      mesh.userData.isStatic = true;
      mesh.renderOrder = 1;
      elbowPivot.add(mesh);
    }
  }

  return {
    armsGroup,
    leftShoulderPivot: shoulderPivots.left,
    rightShoulderPivot: shoulderPivots.right,
    leftElbowPivot: elbowPivots.left,
    rightElbowPivot: elbowPivots.right,
  };
}

/**
 * 5. QUADRICEPS & LOWER LIMBS ('quadriceps'):
 * Sculpted Quadriceps Femoris (Rectus Femoris, Vastus Lateralis, Vastus Medialis) + Sartorius
 * & Adductors converging into a broad pale-ivory Quadriceps/Patellar Tendon and lateral IT Band;
 * posterior Hamstrings (Biceps Femoris & Semitendinosus) + contoured Gluteus Maximus/Medius;
 * and twin-headed Gastrocnemius + Soleus tapering seamlessly into the iconic pale-ivory Achilles Tendon.
 */
function buildQuadricepsLegsGroup(
  preset: MuscularQualityPreset,
  spec: MuscularSexSpec,
  sex: AnatomySex,
  mats: MuscleMaterialSet,
): { legsGroup: THREE.Group; legsFlexGroup: THREE.Group } {
  const legsGroup = new THREE.Group();
  legsGroup.name = 'MuscularQuadricepsLegs';
  legsGroup.userData.anatomyId = 'quadriceps';

  const legPivotY = (spec.hipSocketY + spec.kneeY) * 0.5;
  const legsFlexGroup = new THREE.Group();
  legsFlexGroup.name = 'QuadricepsFlexPivot';
  legsFlexGroup.userData.isDynamic = true;
  legsFlexGroup.position.set(0, legPivotY, 0);
  legsGroup.add(legsFlexGroup);

  const isMale = sex === 'male';

  const thighDx = spec.kneeX - spec.hipSocketX;
  const thighDy = spec.hipSocketY - spec.kneeY;
  const thighLength = Math.hypot(thighDx, thighDy);
  const thighTiltZ = Math.atan2(thighDx, thighDy);

  const shinDx = spec.ankleX - spec.kneeX;
  const shinDy = spec.kneeY - spec.ankleY;
  const shinLength = Math.hypot(shinDx, shinDy);
  const shinTiltZ = Math.atan2(shinDx, shinDy);

  const muscleGeos: THREE.BufferGeometry[] = [];
  const tendonGeos: THREE.BufferGeometry[] = [];

  for (const side of [-1, 1] as const) {
    const thighMatrix = new THREE.Matrix4()
      .makeTranslation(side * spec.hipSocketX, spec.hipSocketY, 0)
      .multiply(new THREE.Matrix4().makeRotationZ(side * thighTiltZ));

    // ---- A. QUADRICEPS FEMORIS (Rectus Femoris, Vastus Lateralis, Vastus Medialis, Sartorius) ----
    // 1) Central Rectus Femoris (AIIS origin tendon -> anterior thigh -> patellar tendon)
    addAnchoredMuscleUnit({
      muscleGeos,
      tendonGeos,
      points: [
        new THREE.Vector3(0, thighLength * 0.03, spec.thighTopR * 0.44),
        new THREE.Vector3(side * 0.002, -thighLength * 0.4, spec.thighMidR * 0.64),
        new THREE.Vector3(0, -thighLength * 0.8, spec.thighBotR * 0.58),
        new THREE.Vector3(0, -thighLength * 1.04, spec.thighBotR * 0.54),
      ],
      radiusX: spec.thighMidR * 0.46,
      radiusZ: spec.thighMidR * 0.42,
      tubularSegs: preset.tubeSegs,
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.14,
      insertionTendonFrac: 0.22,
      peakT: 0.42,
      tendonRadiusScale: 0.54,
      matrix: thighMatrix,
    });

    // 2) Vastus Lateralis (broad outer thigh sweep anchoring into lateral patellar retinaculum)
    addAnchoredMuscleUnit({
      muscleGeos,
      tendonGeos,
      points: [
        new THREE.Vector3(side * spec.thighTopR * 0.44, -thighLength * 0.06, spec.thighTopR * 0.04),
        new THREE.Vector3(side * spec.thighMidR * 0.58, -thighLength * 0.44, spec.thighMidR * 0.16),
        new THREE.Vector3(side * spec.thighBotR * 0.44, -thighLength * 0.82, spec.thighBotR * 0.28),
        new THREE.Vector3(side * spec.thighBotR * 0.22, -thighLength * 0.99, spec.thighBotR * 0.48),
      ],
      radiusX: spec.thighMidR * 0.46,
      radiusZ: spec.thighMidR * 0.5,
      tubularSegs: preset.tubeSegs,
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.14,
      insertionTendonFrac: 0.2,
      peakT: 0.42,
      tendonRadiusScale: 0.52,
      matrix: thighMatrix,
    });

    // 3) Vastus Medialis Obliquus (distinct sculpted inner teardrop just above medial knee)
    addAnchoredMuscleUnit({
      muscleGeos,
      tendonGeos,
      points: [
        new THREE.Vector3(-side * spec.thighMidR * 0.34, -thighLength * 0.28, spec.thighMidR * 0.2),
        new THREE.Vector3(-side * spec.thighMidR * 0.44, -thighLength * 0.68, spec.thighBotR * 0.38),
        new THREE.Vector3(-side * spec.thighBotR * 0.22, -thighLength * 0.96, spec.thighBotR * 0.46),
      ],
      radiusX: spec.thighMidR * 0.39,
      radiusZ: spec.thighMidR * 0.36,
      tubularSegs: Math.max(10, Math.floor(preset.tubeSegs * 0.72)),
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.12,
      insertionTendonFrac: 0.18,
      peakT: 0.58,
      tendonRadiusScale: 0.5,
      matrix: thighMatrix,
    });

    // 4) Sartorius (sleek diagonal ribbon sweeping from ASIS across anterior thigh to medial knee)
    addAnchoredMuscleUnit({
      muscleGeos,
      tendonGeos,
      points: [
        new THREE.Vector3(side * spec.thighTopR * 0.62, thighLength * 0.04, spec.thighTopR * 0.36),
        new THREE.Vector3(side * spec.thighMidR * 0.08, -thighLength * 0.36, spec.thighMidR * 0.66),
        new THREE.Vector3(-side * spec.thighBotR * 0.56, -thighLength * 0.78, spec.thighBotR * 0.2),
        new THREE.Vector3(-side * spec.thighBotR * 0.52, -thighLength * 1.04, -spec.thighBotR * 0.08),
      ],
      radiusX: spec.thighMidR * 0.17,
      radiusZ: spec.thighMidR * 0.13,
      tubularSegs: preset.tubeSegs,
      radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
      originTendonFrac: 0.1,
      insertionTendonFrac: 0.18,
      peakT: 0.45,
      tendonRadiusScale: 0.52,
      matrix: thighMatrix,
    });

    // 5) Medial Adductor Group (Adductor Longus & Gracilis filling upper-inner thigh cleanly)
    addAnchoredMuscleUnit({
      muscleGeos,
      tendonGeos,
      points: [
        new THREE.Vector3(-side * spec.thighTopR * 0.48, -thighLength * 0.02, 0.002),
        new THREE.Vector3(-side * spec.thighMidR * 0.46, -thighLength * 0.34, -0.004),
        new THREE.Vector3(-side * spec.thighBotR * 0.32, -thighLength * 0.72, -0.01),
      ],
      radiusX: spec.thighTopR * 0.4,
      radiusZ: spec.thighTopR * 0.4,
      tubularSegs: Math.max(10, Math.floor(preset.tubeSegs * 0.7)),
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.14,
      insertionTendonFrac: 0.16,
      peakT: 0.34,
      matrix: thighMatrix,
    });

    // 6) Iliotibial (IT) Band (taut pale-ivory lateral fascial tract from iliac crest to lateral tibia)
    const itBand = createFusiformBellyAlongCurve({
      points: [
        new THREE.Vector3(side * spec.thighTopR * 0.78, thighLength * 0.06, 0.004),
        new THREE.Vector3(side * spec.thighMidR * 0.88, -thighLength * 0.42, 0.008),
        new THREE.Vector3(side * spec.thighBotR * 0.74, -thighLength * 0.88, 0.012),
        new THREE.Vector3(side * spec.thighBotR * 0.68, -thighLength * 1.08, 0.018),
      ],
      radiusX: spec.thighMidR * 0.14,
      radiusZ: spec.thighMidR * 0.28,
      tubularSegs: Math.max(12, Math.floor(preset.tubeSegs * 0.75)),
      radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
      startScale: 0.9,
      endScale: 0.75,
    });
    itBand.applyMatrix4(thighMatrix);
    tendonGeos.push(itBand);

    // ---- B. HAMSTRINGS (Biceps Femoris + Semitendinosus/Semimembranosus -> Popliteal Tendons) ----
    addAnchoredMuscleUnit({
      muscleGeos,
      tendonGeos,
      points: [
        new THREE.Vector3(side * spec.thighTopR * 0.06, -thighLength * 0.02, -spec.thighTopR * 0.44),
        new THREE.Vector3(side * spec.thighMidR * 0.3, -thighLength * 0.46, -spec.thighMidR * 0.54),
        new THREE.Vector3(side * spec.thighBotR * 0.46, -thighLength * 0.84, -spec.thighBotR * 0.36),
        new THREE.Vector3(side * spec.thighBotR * 0.54, -thighLength * 1.06, -spec.thighBotR * 0.24),
      ],
      radiusX: spec.thighMidR * 0.42,
      radiusZ: spec.thighMidR * 0.42,
      tubularSegs: preset.tubeSegs,
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.16,
      insertionTendonFrac: 0.24,
      peakT: 0.44,
      tendonRadiusScale: 0.48,
      matrix: thighMatrix,
    });

    addAnchoredMuscleUnit({
      muscleGeos,
      tendonGeos,
      points: [
        new THREE.Vector3(-side * spec.thighTopR * 0.16, -thighLength * 0.02, -spec.thighTopR * 0.44),
        new THREE.Vector3(-side * spec.thighMidR * 0.28, -thighLength * 0.46, -spec.thighMidR * 0.52),
        new THREE.Vector3(-side * spec.thighBotR * 0.42, -thighLength * 0.84, -spec.thighBotR * 0.34),
        new THREE.Vector3(-side * spec.thighBotR * 0.48, -thighLength * 1.06, -spec.thighBotR * 0.2),
      ],
      radiusX: spec.thighMidR * 0.4,
      radiusZ: spec.thighMidR * 0.4,
      tubularSegs: preset.tubeSegs,
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.16,
      insertionTendonFrac: 0.24,
      peakT: 0.42,
      tendonRadiusScale: 0.46,
      matrix: thighMatrix,
    });

    // ---- C. CONTOURED GLUTEUS MAXIMUS & MEDIUS FAN (anchoring sacrum/ilium -> IT band & femur) ----
    const gluteSlips = [
      { y0: 0.072, y1: 0.036, zBack: -0.002, rMult: 0.92 },
      { y0: 0.038, y1: -0.008, zBack: -0.012, rMult: 1.08 },
      { y0: 0.002, y1: -0.044, zBack: -0.008, rMult: 0.98 },
    ];
    for (let g = 0; g < gluteSlips.length; g += 1) {
      const gs = gluteSlips[g];
      addAnchoredMuscleUnit({
        muscleGeos,
        tendonGeos,
        points: [
          new THREE.Vector3(side * (spec.hipSocketX * 0.24), spec.hipSocketY + gs.y0, spec.gluteBackZ + 0.016),
          new THREE.Vector3(
            side * (spec.hipSocketX * 0.86),
            spec.hipSocketY + (gs.y0 + gs.y1) * 0.5 + 0.006,
            spec.gluteBackZ + gs.zBack - (isMale ? 0.004 : 0.012),
          ),
          new THREE.Vector3(side * (spec.hipSocketX * 1.38), spec.hipSocketY + gs.y1, spec.gluteBackZ * 0.28),
        ],
        radiusX: spec.gluteR * (isMale ? 0.44 : 0.49) * gs.rMult,
        radiusZ: spec.gluteR * (isMale ? 0.34 : 0.4) * gs.rMult,
        tubularSegs: Math.max(10, Math.floor(preset.tubeSegs * 0.65)),
        radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
        originTendonFrac: 0.16,
        insertionTendonFrac: 0.18,
        peakT: 0.48,
        tendonRadiusScale: 0.54,
      });
    }

    // ---- D. BROAD PALE-IVORY QUADRICEPS & PATELLAR TENDON OVER KNEE ----
    const patellarTendon = createFusiformBellyAlongCurve({
      points: [
        new THREE.Vector3(0, -thighLength * 0.78, spec.thighBotR * 0.56),
        new THREE.Vector3(0, -thighLength * 0.98, spec.thighBotR * 0.64),
        new THREE.Vector3(0, -thighLength * 1.14, spec.thighBotR * 0.5),
      ],
      radiusX: spec.thighBotR * 0.46,
      radiusZ: spec.thighBotR * 0.2,
      tubularSegs: 12,
      radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
      startScale: 0.92,
      endScale: 0.68,
    });
    patellarTendon.applyMatrix4(thighMatrix);
    tendonGeos.push(patellarTendon);

    // ---- E. LOWER LEG: GASTROCNEMIUS (TWIN CALF HEADS), SOLEUS, TIBIALIS ANTERIOR & ACHILLES ----
    const shinMatrix = new THREE.Matrix4()
      .makeTranslation(side * spec.kneeX, spec.kneeY, 0)
      .multiply(new THREE.Matrix4().makeRotationZ(side * shinTiltZ));

    // Medial Gastrocnemius Head (distinct inner calf bulge tapering cleanly into Achilles)
    addAnchoredMuscleUnit({
      muscleGeos,
      tendonGeos,
      points: [
        new THREE.Vector3(-side * spec.calfPeakR * 0.32, shinLength * 0.04, -spec.calfPeakR * 0.34),
        new THREE.Vector3(-side * spec.calfPeakR * 0.4, -shinLength * 0.27, -spec.calfPeakR * 0.78),
        new THREE.Vector3(-side * spec.calfPeakR * 0.14, -shinLength * 0.56, -spec.calfPeakR * 0.56),
        new THREE.Vector3(0, -shinLength * 0.78, -spec.ankleTendonR * 0.96),
      ],
      radiusX: spec.calfPeakR * 0.48,
      radiusZ: spec.calfPeakR * 0.52,
      tubularSegs: preset.tubeSegs,
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.14,
      insertionTendonFrac: 0.28,
      peakT: 0.44,
      tendonRadiusScale: 0.46,
      matrix: shinMatrix,
    });

    // Lateral Gastrocnemius Head (slightly higher outer calf bulge tapering into Achilles)
    addAnchoredMuscleUnit({
      muscleGeos,
      tendonGeos,
      points: [
        new THREE.Vector3(side * spec.calfPeakR * 0.34, shinLength * 0.04, -spec.calfPeakR * 0.32),
        new THREE.Vector3(side * spec.calfPeakR * 0.42, -shinLength * 0.24, -spec.calfPeakR * 0.75),
        new THREE.Vector3(side * spec.calfPeakR * 0.14, -shinLength * 0.52, -spec.calfPeakR * 0.54),
        new THREE.Vector3(0, -shinLength * 0.76, -spec.ankleTendonR * 0.94),
      ],
      radiusX: spec.calfPeakR * 0.46,
      radiusZ: spec.calfPeakR * 0.5,
      tubularSegs: preset.tubeSegs,
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.14,
      insertionTendonFrac: 0.28,
      peakT: 0.42,
      tendonRadiusScale: 0.46,
      matrix: shinMatrix,
    });

    // Soleus (deeper wide lower-calf sheet tapering smoothly into Achilles tendon)
    addAnchoredMuscleUnit({
      muscleGeos,
      tendonGeos,
      points: [
        new THREE.Vector3(0, -shinLength * 0.18, -spec.calfPeakR * 0.34),
        new THREE.Vector3(0, -shinLength * 0.48, -spec.calfPeakR * 0.48),
        new THREE.Vector3(0, -shinLength * 0.74, -spec.ankleTendonR * 0.86),
        new THREE.Vector3(0, -shinLength * 0.94, -spec.ankleTendonR * 1.02),
      ],
      radiusX: spec.calfPeakR * 0.62,
      radiusZ: spec.calfPeakR * 0.4,
      tubularSegs: Math.max(10, Math.floor(preset.tubeSegs * 0.75)),
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.1,
      insertionTendonFrac: 0.26,
      peakT: 0.44,
      tendonRadiusScale: 0.44,
      matrix: shinMatrix,
    });

    // Tibialis Anterior & Peroneus Longus (anterolateral shin muscles tapering into ankle retinaculum)
    addAnchoredMuscleUnit({
      muscleGeos,
      tendonGeos,
      points: [
        new THREE.Vector3(side * spec.calfPeakR * 0.34, -shinLength * 0.05, spec.calfPeakR * 0.36),
        new THREE.Vector3(side * spec.calfPeakR * 0.42, -shinLength * 0.34, spec.calfPeakR * 0.46),
        new THREE.Vector3(side * spec.ankleTendonR * 0.34, -shinLength * 0.76, spec.ankleTendonR * 0.58),
        new THREE.Vector3(-side * spec.ankleTendonR * 0.12, -shinLength * 1.02, spec.ankleTendonR * 0.78),
      ],
      radiusX: spec.calfPeakR * 0.36,
      radiusZ: spec.calfPeakR * 0.34,
      tubularSegs: preset.tubeSegs,
      radialSegs: preset.tubeRadialSegs,
      originTendonFrac: 0.1,
      insertionTendonFrac: 0.28,
      peakT: 0.36,
      tendonRadiusScale: 0.4,
      matrix: shinMatrix,
    });

    // Iconic Pale-Ivory Achilles Tendon (thick calcaneal cord fanning up into Gastrocnemius aponeurosis)
    const achilles = createFusiformBellyAlongCurve({
      points: [
        new THREE.Vector3(0, -shinLength * 0.44, -spec.calfPeakR * 0.64),
        new THREE.Vector3(0, -shinLength * 0.66, -spec.ankleTendonR * 0.9),
        new THREE.Vector3(0, -shinLength * 0.88, -spec.ankleTendonR * 1.02),
        new THREE.Vector3(0, -shinLength * 1.05, -spec.ankleTendonR * 1.14),
      ],
      radiusX: spec.ankleTendonR * 0.48,
      radiusZ: spec.ankleTendonR * 0.36,
      tubularSegs: 14,
      radialSegs: Math.max(6, preset.tubeRadialSegs - 2),
      startScale: 1.12,
      endScale: 0.72,
      peakT: 0.18,
    });
    achilles.applyMatrix4(shinMatrix);
    tendonGeos.push(achilles);

    // Subtle Anterior Ankle Extensor Retinaculum cuff
    const ankleCuff = new THREE.CylinderGeometry(
      spec.ankleTendonR * 0.94,
      spec.ankleTendonR * 0.92,
      shinLength * 0.08,
      preset.latheRadialSegs,
      1,
    );
    ankleCuff.scale(0.88, 1.0, 1.05);
    ankleCuff.translate(0, -shinLength * 0.96, 0);
    ankleCuff.applyMatrix4(shinMatrix);
    tendonGeos.push(ankleCuff);
  }

  const mergedMuscleGeo = mergeMuscleGeometries(muscleGeos);
  if (mergedMuscleGeo) {
    mergedMuscleGeo.translate(0, -legPivotY, 0);
    const legsMesh = new THREE.Mesh(mergedMuscleGeo, mats.muscleMat);
    legsMesh.name = 'QuadricepsHamstringsCalves';
    legsMesh.userData.isStatic = true;
    legsMesh.renderOrder = 1;
    legsFlexGroup.add(legsMesh);
  }

  const mergedTendonGeo = mergeMuscleGeometries(tendonGeos);
  if (mergedTendonGeo) {
    mergedTendonGeo.translate(0, -legPivotY, 0);
    const legsTendonMesh = new THREE.Mesh(mergedTendonGeo, mats.tendonMat);
    legsTendonMesh.name = 'LowerLimbTendons';
    legsTendonMesh.userData.isStatic = true;
    legsTendonMesh.renderOrder = 1;
    legsFlexGroup.add(legsTendonMesh);
  }

  return { legsGroup, legsFlexGroup };
}

/**
 * Phase 19–20 & Batch 3 Visual Overhaul — System 3 (Fibrous Layered Muscular System):
 * Builds cohesive, anatomically tapered multi-belly superficial skeletal muscle groups
 * anchored via pale-ivory/silver tendon origins & insertions (#e2e8f0) with procedural
 * striated myofibril color + bump textures, adapting cleanly to Male vs Female physique.
 */
export function buildMuscularMacro(
  quality: GraphicsQuality,
  sex: AnatomySex,
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];
  const spec = sex === 'male' ? MALE_MUSCULAR_SPEC : FEMALE_MUSCULAR_SPEC;

  const rootGroup = new THREE.Group();
  rootGroup.name = `MuscularMacro_${sex}`;
  rootGroup.userData.systemId = 'muscular';

  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'MuscularBodyGroup';
  bodyGroup.position.y = BODY_GROUND_OFFSET_Y;
  rootGroup.add(bodyGroup);

  // Shared procedural striated myofibril color/bump maps & collagen tendon map
  // (automatically disposed cleanly by disposeObject3D)
  const fiberTextures = createStriatedMuscleTextures(preset.fiberTextureSize);
  const tendonTexture = createTendonGrainTexture(Math.max(128, Math.floor(preset.fiberTextureSize * 0.5)));

  const pectoralsMats = createMuscleMaterialSet(fiberTextures, tendonTexture, false);
  const abdominalsMats = createMuscleMaterialSet(fiberTextures, tendonTexture, true);
  const backMats = createMuscleMaterialSet(fiberTextures, tendonTexture, true);
  const armsMats = createMuscleMaterialSet(fiberTextures, tendonTexture, false);
  const legsMats = createMuscleMaterialSet(fiberTextures, tendonTexture, false);

  const { pectoralsGroup, pectoralBreathGroup } = buildPectoralsGroup(
    preset,
    spec,
    sex,
    pectoralsMats,
  );
  const { abdominalsGroup, abdominalBreathGroup } = buildAbdominalsGroup(
    preset,
    spec,
    sex,
    abdominalsMats,
  );
  const { backGroup, backBreathGroup } = buildBackDorsalsGroup(
    preset,
    spec,
    sex,
    backMats,
  );
  const {
    armsGroup,
    leftShoulderPivot,
    rightShoulderPivot,
    leftElbowPivot,
    rightElbowPivot,
  } = buildDeltoidsArmsGroup(preset, spec, sex, armsMats);
  const { legsGroup, legsFlexGroup } = buildQuadricepsLegsGroup(
    preset,
    spec,
    sex,
    legsMats,
  );

  bodyGroup.add(
    pectoralsGroup,
    abdominalsGroup,
    backGroup,
    armsGroup,
    legsGroup,
  );

  const refs: MuscularMacroRefs = {
    elapsed: 0,
    contractionPhase: 0,
    visualExercise: 0,
    visualFatigue: 0,
    visualRecovery: 0,
    visualHypoxia: 0,
    pectoralBreathGroup,
    abdominalBreathGroup,
    backBreathGroup,
    leftShoulderPivot,
    rightShoulderPivot,
    leftElbowPivot,
    rightElbowPivot,
    legsFlexGroup,
    baseArmAbduction: spec.armAbduction,
    materialsByGroup: {
      pectorals: pectoralsMats,
      abdominals: abdominalsMats,
      back_dorsals: backMats,
      deltoids_arms: armsMats,
      quadriceps: legsMats,
    },
  };
  rootGroup.userData.muscularMacroRefs = refs;

  freezeStaticTransforms(rootGroup);

  return rootGroup;
}

/**
 * Per-frame physiological breathing expansion, Phase 19–20 live exercise contraction pulsing,
 * oxygen-consumption hypoxic shading, lactic acid amber-orange/violet fatigue tinting &
 * micro-quiver, soothing cyan-emerald recovery wave, and crisp selection rim highlighting.
 * Strictly zero per-frame GC allocations using SCRATCH_VEC3 / SCRATCH_COLOR.
 */
export function updateMuscularMacro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null,
): void {
  const refs = group.userData.muscularMacroRefs as MuscularMacroRefs | undefined;
  if (!refs) return;

  const safeDt = dt > 0 ? Math.min(dt, 0.1) : 0;
  refs.elapsed += safeDt;

  // Read live muscular exertion, oxygen saturation & lactic acid from physiologyEngine
  const exertion = physiologyEngine.muscleExertion;
  const lacticAcid = physiologyEngine.lacticAcid;
  const oxygenSat = physiologyEngine.oxygen;
  const bpm = physiologyEngine.bpm;

  const targetExercise = exertion === 'exercise' ? 1 : 0;
  const lacticFatigueLevel =
    lacticAcid > 35 ? clamp01((lacticAcid - 35) / 50) : 0;
  const targetFatigue =
    exertion === 'fatigue'
      ? Math.max(0.65, lacticFatigueLevel)
      : lacticFatigueLevel;
  const targetRecovery =
    exertion === 'rest' && lacticAcid > 15
      ? clamp01((lacticAcid - 15) / 55)
      : 0;
  const targetHypoxia = clamp01((94 - oxygenSat) / 18);

  refs.visualExercise =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.visualExercise, targetExercise, 5.5, safeDt)
      : targetExercise;
  refs.visualFatigue =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.visualFatigue, targetFatigue, 4.8, safeDt)
      : targetFatigue;
  refs.visualRecovery =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.visualRecovery, targetRecovery, 5.0, safeDt)
      : targetRecovery;
  refs.visualHypoxia =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.visualHypoxia, targetHypoxia, 4.5, safeDt)
      : targetHypoxia;

  const ex = refs.visualExercise;
  const fat = refs.visualFatigue;
  const rec = refs.visualRecovery;
  const hyp = refs.visualHypoxia;

  // Advance contraction phase synced to elevated heart rate during exercise,
  // slowing down under high lactic fatigue
  const beatHz = Math.max(0.8, bpm / 60);
  const flexRate = lerp(1.0, 0.42, fat) * (ex > 0.02 ? beatHz * 0.92 : 0.72);
  refs.contractionPhase += safeDt * flexRate * Math.PI * 2;

  const rawFlexWave = 0.5 - 0.5 * Math.cos(refs.contractionPhase);
  const rhythmicFlex =
    ex * (0.32 + 0.68 * Math.pow(rawFlexWave, 1.35) + pulse * 0.24) +
    fat * (0.16 * (0.5 + 0.5 * Math.sin(refs.contractionPhase * 0.55)));

  // High-frequency muscular quiver at high lactic fatigue
  const quiverStrength = fat > 0.35 ? clamp01((fat - 0.35) / 0.65) : 0;
  const quiverA = Math.sin(refs.elapsed * 23.0) * quiverStrength;
  const quiverB = Math.cos(refs.elapsed * 19.5 + 1.1) * quiverStrength;

  // 1. Natural breathing expansion synced to physiologyEngine.lungExpansion + exercise contraction
  const breathWave = physiologyEngine.lungExpansion * 2 - 1;
  const pulseMicro = pulse * (0.0028 + ex * 0.0042);

  // Pectorals: breathing expansion + rhythmic thickening & anterior tightening
  const pecBreath = breathWave * (0.011 + ex * 0.0065) + pulseMicro;
  const pecFlex = rhythmicFlex * 0.056 + quiverA * 0.0045;
  SCRATCH_VEC3.set(
    1 + pecBreath * 0.72 + pecFlex * 0.72,
    1 + pecBreath * 0.25 - pecFlex * 0.22,
    1 + pecBreath * 1.42 + pecFlex * 1.24,
  );
  refs.pectoralBreathGroup.scale.copy(SCRATCH_VEC3);

  // Coordinated abdominal bracing during breathing & exercise
  const abBreath =
    Math.sin(refs.elapsed * 1.45 - 0.28) * (0.009 + ex * 0.0048) +
    breathWave * 0.004 +
    pulseMicro * 0.8;
  const abBrace = rhythmicFlex * 0.024 + quiverB * 0.003;
  SCRATCH_VEC3.set(
    1 + abBreath * 0.55 + abBrace * 0.45,
    1 + abBreath * 0.16 - abBrace * 0.15,
    1 + abBreath * 1.32 + abBrace * 0.8,
  );
  refs.abdominalBreathGroup.scale.copy(SCRATCH_VEC3);

  // Gentle dorsal ribcage coupling
  const backBreath = breathWave * (0.007 + ex * 0.004);
  SCRATCH_VEC3.set(
    1 + backBreath * 0.65 + rhythmicFlex * 0.022,
    1 + backBreath * 0.15,
    1 + backBreath * 0.88 + rhythmicFlex * 0.03,
  );
  refs.backBreathGroup.scale.copy(SCRATCH_VEC3);

  // Deltoids & Arms: shoulder sway + rhythmic bicep/deltoid flex thickening & curl
  const armSway = Math.sin(refs.elapsed * 1.45 - 0.35) * 0.007;
  const armFlex = rhythmicFlex * 0.062;
  const armCurlAngle = ex * (0.045 + rawFlexWave * 0.12) + fat * 0.025;
  const shoulderLift = ex * (0.018 + rawFlexWave * 0.036);

  refs.leftShoulderPivot.rotation.z =
    refs.baseArmAbduction + armSway + shoulderLift + quiverA * 0.006;
  refs.rightShoulderPivot.rotation.z = -(
    refs.baseArmAbduction +
    armSway +
    shoulderLift +
    quiverB * 0.006
  );
  refs.leftShoulderPivot.rotation.x = 0.035 - ex * (0.02 + rawFlexWave * 0.04);
  refs.rightShoulderPivot.rotation.x = 0.035 - ex * (0.02 + rawFlexWave * 0.04);

  SCRATCH_VEC3.set(
    1 + armFlex * 0.95 + quiverA * 0.005,
    1 - armFlex * 0.18,
    1 + armFlex * 1.05 + quiverB * 0.005,
  );
  refs.leftShoulderPivot.scale.copy(SCRATCH_VEC3);
  SCRATCH_VEC3.set(
    1 + armFlex * 0.95 - quiverA * 0.005,
    1 - armFlex * 0.18,
    1 + armFlex * 1.05 - quiverB * 0.005,
  );
  refs.rightShoulderPivot.scale.copy(SCRATCH_VEC3);

  refs.leftElbowPivot.rotation.x = -0.14 - armCurlAngle + quiverB * 0.009;
  refs.rightElbowPivot.rotation.x = -0.14 - armCurlAngle - quiverA * 0.009;

  // Quadriceps & Legs: rhythmic radial thickening & tautness around thigh/knee midpoint
  const quadFlexWave =
    ex *
      (0.28 +
        0.72 * Math.pow(0.5 - 0.5 * Math.cos(refs.contractionPhase + 0.65), 1.3) +
        pulse * 0.2) +
    fat * (0.14 * (0.5 + 0.5 * Math.sin(refs.contractionPhase * 0.55 + 0.8)));
  const quadScale = quadFlexWave * 0.052;
  SCRATCH_VEC3.set(
    1 + quadScale * 0.92 + quiverB * 0.0045,
    1 - quadScale * 0.08,
    1 + quadScale * 1.08 + quiverA * 0.0045,
  );
  refs.legsFlexGroup.scale.copy(SCRATCH_VEC3);

  // 2. Dynamic metabolic glow (exercise crimson -> hypoxia -> fatigue amber/violet -> recovery cyan-emerald)
  const blend = safeDt > 0 ? 1 - Math.exp(-8.5 * safeDt) : 1;
  const wholeSystemSelected =
    selectedAnatomyId === 'muscular' ||
    selectedAnatomyId === 'myofibril' ||
    selectedAnatomyId === 'lactic_acid' ||
    selectedAnatomyId === 'muscle_fatigue';
  const cyanEmeraldMix = 0.5 + 0.5 * Math.sin(refs.elapsed * 2.4);
  const fatigueHuePulse = 0.5 + 0.5 * Math.sin(refs.elapsed * 2.6);

  for (let i = 0; i < MUSCLE_GROUP_KEYS.length; i += 1) {
    const key = MUSCLE_GROUP_KEYS[i];
    const matSet = refs.materialsByGroup[key];
    const isSelected = selectedAnatomyId === key;
    const isDeepGroup = key === 'abdominals' || key === 'back_dorsals';
    const isPrimaryContracting =
      key === 'pectorals' || key === 'deltoids_arms' || key === 'quadriceps';

    // Base healthy crimson-burgundy muscle tone (reusing shared SCRATCH_COLOR)
    SCRATCH_COLOR.copy(isDeepGroup ? DEEP_MUSCLE_COLOR : BASE_MUSCLE_COLOR);
    _targetMuscleEmissive.copy(REST_MUSCLE_EMISSIVE);
    _targetRimColor.copy(REST_MUSCLE_RIM);
    _targetSheenColor.copy(REST_MUSCLE_SHEEN);
    _targetTendonColor.copy(BASE_TENDON_COLOR);
    _targetTendonEmissive.copy(REST_TENDON_EMISSIVE);

    let metabolicEmissiveAdd = 0;
    let metabolicRimAdd = 0;

    // Oxygen consumption / hypoxia deepening toward dusky deoxygenated burgundy-plum
    if (hyp > 0.01) {
      SCRATCH_COLOR.lerp(HYPOXIC_MUSCLE_COLOR, hyp * 0.52);
    }

    // A) Exercise warm crimson-red metabolic glow synced to heartbeat
    if (ex > 0.01) {
      const groupWeight = isPrimaryContracting ? 1.0 : 0.65;
      const exGlow = ex * groupWeight;
      const beatGlow = 0.45 + pulse * 0.55;
      SCRATCH_COLOR.lerp(EXERCISE_MUSCLE_COLOR, exGlow * 0.65);
      _targetMuscleEmissive.lerp(EXERCISE_EMISSIVE_CRIMSON, exGlow * 0.85);
      _targetRimColor.lerp(EXERCISE_RIM_WARM, exGlow * 0.85);
      _targetSheenColor.lerp(EXERCISE_SHEEN_WARM, exGlow * 0.65);
      metabolicEmissiveAdd += exGlow * (0.28 + beatGlow * 0.34);
      metabolicRimAdd += exGlow * (0.55 + pulse * 0.5);
    }

    // B) Lactic acid & fatigue glowing amber-orange / violet hue proportional to lacticAcid
    if (fat > 0.01) {
      const violetMix = clamp01(0.28 + 0.36 * fatigueHuePulse + (i % 2) * 0.14);
      _fatigueColorScratch
        .copy(FATIGUE_AMBER_COLOR)
        .lerp(FATIGUE_VIOLET_COLOR, violetMix);
      _fatigueEmissiveScratch
        .copy(FATIGUE_EMISSIVE_AMBER)
        .lerp(FATIGUE_EMISSIVE_VIOLET, violetMix);

      SCRATCH_COLOR.lerp(_fatigueColorScratch, fat * 0.84);
      _targetMuscleEmissive.lerp(_fatigueEmissiveScratch, fat * 0.92);
      _targetRimColor.lerp(
        FATIGUE_RIM_ORANGE,
        fat * (0.7 + 0.25 * (1 - violetMix)),
      );
      _targetSheenColor.lerp(FATIGUE_RIM_ORANGE, fat * 0.72);
      _targetTendonColor.lerp(FATIGUE_TENDON_TINT, fat * 0.45);
      _targetTendonEmissive.lerp(_fatigueEmissiveScratch, fat * 0.52);

      const fatiguePulse = 0.75 + 0.25 * Math.sin(refs.elapsed * 3.8 + i * 0.7);
      metabolicEmissiveAdd += fat * (0.38 + 0.26 * fatiguePulse);
      metabolicRimAdd += fat * (0.72 + 0.3 * fatiguePulse);
    }

    // C) Rest recovery soothing cyan-emerald tint wave as lacticAcid clears
    if (rec > 0.01) {
      const wave = 0.5 + 0.5 * Math.sin(refs.elapsed * 3.4 - i * 0.9);
      const waveWeight = rec * (0.45 + 0.55 * wave);
      _recoveryEmissiveScratch
        .copy(RECOVERY_EMISSIVE_CYAN)
        .lerp(RECOVERY_EMISSIVE_EMERALD, wave);

      SCRATCH_COLOR.lerp(RECOVERY_MUSCLE_TINT, waveWeight * 0.58);
      _targetMuscleEmissive.lerp(_recoveryEmissiveScratch, waveWeight * 0.88);
      _targetRimColor.lerp(RECOVERY_RIM_CYAN, waveWeight * 0.92);
      _targetSheenColor.lerp(RECOVERY_RIM_CYAN, waveWeight * 0.75);
      _targetTendonColor.lerp(RECOVERY_TENDON_TINT, waveWeight * 0.45);
      _targetTendonEmissive.lerp(_recoveryEmissiveScratch, waveWeight * 0.55);

      metabolicEmissiveAdd += waveWeight * 0.34;
      metabolicRimAdd += waveWeight * 0.78;
    }

    // D) Selection highlight for individual muscle groups (or subtle focus for whole system)
    const hasActiveMetabolicState = ex > 0.08 || fat > 0.08 || rec > 0.08;

    if (isSelected) {
      SCRATCH_COLOR.lerp(
        SELECTED_MUSCLE_COLOR,
        hasActiveMetabolicState ? 0.25 : 0.55,
      );
      _targetRimColor
        .copy(SELECT_RIM_CYAN)
        .lerp(SELECT_RIM_EMERALD, cyanEmeraldMix * 0.55);
      if (!hasActiveMetabolicState) {
        _targetMuscleEmissive
          .copy(SELECT_EMISSIVE_TEAL)
          .lerp(SELECT_RIM_CYAN, 0.45);
        _targetSheenColor
          .copy(SELECT_RIM_CYAN)
          .lerp(SELECT_RIM_EMERALD, 0.35);
      }
      _targetTendonColor
        .copy(BASE_TENDON_COLOR)
        .lerp(SELECTED_TENDON_COLOR, 0.75);
      _targetTendonEmissive.copy(SELECT_EMISSIVE_TEAL);
    } else if (wholeSystemSelected && !hasActiveMetabolicState) {
      _targetRimColor
        .copy(SELECT_RIM_CYAN)
        .lerp(SELECT_RIM_EMERALD, cyanEmeraldMix * 0.55);
      _targetMuscleEmissive
        .copy(SELECT_EMISSIVE_TEAL)
        .lerp(SELECT_RIM_CYAN, 0.25);
      _targetSheenColor
        .copy(SELECT_RIM_CYAN)
        .lerp(SELECT_RIM_EMERALD, 0.35);
      _targetTendonColor
        .copy(BASE_TENDON_COLOR)
        .lerp(SELECTED_TENDON_COLOR, 0.35);
      _targetTendonEmissive.copy(SELECT_EMISSIVE_TEAL);
    }

    const baseEmissiveIntensity = isSelected
      ? 0.48 + pulse * 0.22
      : wholeSystemSelected
        ? 0.22 + pulse * 0.08
        : 0.12 + pulse * 0.03;

    const baseRimStrength = isSelected
      ? 1.35 + pulse * 0.42
      : wholeSystemSelected
        ? 0.55 + pulse * 0.16
        : 0.16 + pulse * 0.04;

    const targetEmissiveIntensity = Math.min(
      1.15,
      baseEmissiveIntensity + metabolicEmissiveAdd,
    );
    const targetRimStrength = Math.min(2.1, baseRimStrength + metabolicRimAdd);
    const targetTendonEmissiveIntensity = Math.min(
      0.72,
      (isSelected
        ? 0.36 + pulse * 0.16
        : wholeSystemSelected
          ? 0.15 + pulse * 0.06
          : 0.07) +
        (fat * 0.18 + rec * 0.16),
    );

    matSet.muscleMat.emissiveIntensity =
      safeDt > 0
        ? THREE.MathUtils.damp(
            matSet.muscleMat.emissiveIntensity,
            targetEmissiveIntensity,
            9.0,
            safeDt,
          )
        : targetEmissiveIntensity;
    matSet.muscleMat.color.lerp(SCRATCH_COLOR, blend);
    matSet.muscleMat.emissive.lerp(_targetMuscleEmissive, blend);
    matSet.muscleMat.sheenColor.lerp(_targetSheenColor, blend);

    matSet.rimUniforms.uMuscleRimColor.value.lerp(_targetRimColor, blend);
    matSet.rimUniforms.uMuscleRimStrength.value =
      safeDt > 0
        ? THREE.MathUtils.damp(
            matSet.rimUniforms.uMuscleRimStrength.value,
            targetRimStrength,
            9.0,
            safeDt,
          )
        : targetRimStrength;

    matSet.tendonMat.emissiveIntensity =
      safeDt > 0
        ? THREE.MathUtils.damp(
            matSet.tendonMat.emissiveIntensity,
            targetTendonEmissiveIntensity,
            9.0,
            safeDt,
          )
        : targetTendonEmissiveIntensity;
    matSet.tendonMat.color.lerp(_targetTendonColor, blend);
    matSet.tendonMat.emissive.lerp(_targetTendonEmissive, blend);
  }
}
