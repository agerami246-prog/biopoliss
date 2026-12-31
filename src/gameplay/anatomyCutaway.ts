import * as THREE from 'three';
import type { CutawayAxis } from './v2ExpansionStore';

/**
 * Phase 109: Live Procedural 3D Cross-Section Cutaway & X-Ray Focus
 * Modeled after nqwrc/3d-anatomy clipping planes and human-atlas-3d ghost layer transparency.
 * 100% Zero-Allocation in animation loops.
 */

const CUTAWAY_PLANE = new THREE.Plane(new THREE.Vector3(0, -1, 0), 10);
const ACTIVE_CLIPPING_ARRAY: THREE.Plane[] = [CUTAWAY_PLANE];
const EMPTY_CLIPPING_ARRAY: THREE.Plane[] = [];

interface OriginalMaterialSnapshot {
  opacity: number;
  transparent: boolean;
  depthWrite: boolean;
}

const originalMaterialState = new WeakMap<THREE.Material, OriginalMaterialSnapshot>();

let lastAppliedRevision = -1;

function configurePlane(axis: CutawayAxis, normalizedOffset: number): void {
  if (axis === 'axial') {
    // Horizontal slice along body height Y (~0.0 to ~2.4)
    CUTAWAY_PLANE.normal.set(0, -1, 0);
    CUTAWAY_PLANE.constant = 1.2 + normalizedOffset * 1.15;
  } else if (axis === 'sagittal') {
    // Left-Right vertical slice along X (~-0.75 to ~0.75)
    CUTAWAY_PLANE.normal.set(-1, 0, 0);
    CUTAWAY_PLANE.constant = normalizedOffset * 0.75;
  } else if (axis === 'coronal') {
    // Front-Back slice along Z (~-0.55 to ~0.55)
    CUTAWAY_PLANE.normal.set(0, 0, -1);
    CUTAWAY_PLANE.constant = normalizedOffset * 0.55;
  }
}

function applyMaterialState(
  material: THREE.Material,
  clipping: THREE.Plane[],
  xrayFocus: boolean,
  isOuterShell: boolean,
): void {
  if (!originalMaterialState.has(material)) {
    originalMaterialState.set(material, {
      opacity: material.opacity,
      transparent: material.transparent,
      depthWrite: material.depthWrite,
    });
  }

  material.clippingPlanes = clipping;
  material.clipShadows = clipping.length > 0;

  const base = originalMaterialState.get(material);
  if (!base) return;

  if (xrayFocus && isOuterShell) {
    material.transparent = true;
    material.opacity = Math.min(base.opacity, 0.16);
    material.depthWrite = false;
  } else {
    material.transparent = base.transparent;
    material.opacity = base.opacity;
    material.depthWrite = base.depthWrite;
  }
}

export function syncCutawayAndXrayToScene(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  axis: CutawayAxis,
  normalizedOffset: number,
  xrayFocus: boolean,
  revision: number,
): void {
  if (revision === lastAppliedRevision) return;
  lastAppliedRevision = revision;

  const isClipping = axis !== 'off';
  renderer.localClippingEnabled = isClipping;

  if (isClipping) {
    configurePlane(axis, normalizedOffset);
  }

  const targetPlanes = isClipping ? ACTIVE_CLIPPING_ARRAY : EMPTY_CLIPPING_ARRAY;

  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;

    const lowerName = (mesh.name || '').toLowerCase();
    const isOuterShell =
      lowerName.includes('skin') ||
      lowerName.includes('integument') ||
      lowerName.includes('muscle') ||
      lowerName.includes('shell') ||
      lowerName.includes('torso');

    if (Array.isArray(mesh.material)) {
      for (let i = 0; i < mesh.material.length; i += 1) {
        applyMaterialState(mesh.material[i], targetPlanes, xrayFocus, isOuterShell);
      }
    } else {
      applyMaterialState(mesh.material, targetPlanes, xrayFocus, isOuterShell);
    }
  });
}

export function resetCutawayRevisionCache(): void {
  lastAppliedRevision = -1;
}
