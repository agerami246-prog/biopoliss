import * as THREE from 'three';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { freezeStaticTransforms } from '../memoryUtils';

interface IntegumentaryQualityPreset {
  torsoRadialSegments: number;
  torsoHeightSamples: number;
  headRadialSegments: number;
  headHeightSamples: number;
  armRadialSegments: number;
  armLengthSamples: number;
  legRadialSegments: number;
  legLengthSamples: number;
  ringRadialSegments: number;
  ringTubularSegments: number;
  haloSegments: number;
  floorTextureSize: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, IntegumentaryQualityPreset> = {
  low: {
    torsoRadialSegments: 22,
    torsoHeightSamples: 26,
    headRadialSegments: 20,
    headHeightSamples: 18,
    armRadialSegments: 14,
    armLengthSamples: 22,
    legRadialSegments: 16,
    legLengthSamples: 26,
    ringRadialSegments: 8,
    ringTubularSegments: 44,
    haloSegments: 28,
    floorTextureSize: 256,
  },
  medium: {
    torsoRadialSegments: 38,
    torsoHeightSamples: 42,
    headRadialSegments: 30,
    headHeightSamples: 26,
    armRadialSegments: 20,
    armLengthSamples: 34,
    legRadialSegments: 22,
    legLengthSamples: 40,
    ringRadialSegments: 12,
    ringTubularSegments: 72,
    haloSegments: 48,
    floorTextureSize: 512,
  },
  high: {
    torsoRadialSegments: 54,
    torsoHeightSamples: 56,
    headRadialSegments: 42,
    headHeightSamples: 36,
    armRadialSegments: 28,
    armLengthSamples: 46,
    legRadialSegments: 30,
    legLengthSamples: 54,
    ringRadialSegments: 16,
    ringTubularSegments: 108,
    haloSegments: 64,
    floorTextureSize: 512,
  },
};

interface SexAnatomySpec {
  // Unified Torso + Neck seamless profile (pelvis base -> waist -> chest -> shoulders -> neck top)
  torsoBaseY: number;
  torsoNeckTotalHeight: number;
  torsoNeckSplitT: number; // normalized t where trapezius transitions into cylindrical neck
  torsoProfile: Array<[number, number]>; // [radius, normalizedHeight 0..1]
  // Head / Cranium + Jaw
  headBaseY: number;
  headHeight: number;
  headWidthScale: number;
  headDepthScale: number;
  jawFullness: number;
  // Continuous Arm (shoulder socket -> biceps -> elbow -> forearm -> wrist -> hand)
  shoulderX: number;
  shoulderY: number;
  shoulderZ: number;
  armAbduction: number;
  upperArmLength: number;
  forearmLength: number;
  handLength: number;
  upperArmTopR: number;
  upperArmMidR: number;
  elbowR: number;
  forearmPeakR: number;
  wristR: number;
  palmHalfW: number;
  palmHalfD: number;
  // Continuous Leg + Foot (hip socket -> thigh -> knee -> calf -> ankle -> heel/arch/toes)
  hipSocketX: number;
  hipSocketY: number;
  kneeX: number;
  kneeY: number;
  ankleX: number;
  ankleY: number;
  thighTopR: number;
  thighMidR: number;
  kneeR: number;
  calfPeakR: number;
  ankleR: number;
  footLength: number;
  footHalfW: number;
  footHeight: number;
  // Holographic Fresnel palette
  skinBaseHex: number;
  skinEmissiveHex: number;
  skinRimHex: number;
  skinSheenHex: number;
  floorPrimaryHex: number;
  floorSecondaryHex: number;
}

const MALE_SPEC: SexAnatomySpec = {
  torsoBaseY: 0.772,
  torsoNeckTotalHeight: 0.806, // reaches y = 1.578 cleanly inside head/jaw base
  torsoNeckSplitT: 0.835,
  // Continuous pelvis -> athletic waist -> broad chest/shoulders -> muscular trapezius -> neck
  torsoProfile: [
    [0.012, 0.0],
    [0.132, 0.04],
    [0.162, 0.12], // squared athletic pelvis
    [0.156, 0.22], // iliac crest
    [0.146, 0.33], // athletic waist
    [0.165, 0.46], // lower ribcage / lats
    [0.198, 0.6], // broad pectoral chest
    [0.228, 0.72], // broad male shoulder shelf
    [0.172, 0.79], // upper deltoid / acromion slope
    [0.095, 0.84], // muscular trapezius sweep
    [0.064, 0.885], // neck base
    [0.056, 0.945], // mid neck
    [0.058, 0.985], // sub-cranial neck top
    [0.048, 1.0], // tucked smoothly inside skull base
  ],
  headBaseY: 1.545,
  headHeight: 0.242,
  headWidthScale: 0.96,
  headDepthScale: 1.09,
  jawFullness: 0.088,
  shoulderX: 0.214,
  shoulderY: 1.375,
  shoulderZ: -0.008,
  armAbduction: 0.145,
  upperArmLength: 0.285,
  forearmLength: 0.26,
  handLength: 0.152,
  upperArmTopR: 0.056,
  upperArmMidR: 0.048,
  elbowR: 0.039,
  forearmPeakR: 0.042,
  wristR: 0.025,
  palmHalfW: 0.024,
  palmHalfD: 0.041,
  hipSocketX: 0.098,
  hipSocketY: 0.855,
  kneeX: 0.102,
  kneeY: 0.475,
  ankleX: 0.104,
  ankleY: 0.082,
  thighTopR: 0.084,
  thighMidR: 0.072,
  kneeR: 0.05,
  calfPeakR: 0.056,
  ankleR: 0.033,
  footLength: 0.178,
  footHalfW: 0.042,
  footHeight: 0.048,
  skinBaseHex: 0x38bdf8,
  skinEmissiveHex: 0x0891b2,
  skinRimHex: 0x67e8f9,
  skinSheenHex: 0xa5f3fc,
  floorPrimaryHex: 0x22d3ee,
  floorSecondaryHex: 0x10b981,
};

const FEMALE_SPEC: SexAnatomySpec = {
  torsoBaseY: 0.768,
  torsoNeckTotalHeight: 0.758, // reaches y = 1.526 cleanly inside head/jaw base
  torsoNeckSplitT: 0.825,
  // Continuous wider sculpted hips -> tapered hourglass waist -> thoracic contour -> graceful shoulders -> slender neck
  torsoProfile: [
    [0.012, 0.0],
    [0.146, 0.04],
    [0.186, 0.13], // sculpted wider female hips/pelvis
    [0.168, 0.23], // iliac flare tapering inward
    [0.114, 0.35], // sculpted hourglass waist
    [0.138, 0.48], // narrow ribcage under-bust
    [0.16, 0.61], // anatomical thoracic contour
    [0.176, 0.72], // narrower, softer shoulders
    [0.128, 0.785], // graceful shoulder/clavicle slope
    [0.074, 0.835], // slender trapezius sweep
    [0.052, 0.885], // slender neck base
    [0.045, 0.945], // mid neck
    [0.048, 0.985], // sub-cranial neck top
    [0.04, 1.0], // tucked smoothly inside skull base
  ],
  headBaseY: 1.495,
  headHeight: 0.228,
  headWidthScale: 0.91,
  headDepthScale: 1.06,
  jawFullness: 0.077,
  shoulderX: 0.172,
  shoulderY: 1.335,
  shoulderZ: -0.008,
  armAbduction: 0.185,
  upperArmLength: 0.265,
  forearmLength: 0.242,
  handLength: 0.136,
  upperArmTopR: 0.045,
  upperArmMidR: 0.037,
  elbowR: 0.031,
  forearmPeakR: 0.033,
  wristR: 0.02,
  palmHalfW: 0.02,
  palmHalfD: 0.035,
  hipSocketX: 0.114,
  hipSocketY: 0.845,
  kneeX: 0.094,
  kneeY: 0.468,
  ankleX: 0.092,
  ankleY: 0.078,
  thighTopR: 0.083,
  thighMidR: 0.068,
  kneeR: 0.044,
  calfPeakR: 0.049,
  ankleR: 0.028,
  footLength: 0.156,
  footHalfW: 0.036,
  footHeight: 0.042,
  skinBaseHex: 0xd88cff,
  skinEmissiveHex: 0xa21caf,
  skinRimHex: 0xf472b6,
  skinSheenHex: 0x67e8f9,
  floorPrimaryHex: 0xe879f9,
  floorSecondaryHex: 0x22d3ee,
};

interface IntegumentaryModuleRefs {
  elapsed: number;
  torsoMesh: THREE.Mesh;
  leftShoulderPivot: THREE.Group;
  rightShoulderPivot: THREE.Group;
  baseArmAbduction: number;
  skinPrimaryMat: THREE.MeshPhysicalMaterial;
  innerRingMat: THREE.MeshBasicMaterial;
  outerRingMat: THREE.MeshBasicMaterial;
  pulseHalo: THREE.Mesh;
  pulseHaloMat: THREE.MeshBasicMaterial;
  floorDisc: THREE.Mesh;
}

function gaussian(x: number, mean: number, sigma: number): number {
  const d = (x - mean) / sigma;
  return Math.exp(-0.5 * d * d);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Custom Fresnel Rim-Glow Holographic Skin Material.
 * - Uses `depthWrite: false`, `transparent: true`, `side: THREE.FrontSide`
 * - Reads per-vertex `aSeamFade` attribute (0 inside socket intersections -> 1 on outer body)
 *   so shoulder, hip, and neck junctions NEVER brighten or show overlapping circles.
 * - Keeps interior translucent and razor-clear while illuminating the anatomical silhouette rim,
 *   obeying `<LayerManager />` opacity slider and LOD cross-fade seamlessly via `diffuseColor.a`.
 */
function createHolographicFresnelSkinMaterial(options: {
  colorHex: number;
  emissiveHex: number;
  rimHex: number;
  sheenHex: number;
  baseOpacity: number;
  emissiveIntensity: number;
  fresnelPower: number;
  rimStrength: number;
}): THREE.MeshPhysicalMaterial {
  const material = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(options.colorHex),
    emissive: new THREE.Color(options.emissiveHex),
    emissiveIntensity: options.emissiveIntensity,
    roughness: 0.22,
    metalness: 0.04,
    clearcoat: 0.9,
    clearcoatRoughness: 0.16,
    sheen: 0.85,
    sheenRoughness: 0.3,
    sheenColor: new THREE.Color(options.sheenHex),
    iridescence: 0.4,
    iridescenceIOR: 1.32,
    iridescenceThicknessRange: [180, 420],
    transparent: true,
    opacity: options.baseOpacity,
    depthWrite: false,
    side: THREE.FrontSide,
  });

