import * as THREE from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export interface ScaleWeights {
  macro: number;
  meso: number;
  micro: number;
}

export interface ZoomControllerOptions {
  /** Closest OrbitControls distance at zoomLevel = 1 (Micro scale) */
  minDistance?: number;
  /** Farthest OrbitControls distance at zoomLevel = 0 (Macro scale) */
  maxDistance?: number;
  /** Initial normalized zoom level in [0, 1] */
  initialZoomLevel?: number;
  /** Orbit target when viewing the full body at Macro scale */
  macroTarget?: THREE.Vector3;
  /** Orbit target when diving into Chest/Organ (Meso) and Tissue/Cell (Micro) scales */
  focusTarget?: THREE.Vector3;
  /** Exponential damping speed for programmatic UI zoom transitions */
  dampingLambda?: number;
  /** Callback invoked when user wheel/pinch interaction updates zoomLevel */
  onZoomChange?: (zoomLevel: number) => void;
}

const DEFAULT_MIN_DISTANCE = 0.38;
const DEFAULT_MAX_DISTANCE = 6.2;
const DEFAULT_DAMPING_LAMBDA = 7.5;

// Pre-allocated scratch vectors to keep per-frame update() allocation-free
const _offset = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _targetDelta = new THREE.Vector3();

function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Pure helper mapping normalized zoomLevel [0..1] to smooth cross-fade
 * opacity weights for Macro (< 0.35), Meso (0.35–0.70), and Micro (>= 0.70).
 * Keeps Macro sharp below 0.35 and fades outer Macro layers out rapidly by 0.42
 * so the 4-chambered Meso heart cutaway is crystal clear and unobstructed.
 * Weights sum identically to 1.0 across the entire zoom range.
 */
export function getScaleWeights(zoomLevel: number): ScaleWeights {
  const z = clamp01(zoomLevel);
  const macroToMeso = smoothstep(0.33, 0.43, z);
  const mesoToMicro = smoothstep(0.58, 0.82, z);

  return {
    macro: 1 - macroToMeso,
    meso: macroToMeso * (1 - mesoToMicro),
    micro: mesoToMicro,
  };
}

export class ZoomController {
  private readonly camera: THREE.PerspectiveCamera;
  private readonly controls: OrbitControls;
  private readonly minDistance: number;
  private readonly maxDistance: number;
  private readonly logRatio: number;
  private readonly macroTarget: THREE.Vector3;
  private readonly focusTarget: THREE.Vector3;
  private readonly dampingLambda: number;
  private readonly onZoomChange?: (zoomLevel: number) => void;

  private currentZoomLevel: number;
  private targetZoomLevel: number;
  private lastSyncedStoreZoom: number;
  private isProgrammaticZoom = false;
  private isDisposed = false;

  private readonly handleWheel: () => void;
  private readonly handleTouchStart: (event: Event) => void;

  constructor(
    camera: THREE.PerspectiveCamera,
    controls: OrbitControls,
    options: ZoomControllerOptions = {},
  ) {
    this.camera = camera;
    this.controls = controls;
    this.minDistance = options.minDistance ?? DEFAULT_MIN_DISTANCE;
    this.maxDistance = options.maxDistance ?? DEFAULT_MAX_DISTANCE;
    this.logRatio = Math.log(this.minDistance / this.maxDistance);
    this.macroTarget = (options.macroTarget ?? new THREE.Vector3(0, 0.94, 0)).clone();
    this.focusTarget = (options.focusTarget ?? new THREE.Vector3(0, 1.25, 0.02)).clone();
    this.dampingLambda = options.dampingLambda ?? DEFAULT_DAMPING_LAMBDA;
    this.onZoomChange = options.onZoomChange;

    const initialZoom = clamp01(options.initialZoomLevel ?? 0.15);
    this.currentZoomLevel = initialZoom;
    this.targetZoomLevel = initialZoom;
    this.lastSyncedStoreZoom = initialZoom;

    // Configure OrbitControls distance limits to match the 3-scale range
    this.controls.minDistance = this.minDistance;
    this.controls.maxDistance = this.maxDistance;

    // Snap initial target and camera distance cleanly to initialZoomLevel
    this.applyImmediateZoom(initialZoom);

    // Cancel any programmatic UI glide the moment the user scrolls or pinches
    this.handleWheel = () => {
      this.isProgrammaticZoom = false;
    };

    this.handleTouchStart = (event: Event) => {
      const touchEvent = event as TouchEvent;
      if (touchEvent.touches && touchEvent.touches.length >= 2) {
        this.isProgrammaticZoom = false;
      }
    };

    const domElement = this.controls.domElement;
    if (domElement) {
      domElement.addEventListener('wheel', this.handleWheel, { passive: true });
      domElement.addEventListener('touchstart', this.handleTouchStart, { passive: true });
    }
  }

  /** Logarithmic mapping from zoomLevel [0..1] to OrbitControls camera distance */
  public zoomToDistance(zoomLevel: number): number {
    const z = clamp01(zoomLevel);
    return this.maxDistance * Math.exp(this.logRatio * z);
  }