  const timeUniform = { value: 0 };

  material.userData = {
    lodBaseOpacity: options.baseOpacity,
    bioRimColor: new THREE.Color(options.rimHex),
    bioFresnelPower: options.fresnelPower,
    bioRimStrength: options.rimStrength,
    bioTimeUniform: timeUniform,
  };

  material.customProgramCacheKey = () => 'biopolis-holo-skin-fresnel-v2';

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uBioRimColor = { value: material.userData.bioRimColor };
    shader.uniforms.uBioFresnelPower = { value: material.userData.bioFresnelPower };
    shader.uniforms.uBioRimStrength = { value: material.userData.bioRimStrength };
    shader.uniforms.uBioTime = timeUniform;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute float aSeamFade;
        varying float vSeamFade;
        varying float vBioWorldY;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vSeamFade = aSeamFade;
        vec4 bioWorldPos = modelMatrix * vec4(transformed, 1.0);
        vBioWorldY = bioWorldPos.y;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform vec3 uBioRimColor;
        uniform float uBioFresnelPower;
        uniform float uBioRimStrength;
        uniform float uBioTime;
        varying float vSeamFade;
        varying float vBioWorldY;`,
      )
      .replace(
        '#include <opaque_fragment>',
        `float bioNdotV = saturate(dot(normalize(geometryNormal), normalize(geometryViewDir)));
        float bioRim = pow(1.0 - bioNdotV, uBioFresnelPower);
        float bioSoftRim = pow(1.0 - bioNdotV, 1.35);
        float bioScan = 0.94 + 0.06 * sin(vBioWorldY * 95.0 - uBioTime * 1.8);
        float seamMask = smoothstep(0.0, 1.0, vSeamFade);
        outgoingLight += uBioRimColor * (bioRim * uBioRimStrength * bioScan) * seamMask;
        float holoAlpha = (0.14 + 0.24 * bioSoftRim + 0.72 * bioRim) * seamMask;
        diffuseColor.a = saturate(diffuseColor.a * holoAlpha);
        #include <opaque_fragment>`,
      );
  };

  return material;
}

/**
 * Generates ONE continuous, smoothly sculpted LatheGeometry for the entire
 * Pelvis -> Waist -> Chest -> Shoulders -> Trapezius -> Neck contour,
 * adapting seamlessly for `male` vs `female` anatomy with zero collar seams.
 */
function createSeamlessTorsoNeckGeometry(
  spec: SexAnatomySpec,
  preset: IntegumentaryQualityPreset,
  sex: AnatomySex,
): THREE.LatheGeometry {
  const totalH = spec.torsoNeckTotalHeight;
  const splitT = spec.torsoNeckSplitT;
  const controlPts = spec.torsoProfile.map(
    ([r, t]) => new THREE.Vector2(r, t * totalH),
  );
  const spline = new THREE.SplineCurve(controlPts);
  const sampled = spline.getPoints(preset.torsoHeightSamples);
  sampled[0].x = Math.max(0.008, sampled[0].x);
  sampled[sampled.length - 1].x = Math.max(0.036, sampled[sampled.length - 1].x);

  const geo = new THREE.LatheGeometry(sampled, preset.torsoRadialSegments);
  const pos = geo.attributes.position;
  const seamFade = new Float32Array(pos.count);
  const isFemale = sex === 'female';

  for (let i = 0; i < pos.count; i += 1) {
    const x0 = pos.getX(i);
    const y0 = pos.getY(i);
    const z0 = pos.getZ(i);

    const r = Math.hypot(x0, z0);
    const t = clamp01(y0 / totalH);

    // Smoothly feather the very top neck lip tucked inside the skull base and bottom perineal pole
    const topFade = 1 - smoothstep(0.955, 1.0, t);
    const bottomFade = smoothstep(0.0, 0.032, t);
    seamFade[i] = topFade * bottomFade;

    if (r < 1e-5) continue;

    const nx = x0 / r; // Lateral (-1 right, +1 left)
    const nz = z0 / r; // Anterior (+1 front), Posterior (-1 back)
    // Normalized torso coordinate tTorso in [0..1] up to shoulder/neck split
    const tTorso = clamp01(t / splitT);
    const neckBlend = smoothstep(splitT - 0.04, splitT + 0.06, t);

    // 1. Natural antero-posterior elliptical flattening (smooth transition into oval neck)
    let torsoDepthRatio = isFemale ? 0.65 : 0.66;
    if (tTorso < 0.36) {
      torsoDepthRatio = lerp(
        isFemale ? 0.66 : 0.67,
        isFemale ? 0.72 : 0.69,
        tTorso / 0.36,
      );
    } else if (tTorso < 0.74) {
      torsoDepthRatio = lerp(
        isFemale ? 0.72 : 0.69,
        isFemale ? 0.65 : 0.66,
        (tTorso - 0.36) / 0.38,
      );
    } else {
      torsoDepthRatio = lerp(
        isFemale ? 0.65 : 0.66,
        isFemale ? 0.56 : 0.55,
        (tTorso - 0.74) / 0.26,
      );
    }
    const depthRatio = lerp(torsoDepthRatio, 1.06, neckBlend);

    let x = x0 * lerp(1.0, 0.95, neckBlend);
    let y = y0;
    let z = z0 * depthRatio;

    // 2. Natural spinal S-curve (lumbar lordosis + thoracic kyphosis + slight cervical forward shift)
    const spineCurveZ =
      Math.sin((tTorso - 0.16) * Math.PI * 1.85) *
      (isFemale ? 0.014 : 0.011) *
      (1 - neckBlend * 0.75);
    const neckOffsetZ = lerp(0, -0.004, neckBlend);
    z += spineCurveZ + neckOffsetZ;

    // 3. Subtle posterior spinal furrow & anterior sternal/clavicular midline contour
    const midlineMask = gaussian(nx, 0, 0.16) * (1 - neckBlend);
    if (nz < 0) {
      const backEnvelope =
        smoothstep(0.16, 0.3, tTorso) * (1 - smoothstep(0.84, 0.96, tTorso));
      z += -nz * midlineMask * backEnvelope * 0.011;
    } else {
      const sternumEnvelope =
        smoothstep(0.28, 0.44, tTorso) * (1 - smoothstep(0.84, 0.95, tTorso));
      z -= nz * midlineMask * sternumEnvelope * (isFemale ? 0.012 : 0.008);

      // Subtle suprasternal notch & collarbone ridge just below neck base
      const clavicleBand = gaussian(t, splitT - 0.045, 0.025) * (1 - neckBlend * 0.5);
      const clavicleRidge = gaussian(Math.abs(nx), 0.45, 0.25) * Math.pow(nz, 1.4);
      z += clavicleRidge * clavicleBand * 0.0065;
    }

    // 4. Anatomical chest / pectoral contour (anterior surface, nz > 0)
    if (nz > 0 && neckBlend < 0.95) {
      const frontWeight = Math.pow(nz, 1.35) * (1 - neckBlend);
      if (isFemale) {
        const bilateralPeak =
          gaussian(Math.abs(nx), 0.44, 0.27) *
          (1 - 0.55 * gaussian(nx, 0, 0.14));
        const verticalProfile =
          gaussian(tTorso, 0.67, 0.09) + 0.35 * gaussian(tTorso, 0.74, 0.075);
        z += 0.044 * bilateralPeak * verticalProfile * frontWeight;
        y -= 0.007 * bilateralPeak * gaussian(tTorso, 0.62, 0.055) * frontWeight;
      } else {
        const pecLateral =
          gaussian(Math.abs(nx), 0.42, 0.34) *
          (1 - 0.32 * gaussian(nx, 0, 0.11));
        const pecVertical = gaussian(tTorso, 0.72, 0.095);
        z += 0.021 * pecLateral * pecVertical * frontWeight;
      }
    }

    // 5. Sculpted gluteal contour & lumbar hollow (posterior surface, nz < 0)
    if (nz < 0 && neckBlend < 0.95) {
      const backWeight = Math.pow(-nz, 1.3) * (1 - neckBlend);
      const gluteLateral = gaussian(Math.abs(nx), 0.42, 0.32);
      const gluteVertical = gaussian(tTorso, 0.14, 0.09);
      z -= (isFemale ? 0.036 : 0.022) * gluteLateral * gluteVertical * backWeight;

      const lumbarVertical = gaussian(tTorso, 0.39, 0.095);
      z += (isFemale ? 0.015 : 0.008) * lumbarVertical * backWeight;

      // Subtle scapular shoulder-blade fullness on upper back
      const scapulaLat = gaussian(Math.abs(nx), 0.48, 0.24);
      const scapulaVert = gaussian(tTorso, 0.76, 0.09);
      z -= 0.008 * scapulaLat * scapulaVert * backWeight;
    }

    // 6. Sculpted lateral shoulder cap taper & female iliac hip flare
    const lateralWeight = Math.pow(Math.abs(nx), 1.6);
    if (isFemale) {
      const hipFlare = gaussian(tTorso, 0.15, 0.095) * lateralWeight;
      x += Math.sign(x) * 0.008 * hipFlare;
    }

    // Gentle sternocleidomastoid taper along the neck
    if (neckBlend > 0.05 && nz > 0) {
      const scm =
        gaussian(Math.abs(nx), 0.42, 0.22) *
        gaussian(t, splitT + 0.075, 0.055) *
        neckBlend *
        Math.pow(nz, 1.2);
      z += 0.0032 * scm;
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.setAttribute('aSeamFade', new THREE.BufferAttribute(seamFade, 1));
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Generates a sleek anatomical head/cranium + jaw/chin silhouette LatheGeometry
 * with subtle brow, cheekbone, nose-bridge, occiput, and sex-differentiated jaw contours.
 */
function createSculptedHeadGeometry(
  spec: SexAnatomySpec,
  preset: IntegumentaryQualityPreset,
  sex: AnatomySex,
): THREE.LatheGeometry {
  const h = spec.headHeight;
  const jaw = spec.jawFullness;
  const isMale = sex === 'male';

  const controlPts = [
    new THREE.Vector2(0.008, 0.0),
    new THREE.Vector2(jaw * 0.56, h * 0.045), // chin apex
    new THREE.Vector2(jaw * 0.92, h * 0.16), // lower mandible
    new THREE.Vector2(jaw * 1.04, h * 0.3), // jaw angle
    new THREE.Vector2(jaw * 1.13, h * 0.48), // zygomatic cheekbones
    new THREE.Vector2(jaw * 1.18, h * 0.68), // parietal cranium widest point
    new THREE.Vector2(jaw * 1.0, h * 0.86), // upper frontal/parietal dome
    new THREE.Vector2(jaw * 0.55, h * 0.96), // crown curve
    new THREE.Vector2(0.006, h), // vertex apex
  ];

  const spline = new THREE.SplineCurve(controlPts);
  const sampled = spline.getPoints(preset.headHeightSamples);
  sampled[0].x = 0.005;
  sampled[sampled.length - 1].x = 0.005;

  const geo = new THREE.LatheGeometry(sampled, preset.headRadialSegments);
  const pos = geo.attributes.position;
  const seamFade = new Float32Array(pos.count);

  for (let i = 0; i < pos.count; i += 1) {
    let x = pos.getX(i) * spec.headWidthScale;
    let y = pos.getY(i);
    let z = pos.getZ(i) * spec.headDepthScale;

    const r = Math.hypot(x, z);
    const t = clamp01(y / h);

    // Keep jawline/chin crisp, only gently feather the inner bottom pole where neck meets skull base
    if (r > 1e-5) {
      const nx = x / r;
      const nz = z / r;
      const underNeckMask = smoothstep(0.0, 0.08, t) + smoothstep(0.15, 0.55, nz);
      seamFade[i] = clamp01(underNeckMask);

      // Forward facial plane: subtle chin, nose bridge/tip, supraorbital brow, recessed eye-socket plane
      if (nz > 0) {
        const frontPow = Math.pow(nz, 1.5);
        const midline = gaussian(nx, 0, 0.22);

        // Sculpted chin projection
        const chinForward =
          gaussian(t, 0.12, 0.085) * (isMale ? 0.015 : 0.01) * Math.pow(nz, 1.6);
        // Subtle lower jaw / mandibular angle definition
        const jawAngle =
          gaussian(t, 0.24, 0.09) *
          gaussian(Math.abs(nx), 0.72, 0.22) *
          (isMale ? 0.0085 : 0.003);
        x += Math.sign(x) * jawAngle;

        // Subtle nasal ridge & tip silhouette (clean holographic medical look)
        const noseProfile =
          (gaussian(t, 0.43, 0.065) * 0.014 + gaussian(t, 0.52, 0.07) * 0.007) *
          gaussian(nx, 0, 0.14) *
          Math.pow(nz, 2.2);

        // Subtle orbital indentation just beneath brow
        const orbitRecess =
          gaussian(t, 0.54, 0.055) *
          gaussian(Math.abs(nx), 0.36, 0.18) *
          0.0055 *
          frontPow;

        // Supraorbital brow ridge
        const browForward =
          gaussian(t, 0.62, 0.065) * (isMale ? 0.009 : 0.0035) * frontPow;

        // Subtle lips contour
        const lipHint =
          gaussian(t, 0.26, 0.04) * midline * 0.005 * Math.pow(nz, 2.0);

        z += chinForward + noseProfile + browForward + lipHint - orbitRecess;
      } else {
        // Cranial occiput fullness & slight nuchal hollow at back of skull
        const occiput = gaussian(t, 0.55, 0.22) * 0.019;
        const nuchalHollow = gaussian(t, 0.14, 0.1) * 0.011;
        z -= (occiput - nuchalHollow) * Math.pow(-nz, 1.3);
      }

      // Subtle temporal flattening on sides of cranium and delicate female chin taper
      const templeFlat =
        gaussian(t, 0.6, 0.14) * Math.pow(Math.abs(nx), 2.2) * 0.004;
      x -= Math.sign(x) * templeFlat;

      if (!isMale) {
        const jawTaper = gaussian(t, 0.16, 0.12);
        x *= 1 - 0.085 * jawTaper;
      }

      // Slight cranial lift in back (natural anatomical head posture)
      y += -nz * gaussian(t, 0.22, 0.15) * 0.006;
    } else {
      seamFade[i] = t < 0.5 ? 0.0 : 1.0;
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.setAttribute('aSeamFade', new THREE.BufferAttribute(seamFade, 1));
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

interface LoftRingSample {
  center: THREE.Vector3;
  rx: number; // lateral half-width along Right axis
  rz: number; // antero-posterior half-depth along Forward axis
  seamFade: number; // 0 inside torso socket -> 1 outside
  anteriorBulge?: number;
  posteriorBulge?: number;
  lateralBulge?: number; // signed: pushes along +side * Right
  thumbSculpt?: number; // subtle integrated thumb silhouette on hand
  soleFlatten?: number; // 0..1 flattens the bottom sole of the foot
}

/**
 * Builds a single continuous, watertight lofted BufferGeometry from ordered
 * anatomical cross-section rings using a twist-free parallel-transport (Bishop) frame.
 * Zero joint-overlap spheres, zero internal intersections, outward normals guaranteed.
 */
function buildContinuousLoftedLimb(
  rings: LoftRingSample[],
  radialSegments: number,
  side: -1 | 1,
): THREE.BufferGeometry {
  const ringCount = rings.length;
  const cols = radialSegments + 1;
  const vertCount = ringCount * cols;

  const positions = new Float32Array(vertCount * 3);
  const seamFades = new Float32Array(vertCount);
  const uvs = new Float32Array(vertCount * 2);

  // Compute smooth unit tangents along the centerline
  const tangents: THREE.Vector3[] = [];
  for (let i = 0; i < ringCount; i += 1) {
    const prev = rings[Math.max(0, i - 1)].center;
    const next = rings[Math.min(ringCount - 1, i + 1)].center;
    const t = new THREE.Vector3().subVectors(next, prev);
    if (t.lengthSq() < 1e-10) {
      t.set(0, -1, 0);
    } else {
      t.normalize();
    }
    tangents.push(t);
  }

  // Parallel-transport orthonormal frame (Right ~ +X, Forward = cross(T, Right) ~ +Z/+Y)
  const rights: THREE.Vector3[] = [];
  const forwards: THREE.Vector3[] = [];

  const r0 = new THREE.Vector3(1, 0, 0);
  r0.addScaledVector(tangents[0], -r0.dot(tangents[0])).normalize();
  const f0 = new THREE.Vector3().crossVectors(tangents[0], r0).normalize();
  rights.push(r0);
  forwards.push(f0);

  const rotAxis = new THREE.Vector3();
  const quat = new THREE.Quaternion();

  for (let i = 1; i < ringCount; i += 1) {
    const tPrev = tangents[i - 1];
    const tCurr = tangents[i];
    const prevR = rights[i - 1];

    rotAxis.crossVectors(tPrev, tCurr);
    const sinA = rotAxis.length();
    const cosA = THREE.MathUtils.clamp(tPrev.dot(tCurr), -1, 1);

    const nextR = prevR.clone();
    if (sinA > 1e-6) {
      rotAxis.divideScalar(sinA);
      const angle = Math.atan2(sinA, cosA);
      quat.setFromAxisAngle(rotAxis, angle);
      nextR.applyQuaternion(quat);
    }
    // Re-orthogonalize cleanly
    nextR.addScaledVector(tCurr, -nextR.dot(tCurr)).normalize();
    const nextF = new THREE.Vector3().crossVectors(tCurr, nextR).normalize();

    rights.push(nextR);
    forwards.push(nextF);
  }

  const p = new THREE.Vector3();

  for (let i = 0; i < ringCount; i += 1) {
    const ring = rings[i];
    const R = rights[i];
    const F = forwards[i];
    const vCoord = i / (ringCount - 1);

    for (let j = 0; j <= radialSegments; j += 1) {
      const uCoord = j / radialSegments;
      const theta = uCoord * Math.PI * 2;
      const ct = Math.cos(theta);
      const st = Math.sin(theta);

      let lx = ring.rx * ct;
      let lz = ring.rz * st;

      // Anatomical anterior / posterior / lateral muscle contours
      if (ring.anteriorBulge && st > 0) {
        lz += ring.anteriorBulge * Math.pow(st, 1.4);
      }
      if (ring.posteriorBulge && st < 0) {
        lz -= ring.posteriorBulge * Math.pow(-st, 1.4);
      }
      if (ring.lateralBulge && side * ct > 0) {
        lx += side * ring.lateralBulge * Math.pow(side * ct, 1.4);
      }

      // Integrated anatomical thumb contour on anterior-radial palm edge
      if (ring.thumbSculpt && ring.thumbSculpt > 0) {
        // Anterior (+st) and slightly medial (-side * ct) thumb flare
        const thumbDir = clamp01(st * 0.85 - side * ct * 0.52);
        const thumbBump = Math.pow(thumbDir, 3.2) * ring.thumbSculpt;
        lz += thumbBump * 0.85;
        lx -= side * thumbBump * 0.45;
      }

      // Flatten sole of foot smoothly where st < 0 (bottom of Forward vector when T points +Z)
      if (ring.soleFlatten && ring.soleFlatten > 0 && st < 0) {
        const flatTarget = -ring.rz * 0.58;
        lz = lerp(lz, Math.max(lz, flatTarget), ring.soleFlatten);
      }

      p.copy(ring.center).addScaledVector(R, lx).addScaledVector(F, lz);

      const idx = i * cols + j;
      positions[idx * 3] = p.x;
      positions[idx * 3 + 1] = p.y;
      positions[idx * 3 + 2] = p.z;
      seamFades[idx] = ring.seamFade;
      uvs[idx * 2] = uCoord;
      uvs[idx * 2 + 1] = vCoord;
    }
  }

  const indices: number[] = [];
  for (let i = 0; i < ringCount - 1; i += 1) {
    for (let j = 0; j < radialSegments; j += 1) {
      const a = i * cols + j;
      const b = a + 1;
      const c = (i + 1) * cols + j;
      const d = c + 1;
      // Verified outward-facing winding: cross(b - a, c - a) = cross(+dP/dtheta, +dP/di) = +Outward
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('aSeamFade', new THREE.BufferAttribute(seamFades, 1));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Builds ONE seamless continuous Arm + Hand hologram mesh in shoulder-pivot local space
 * (zero deltoid sphere, zero elbow sphere, zero wrist sphere, zero detached palm).
 * Proximal socket lip feathers smoothly via `aSeamFade` inside the torso shoulder curve.
 */
function createSeamlessArmGeometry(
  spec: SexAnatomySpec,
  preset: IntegumentaryQualityPreset,
  sex: AnatomySex,
  side: -1 | 1,
): THREE.BufferGeometry {
  const isMale = sex === 'male';
  const uLen = spec.upperArmLength;
  const fLen = spec.forearmLength;
  const hLen = spec.handLength;

  // Build exact anatomical centerline matching skeletalAppendicular & muscularMacro elbow/wrist angles
  const elbowMatrix = new THREE.Matrix4()
    .makeTranslation(0, -uLen, 0)
    .multiply(new THREE.Matrix4().makeRotationX(-0.14))
    .multiply(new THREE.Matrix4().makeRotationZ(-side * 0.055));

  const wristLocal = new THREE.Vector3(0, -fLen, 0).applyMatrix4(elbowMatrix);
  const handMidLocal = new THREE.Vector3(-side * 0.004, -fLen - hLen * 0.48, 0.005).applyMatrix4(
    elbowMatrix,
  );
  const handTipLocal = new THREE.Vector3(-side * 0.008, -fLen - hLen, 0.008).applyMatrix4(
    elbowMatrix,
  );

  const armCurve = new THREE.CatmullRomCurve3(
    [
      // Slightly tucked medially-superiorly inside the torso shoulder socket for a seamless union
      new THREE.Vector3(-side * 0.022, 0.018, 0.002),
      new THREE.Vector3(-side * 0.004, -0.012, 0.001),
      new THREE.Vector3(0, -uLen * 0.45, 0.003),
      new THREE.Vector3(0, -uLen * 0.88, -0.001),
      new THREE.Vector3(0, -uLen, 0),
      new THREE.Vector3(0, -fLen * 0.42, 0.002).applyMatrix4(elbowMatrix),
      wristLocal,
      handMidLocal,
      handTipLocal,
    ],
    false,
    'centripetal',
    0.5,
  );

  const totalLen = uLen + fLen + hLen + 0.028;
  const elbowT = (uLen + 0.025) / totalLen;
  const wristT = (uLen + fLen + 0.025) / totalLen;

  const samples = preset.armLengthSamples;
  const rings: LoftRingSample[] = [];

  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples;
    const center = armCurve.getPointAt(t);

    let rx = spec.upperArmMidR;
    let rz = spec.upperArmMidR;
    let anteriorBulge = 0;
    let posteriorBulge = 0;
    let lateralBulge = 0;
    let thumbSculpt = 0;

    if (t < elbowT) {
      // Shoulder deltoid cap -> biceps/triceps -> smooth elbow taper
      const u = t / elbowT;
      const deltoidFull = gaussian(u, 0.14, 0.16) * (isMale ? 0.008 : 0.004);
      const baseR = lerp(spec.upperArmTopR, spec.elbowR, smoothstep(0.08, 1.0, u));
      rx = baseR * 0.94 + deltoidFull * 0.6;
      rz = baseR * 1.04 + deltoidFull * 0.5;
      lateralBulge = deltoidFull;
      anteriorBulge = gaussian(u, 0.48, 0.22) * (isMale ? 0.0075 : 0.0035);
      posteriorBulge = gaussian(u, 0.42, 0.2) * (isMale ? 0.006 : 0.003);
    } else if (t < wristT) {
      // Smooth anatomical elbow -> forearm brachioradialis -> slender oval wrist
      const u = (t - elbowT) / (wristT - elbowT);
      const peak = gaussian(u, 0.24, 0.24);
      const baseR = lerp(spec.elbowR, spec.wristR, smoothstep(0.0, 1.0, u));
      rx = baseR * lerp(0.95, 0.78, u) + (spec.forearmPeakR - spec.elbowR) * peak * 0.65;
      rz = baseR * lerp(1.04, 1.15, u) + (spec.forearmPeakR - spec.elbowR) * peak * 0.9;
      anteriorBulge = gaussian(u, 0.26, 0.2) * (isMale ? 0.005 : 0.0025);
    } else {
      // Wrist -> sculpted flattened anatomical palm + integrated thumb silhouette -> tapered fingers
      const u = (t - wristT) / (1 - wristT);
      const palmEnvelope = Math.sin(clamp01(u) * Math.PI);
      const tipTaper = 1 - smoothstep(0.55, 1.0, u);
      const capEnd = 1 - smoothstep(0.92, 1.0, u);

      rx = lerp(spec.wristR * 0.78, spec.palmHalfW * 0.85, smoothstep(0.0, 0.32, u)) *
        lerp(1.0, 0.45, smoothstep(0.45, 0.96, u)) *
        Math.max(0.08, capEnd);
      rz =
        (lerp(spec.wristR * 1.15, spec.palmHalfD, smoothstep(0.0, 0.36, u)) *
          (0.65 + 0.35 * palmEnvelope) *
          lerp(1.0, 0.62, 1 - tipTaper)) *
        Math.max(0.08, capEnd);

      // Subtle integrated thumb silhouette along the anterior-radial palm edge
      thumbSculpt = gaussian(u, 0.38, 0.16) * (isMale ? 0.022 : 0.018);
    }

    // Close the distal fingertip cleanly to a rounded apex
    if (i === samples) {
      rx = 0.002;
      rz = 0.002;
    }

    // Smoothly feather the buried proximal shoulder lip so zero seam circle appears!
    const seamFade = smoothstep(0.015, 0.115, t);

    rings.push({
      center,
      rx,
      rz,
      seamFade,
      anteriorBulge,
      posteriorBulge,
      lateralBulge,
      thumbSculpt,
    });
  }

  return buildContinuousLoftedLimb(rings, preset.armRadialSegments, side);
}

/**
 * Builds ONE seamless continuous Leg + Foot hologram mesh in `bodyGroup` space
 * (zero hip sphere, zero knee sphere, zero ankle sphere, zero detached capsule foot).
 * Curves organically from the pelvic hip socket through thigh, knee, calf, ankle,
 * heel, and plantar arch to a grounded forefoot resting flush at `y = 0.0`.
 */
function createSeamlessLegFootGeometry(
  spec: SexAnatomySpec,
  preset: IntegumentaryQualityPreset,
  sex: AnatomySex,
  side: -1 | 1,
): THREE.BufferGeometry {
  const isMale = sex === 'male';

  const hipX = side * spec.hipSocketX;
  const kneeX = side * spec.kneeX;
  const ankleX = side * spec.ankleX;

  // Natural slight outward toe turnout (matches skeletalAppendicular side * 0.08)
  const footTurnX = side * Math.sin(0.08) * spec.footLength;
  const soleCenterY = spec.footHeight * 0.56;

  const legCurve = new THREE.CatmullRomCurve3(
    [
      // Slightly tucked medially-superiorly inside the pelvic hip socket for a seamless union
      new THREE.Vector3(hipX - side * 0.014, spec.hipSocketY + 0.024, -0.004),
      new THREE.Vector3(hipX, spec.hipSocketY - 0.025, 0.0),
      new THREE.Vector3(lerp(hipX, kneeX, 0.48), lerp(spec.hipSocketY, spec.kneeY, 0.48), 0.006),
      new THREE.Vector3(kneeX, spec.kneeY, 0.004),
      new THREE.Vector3(lerp(kneeX, ankleX, 0.35), lerp(spec.kneeY, spec.ankleY, 0.35), -0.008),
      new THREE.Vector3(lerp(kneeX, ankleX, 0.78), lerp(spec.kneeY, spec.ankleY, 0.78), -0.008),
      new THREE.Vector3(ankleX, spec.ankleY, -0.008),
      // Smooth curved ankle -> heel -> midfoot arch -> forefoot -> rounded toes resting flush at y = 0
      new THREE.Vector3(ankleX + footTurnX * 0.16, soleCenterY * 1.18, 0.014),
      new THREE.Vector3(ankleX + footTurnX * 0.55, soleCenterY * 0.96, spec.footLength * 0.48),
      new THREE.Vector3(ankleX + footTurnX * 0.88, soleCenterY * 0.76, spec.footLength * 0.84),
      new THREE.Vector3(ankleX + footTurnX, soleCenterY * 0.58, spec.footLength),
    ],
    false,
    'centripetal',
    0.5,
  );

  // Measure curve landmarks along normalized arc parameter t
  const thighLen = Math.hypot(kneeX - hipX, spec.hipSocketY - spec.kneeY) + 0.025;
  const shinLen = Math.hypot(ankleX - kneeX, spec.kneeY - spec.ankleY);
  const footArcLen = spec.footLength + 0.055;
  const totalLen = thighLen + shinLen + footArcLen;

  const kneeT = thighLen / totalLen;
  const ankleT = (thighLen + shinLen) / totalLen;

  const samples = preset.legLengthSamples;
  const rings: LoftRingSample[] = [];

  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples;
    const center = legCurve.getPointAt(t);

    let rx = spec.thighMidR;
    let rz = spec.thighMidR;
    let anteriorBulge = 0;
    let posteriorBulge = 0;
    let lateralBulge = 0;
    let soleFlatten = 0;

    if (t < kneeT) {
      // Hip socket -> sculpted thigh (quads + hamstrings) -> smooth anatomical knee
      const u = t / kneeT;
      const baseR = lerp(spec.thighTopR, spec.kneeR, smoothstep(0.06, 1.0, u));
      const midThighCurve = gaussian(u, 0.42, 0.26);
      rx = baseR * lerp(1.02, 0.95, u) + (!isMale ? 0.006 : 0.003) * gaussian(u, 0.16, 0.16);
      rz = baseR * lerp(1.0, 0.96, u);
      anteriorBulge =
        midThighCurve * (isMale ? 0.012 : 0.0085) +
        gaussian(u, 0.98, 0.07) * 0.004; // subtle patellar knee contour
      posteriorBulge = gaussian(u, 0.28, 0.22) * (!isMale ? 0.011 : 0.008);
      lateralBulge = gaussian(u, 0.24, 0.18) * (!isMale ? 0.006 : 0.0035);
    } else if (t < ankleT) {
      // Smooth knee -> gastrocnemius calf belly -> slender Achilles / ankle taper
      const u = (t - kneeT) / (ankleT - kneeT);
      const calfBelly = gaussian(u, 0.3, 0.2);
      const baseR = lerp(spec.kneeR * 0.96, spec.ankleR, smoothstep(0.0, 0.96, u));
      rx = baseR * 0.94 + (spec.calfPeakR - baseR) * calfBelly * 0.62;
      rz = baseR * 1.02 + (spec.calfPeakR - baseR) * calfBelly * 0.52;
      posteriorBulge = calfBelly * (isMale ? 0.017 : 0.013);
      anteriorBulge = gaussian(u, 0.02, 0.08) * 0.003; // patellar continuity
    } else {
      // Ankle bend -> rounded heel -> dorsal instep arch -> forefoot & toe box flush on ground
      const u = (t - ankleT) / (1 - ankleT);
      const heelBump = gaussian(u, 0.14, 0.12);
      const instepArch = gaussian(u, 0.36, 0.22);
      const forefootWiden = gaussian(u, 0.72, 0.2);
      const toeTaper = 1 - smoothstep(0.76, 1.0, u);
      const capEnd = 1 - smoothstep(0.93, 1.0, u);

      rx =
        (lerp(spec.ankleR * 0.95, spec.footHalfW, smoothstep(0.0, 0.55, u)) +
          forefootWiden * 0.0065) *
        lerp(1.0, 0.42, 1 - toeTaper) *
        Math.max(0.08, capEnd);

      rz =
        (lerp(spec.ankleR * 1.02, spec.footHeight * 0.55, smoothstep(0.0, 0.62, u)) +
          instepArch * 0.007) *
        lerp(1.0, 0.48, 1 - toeTaper) *
        Math.max(0.08, capEnd);

      posteriorBulge = heelBump * 0.014;
      soleFlatten = smoothstep(0.18, 0.5, u);
    }

    if (i === samples) {
      rx = 0.002;
      rz = 0.002;
    }

    // Smoothly feather the buried proximal hip lip inside the pelvis so zero seam circle appears!
    const seamFade = smoothstep(0.012, 0.105, t);

    rings.push({
      center,
      rx,
      rz,
      seamFade,
      anteriorBulge,
      posteriorBulge,
      lateralBulge,
      soleFlatten,
    });
  }

  return buildContinuousLoftedLimb(rings, preset.legRadialSegments, side);
}

/**
 * Generates a subtle procedural holographic radial floor disc texture
 * with scientific rings & polar tick marks.
 */
function createFloorRingTexture(size: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    const maxR = size * 0.48;
    const scale = size / 512;

    ctx.clearRect(0, 0, size, size);

    const radialGrad = ctx.createRadialGradient(cx, cy, maxR * 0.05, cx, cy, maxR);
    radialGrad.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
    radialGrad.addColorStop(0.42, 'rgba(255, 255, 255, 0.09)');
    radialGrad.addColorStop(0.78, 'rgba(255, 255, 255, 0.03)');
    radialGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = radialGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
    ctx.fill();

    const ringRatios = [0.28, 0.5, 0.72, 0.9];
    ringRatios.forEach((ratio, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * ratio, 0, Math.PI * 2);
      ctx.strokeStyle =
        idx === 2 ? 'rgba(255, 255, 255, 0.46)' : 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = (idx === 2 ? 2.0 : 1.1) * scale;
      ctx.stroke();
    });

    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const major = deg % 45 === 0;
      const r0 = maxR * (major ? 0.76 : 0.81);
      const r1 = maxR * 0.92;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * r0, cy + Math.sin(rad) * r0);
      ctx.lineTo(cx + Math.cos(rad) * r1, cy + Math.sin(rad) * r1);
      ctx.strokeStyle = major
        ? 'rgba(255, 255, 255, 0.42)'
        : 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = (major ? 1.8 : 1.0) * scale;
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Phase 14 + Visual Overhaul Batch 1 — System 1 (Integumentary):
 * Builds a seamless, futuristic holographic 3D human body shell with:
 * - ONE continuous sculpted Pelvis -> Waist -> Chest -> Shoulders -> Neck LatheGeometry
 * - Seamless continuous lofted Arm+Hand and Leg+Foot meshes (zero joint-overlap spheres!)
 * - Clean anatomical cranium + jaw/chin silhouette
 * - Custom Fresnel Rim-Glow Shader (`depthWrite: false`) with per-vertex socket seam feathering
 *   so internal intersections NEVER brighten or show overlapping circles
 * - Static transforms frozen via `freezeStaticTransforms` while obeying `<LayerManager />` opacity.
 */
export function buildIntegumentaryMacro(
  quality: GraphicsQuality,
  sex: AnatomySex,
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];
  const spec = sex === 'male' ? MALE_SPEC : FEMALE_SPEC;

  const rootGroup = new THREE.Group();
  rootGroup.name = `IntegumentaryMacro_${sex}`;
  rootGroup.userData.systemId = 'integumentary';

  // =========================================================================
  // 1. UNIFIED FRESNEL RIM-GLOW HOLOGRAPHIC SKIN MATERIAL
  //    (single shared material eliminates torso-to-limb tone mismatch)
  // =========================================================================
  const skinPrimaryMat = createHolographicFresnelSkinMaterial({
    colorHex: spec.skinBaseHex,
    emissiveHex: spec.skinEmissiveHex,
    rimHex: spec.skinRimHex,
    sheenHex: spec.skinSheenHex,
    baseOpacity: 0.92,
    emissiveIntensity: 0.32,
    fresnelPower: 2.35,
    rimStrength: 1.28,
  });

  // =========================================================================
  // 2. SUBTLE GLOWING HOLOGRAPHIC FLOOR RING BENEATH THE FEET
  // =========================================================================
  const floorGroup = new THREE.Group();
  floorGroup.name = 'IntegumentaryFloorStage';
  rootGroup.add(floorGroup);

  const floorTex = createFloorRingTexture(preset.floorTextureSize);
  const floorDiscGeo = new THREE.PlaneGeometry(2.3, 2.3);
  const floorDiscMat = new THREE.MeshBasicMaterial({
    map: floorTex,
    color: new THREE.Color(spec.floorPrimaryHex),
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  floorDiscMat.userData = { lodBaseOpacity: 0.72 };
  const floorDisc = new THREE.Mesh(floorDiscGeo, floorDiscMat);
  floorDisc.rotation.x = -Math.PI / 2;
  floorDisc.position.y = 0.008;
  floorDisc.renderOrder = 1;
  floorGroup.add(floorDisc);

  const innerRingGeo = new THREE.TorusGeometry(
    0.58,
    0.0085,
    preset.ringRadialSegments,
    preset.ringTubularSegments,
  );
  const innerRingMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(spec.floorPrimaryHex),
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  innerRingMat.userData = { lodBaseOpacity: 0.88 };
  const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
  innerRing.rotation.x = Math.PI / 2;
  innerRing.position.y = 0.014;
  innerRing.renderOrder = 1;
  floorGroup.add(innerRing);

  const outerRingGeo = new THREE.TorusGeometry(
    0.96,
    0.0045,
    Math.max(6, preset.ringRadialSegments - 2),
    preset.ringTubularSegments,
  );
  const outerRingMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(spec.floorSecondaryHex),
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  outerRingMat.userData = { lodBaseOpacity: 0.56 };
  const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
  outerRing.rotation.x = Math.PI / 2;
  outerRing.position.y = 0.01;
  outerRing.renderOrder = 1;
  floorGroup.add(outerRing);

  const pulseHaloGeo = new THREE.RingGeometry(0.32, 0.56, preset.haloSegments);
  const pulseHaloMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(spec.floorPrimaryHex),
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  pulseHaloMat.userData = { lodBaseOpacity: 0.34 };
  const pulseHalo = new THREE.Mesh(pulseHaloGeo, pulseHaloMat);
  pulseHalo.rotation.x = -Math.PI / 2;
  pulseHalo.position.y = 0.016;
  pulseHalo.renderOrder = 1;
  floorGroup.add(pulseHalo);

  // =========================================================================
  // 3. SEAMLESS HOLOGRAPHIC HUMAN BODY SHELL (Feet grounded flush at y = 0.018)
  // =========================================================================
  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'IntegumentaryBodyShell';
  bodyGroup.userData.anatomyId = 'integumentary';
  bodyGroup.position.y = 0.018;
  rootGroup.add(bodyGroup);

  // 3A. ONE Continuous Sculpted Pelvis -> Waist -> Chest -> Shoulders -> Neck Mesh
  const torsoNeckGeo = createSeamlessTorsoNeckGeometry(spec, preset, sex);
  const torsoMesh = new THREE.Mesh(torsoNeckGeo, skinPrimaryMat);
  torsoMesh.name = 'SeamlessTorsoNeckShell';
  torsoMesh.position.set(0, spec.torsoBaseY, 0);
  torsoMesh.renderOrder = 2;
  bodyGroup.add(torsoMesh);

  // 3B. Clean Anatomical Head / Cranium + Jaw / Chin Silhouette
  const headGeo = createSculptedHeadGeometry(spec, preset, sex);
  const headMesh = new THREE.Mesh(headGeo, skinPrimaryMat);
  headMesh.name = 'HeadCraniumShell';
  headMesh.position.set(0, spec.headBaseY, 0.008);
  headMesh.renderOrder = 2;
  bodyGroup.add(headMesh);

  // 3C. Seamless Continuous Arms + Sculpted Hands (ZERO shoulder/elbow/wrist overlap spheres)
  const shoulderPivots: Record<'left' | 'right', THREE.Group> = {
    left: new THREE.Group(),
    right: new THREE.Group(),
  };

  for (const side of [-1, 1] as const) {
    const sideKey = side > 0 ? 'left' : 'right';
    const shoulderPivot = shoulderPivots[sideKey];
    shoulderPivot.name = `${sideKey === 'left' ? 'Left' : 'Right'}ArmPivot`;
    shoulderPivot.position.set(side * spec.shoulderX, spec.shoulderY, spec.shoulderZ);
    shoulderPivot.rotation.z = side * spec.armAbduction;
    shoulderPivot.rotation.x = 0.035;
    bodyGroup.add(shoulderPivot);

    const armGeo = createSeamlessArmGeometry(spec, preset, sex, side);
    const armMesh = new THREE.Mesh(armGeo, skinPrimaryMat);
    armMesh.name = `${sideKey === 'left' ? 'Left' : 'Right'}SeamlessArmShell`;
    armMesh.renderOrder = 2;
    shoulderPivot.add(armMesh);
  }

  // 3D. Seamless Continuous Legs + Sculpted Feet (ZERO hip/knee/ankle overlap spheres)
  for (const side of [-1, 1] as const) {
    const sideLabel = side > 0 ? 'Left' : 'Right';
    const legGeo = createSeamlessLegFootGeometry(spec, preset, sex, side);
    const legMesh = new THREE.Mesh(legGeo, skinPrimaryMat);
    legMesh.name = `${sideLabel}SeamlessLegFootShell`;
    legMesh.renderOrder = 2;
    bodyGroup.add(legMesh);
  }

  const refs: IntegumentaryModuleRefs = {
    elapsed: 0,
    torsoMesh,
    leftShoulderPivot: shoulderPivots.left,
    rightShoulderPivot: shoulderPivots.right,
    baseArmAbduction: spec.armAbduction,
    skinPrimaryMat,
    innerRingMat,
    outerRingMat,
    pulseHalo,
    pulseHaloMat,
    floorDisc,
  };
  rootGroup.userData.integumentaryRefs = refs;

  // Freeze all static meshes (head, legs, floor rings) while keeping dynamic refs active
  freezeStaticTransforms(rootGroup);

  return rootGroup;
}

/**
 * Subtle per-frame respiration, holographic rim shimmer & floor pulse animation
 * for the Integumentary Macro silhouette. Completely allocation-free.
 */
export function updateIntegumentaryMacro(
  group: THREE.Group,
  dt: number,
  pulse: number,
): void {
  const refs = group.userData.integumentaryRefs as
    | IntegumentaryModuleRefs
    | undefined;
  if (!refs) return;

  refs.elapsed += dt;

  // Gentle physiological breathing rhythm on the thoracic shell
  const breath = Math.sin(refs.elapsed * 1.45) * 0.011;
  refs.torsoMesh.scale.set(
    1 + breath * 0.85,
    1 + breath * 0.16,
    1 + breath * 1.4,
  );

  // Subtle coupled breathing sway in shoulders
  const armSway = Math.sin(refs.elapsed * 1.45 - 0.35) * 0.007;
  refs.leftShoulderPivot.rotation.z = refs.baseArmAbduction + armSway;
  refs.rightShoulderPivot.rotation.z = -(refs.baseArmAbduction + armSway);

  // Subtle bioluminescent skin Fresnel shimmer & heartbeat sheen modulation
  refs.skinPrimaryMat.emissiveIntensity = 0.28 + pulse * 0.14;
  const timeUniform = refs.skinPrimaryMat.userData?.bioTimeUniform as
    | { value: number }
    | undefined;
  if (timeUniform) {
    timeUniform.value = refs.elapsed;
  }

  // Holographic floor ring pulse synced with physiological heartbeat
  refs.pulseHalo.scale.setScalar(0.95 + pulse * 0.18);
  refs.pulseHaloMat.userData.lodBaseOpacity = 0.26 + pulse * 0.34;
  refs.innerRingMat.userData.lodBaseOpacity = 0.78 + pulse * 0.2;
  refs.floorDisc.rotation.z += dt * 0.045;
}