  /** Analytical inverse mapping from OrbitControls camera distance to zoomLevel [0..1] */
  public distanceToZoom(distance: number): number {
    const clamped = Math.min(this.maxDistance, Math.max(this.minDistance, distance));
    return clamp01(Math.log(clamped / this.maxDistance) / this.logRatio);
  }

  /** Returns the current smoothly-interpolated zoom level used by the 3D scene */
  public getCurrentZoomLevel(): number {
    return this.currentZoomLevel;
  }

  /**
   * Called when gameStore.zoomLevel changes.
   * Ignores echoed updates originating from user OrbitControls input,
   * and starts a smooth glide when triggered by UI slider or quick-jump buttons.
   */
  public syncFromStore(storeZoomLevel: number): void {
    if (this.isDisposed) return;
    const clamped = clamp01(storeZoomLevel);
    if (Math.abs(clamped - this.lastSyncedStoreZoom) < 0.0005) {
      return;
    }
    this.lastSyncedStoreZoom = clamped;
    this.targetZoomLevel = clamped;
    this.isProgrammaticZoom = true;
  }

  /** Immediately aligns camera distance and orbit target without animation */
  public applyImmediateZoom(zoomLevel: number): void {
    const z = clamp01(zoomLevel);
    this.currentZoomLevel = z;
    this.targetZoomLevel = z;
    this.lastSyncedStoreZoom = z;
    this.isProgrammaticZoom = false;

    const focusBlend = smoothstep(0.18, 0.48, z);
    _desiredTarget.lerpVectors(this.macroTarget, this.focusTarget, focusBlend);

    _offset.copy(this.camera.position).sub(this.controls.target);
    if (_offset.lengthSq() < 1e-6) {
      _offset.set(0, 0.35, 1);
    }
    _offset.normalize().multiplyScalar(this.zoomToDistance(z));

    this.controls.target.copy(_desiredTarget);
    this.camera.position.copy(this.controls.target).add(_offset);
    this.camera.lookAt(this.controls.target);
    this.controls.update();
  }

  /**
   * Per-frame update. Call AFTER controls.update() inside the animation loop.
   * Smoothly glides camera distance during UI-driven transitions or syncs
   * OrbitControls wheel/pinch zoom back into gameStore without fighting input.
   */
  public update(dt: number): ScaleWeights {
    if (this.isDisposed) {
      return getScaleWeights(this.currentZoomLevel);
    }

    _offset.copy(this.camera.position).sub(this.controls.target);
    const currentDistance = Math.max(this.minDistance, _offset.length());

    if (this.isProgrammaticZoom) {
      const targetDistance = this.zoomToDistance(this.targetZoomLevel);
      const nextDistance = THREE.MathUtils.damp(
        currentDistance,
        targetDistance,
        this.dampingLambda,
        dt,
      );

      const arrived = Math.abs(nextDistance - targetDistance) < 0.0025;
      const finalDistance = arrived ? targetDistance : nextDistance;

      if (_offset.lengthSq() > 1e-6) {
        _offset.normalize().multiplyScalar(finalDistance);
        this.camera.position.copy(this.controls.target).add(_offset);
      }

      this.currentZoomLevel = arrived
        ? this.targetZoomLevel
        : this.distanceToZoom(finalDistance);

      if (arrived) {
        this.isProgrammaticZoom = false;
      }
    } else {
      const actualZoom = this.distanceToZoom(currentDistance);
      this.currentZoomLevel = actualZoom;

      // Sync user wheel/pinch zoom smoothly back to gameStore
      if (Math.abs(actualZoom - this.lastSyncedStoreZoom) >= 0.002) {
        this.lastSyncedStoreZoom = actualZoom;
        this.targetZoomLevel = actualZoom;
        this.onZoomChange?.(actualZoom);
      }
    }

    // Smoothly glide orbit target between Macro body center and Chest organ/cell focus
    // Translating both target and camera by the identical delta preserves exact zoom distance
    const focusBlend = smoothstep(0.18, 0.48, this.currentZoomLevel);
    _desiredTarget.lerpVectors(this.macroTarget, this.focusTarget, focusBlend);
    const targetLerp = 1 - Math.exp(-this.dampingLambda * dt);
    _targetDelta
      .copy(_desiredTarget)
      .sub(this.controls.target)
      .multiplyScalar(targetLerp);

    if (_targetDelta.lengthSq() > 1e-10) {
      this.controls.target.add(_targetDelta);
      this.camera.position.add(_targetDelta);
      this.camera.lookAt(this.controls.target);
    }

    return getScaleWeights(this.currentZoomLevel);
  }

  public dispose(): void {
    if (this.isDisposed) return;
    this.isDisposed = true;
    const domElement = this.controls.domElement;
    if (domElement) {
      domElement.removeEventListener('wheel', this.handleWheel);
      domElement.removeEventListener('touchstart', this.handleTouchStart);
    }
  }
}
