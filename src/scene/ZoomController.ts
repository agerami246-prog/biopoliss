import * as THREE from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { ZoomScale } from '../core/gameStore';

export interface ScaleWeights {
  macro: number;
  meso: number;
  micro: number;
}

export interface ScaleDistanceBounds {
  readonly min: number;
  readonly max: number;
}

export const SCALE_DISTANCE_BOUNDS: Record<ZoomScale, ScaleDistanceBounds> = {
  macro: { min: 1.2, max: 4.5 },
  meso: { min: 0.25, max: 1.2 },
  micro: { min: 0.05, max: 0.4 },
} as const;

export const MAX_FRAME_DT_SEC = 0.05;
export const ZOOM_REVERSE_SYNC_MAX_HZ = 8;
export const ZOOM_REVERSE_SYNC_MIN_INTERVAL_MS = 1000 / ZOOM_REVERSE_SYNC_MAX_HZ; // 125ms
export const TOUCH_TAP_MAX_DISTANCE_PX = 8;
export const TOUCH_DEBOUNCE_MS = 80;

export interface TouchTapEvaluationInput {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  maxActivePointers: number;
  multiTouchDetected: boolean;
  nowMs: number;
  lastAcceptedTapMs: number;
}

/**
 * Pure gesture classifier separating a single-finger organ tap from a drag (>8px),
 * two-finger pinch/pan, or rapid bounce (<80ms debounce).
 */
export function evaluateTouchTap(input: TouchTapEvaluationInput): boolean {
  if (input.multiTouchDetected || input.maxActivePointers > 1) {
    return false;
  }
  const dx = input.endX - input.startX;
  const dy = input.endY - input.startY;
  const travelPx = Math.hypot(dx, dy);
  if (!Number.isFinite(travelPx) || travelPx > TOUCH_TAP_MAX_DISTANCE_PX) {
    return false;
  }
  if (
    Number.isFinite(input.lastAcceptedTapMs) &&
    input.nowMs - input.lastAcceptedTapMs < TOUCH_DEBOUNCE_MS
  ) {
    return false;
  }
  return true;
}

export function clampFinite(
  value: number,
  min: number,
  max: number,
  fallback = min,
): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function clampDt(rawDt: number): number {
  return clampFinite(rawDt, 0, MAX_FRAME_DT_SEC, 0);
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
  /** Callback invoked (throttled <= 8Hz) when user wheel/pinch interaction updates zoomLevel */
  onZoomChange?: (zoomLevel: number) => void;
  /** Optional callback invoked whenever user interaction cancels an active programmatic flight */
  onFlightCancel?: (flightEpoch: number) => void;
}

const DEFAULT_MIN_DISTANCE = SCALE_DISTANCE_BOUNDS.micro.min; // 0.05
const DEFAULT_MAX_DISTANCE = SCALE_DISTANCE_BOUNDS.macro.max; // 4.5
const DEFAULT_DAMPING_LAMBDA = 7.5;

const MACRO_BOUNDARY_ZOOM = 0.35;
const MESO_BOUNDARY_ZOOM = 0.8;

// Pre-allocated scratch vectors to keep per-frame update() strictly allocation-free
const _offset = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _targetDelta = new THREE.Vector3();

function clamp01(value: number): number {
  return clampFinite(value, 0, 1, 0);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function getScaleDistanceBounds(scale: ZoomScale): ScaleDistanceBounds {
  return SCALE_DISTANCE_BOUNDS[scale];
}

/**
 * Pure helper mapping normalized zoomLevel [0..1] to smooth cross-fade
 * opacity weights for Macro (0–35%), Meso (36–79%), and Micro (80–100%).
 * Weights sum identically to 1.0 across the entire zoom range.
 */
export function getScaleWeights(zoomLevel: number): ScaleWeights {
  const z = clamp01(zoomLevel);
  const macroToMeso = smoothstep(0.32, 0.4, z);
  const mesoToMicro = smoothstep(0.72, 0.82, z);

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
  private readonly macroBoundaryDist: number;
  private readonly mesoBoundaryDist: number;
  private readonly macroTarget: THREE.Vector3;
  private readonly focusTarget: THREE.Vector3;
  private readonly dampingLambda: number;
  private readonly onZoomChange?: (zoomLevel: number) => void;
  private readonly onFlightCancel?: (flightEpoch: number) => void;

  private currentZoomLevel: number;
  private targetZoomLevel: number;
  private lastSyncedStoreZoom: number;
  private isProgrammaticZoom = false;
  private isSyncingFromControls = false;
  private flightEpoch = 0;
  private lastReverseSyncMs = -Infinity;
  private isDisposed = false;

  private readonly handleWheel: () => void;
  private readonly handleTouchStart: (event: Event) => void;
  private readonly handleControlsStart: () => void;

  constructor(
    camera: THREE.PerspectiveCamera,
    controls: OrbitControls,
    options: ZoomControllerOptions = {},
  ) {
    this.camera = camera;
    this.controls = controls;
    this.minDistance = clampFinite(
      options.minDistance ?? DEFAULT_MIN_DISTANCE,
      0.01,
      2.0,
      DEFAULT_MIN_DISTANCE,
    );
    this.maxDistance = clampFinite(
      options.maxDistance ?? DEFAULT_MAX_DISTANCE,
      this.minDistance + 0.5,
      20.0,
      DEFAULT_MAX_DISTANCE,
    );
    this.macroBoundaryDist = clampFinite(
      SCALE_DISTANCE_BOUNDS.macro.min,
      this.minDistance + 0.2,
      this.maxDistance - 0.2,
      1.2,
    );
    this.mesoBoundaryDist = clampFinite(
      SCALE_DISTANCE_BOUNDS.meso.min,
      this.minDistance + 0.05,
      this.macroBoundaryDist - 0.1,
      0.25,
    );
    this.macroTarget = (options.macroTarget ?? new THREE.Vector3(0, 0.94, 0)).clone();
    this.focusTarget = (options.focusTarget ?? new THREE.Vector3(0, 1.25, 0.02)).clone();
    this.dampingLambda = clampFinite(
      options.dampingLambda ?? DEFAULT_DAMPING_LAMBDA,
      0.5,
      30,
      DEFAULT_DAMPING_LAMBDA,
    );
    this.onZoomChange = options.onZoomChange;
    this.onFlightCancel = options.onFlightCancel;

    const initialZoom = clamp01(options.initialZoomLevel ?? 0.15);
    this.currentZoomLevel = initialZoom;
    this.targetZoomLevel = initialZoom;
    this.lastSyncedStoreZoom = initialZoom;

    // Unlock continuous OrbitControls distance range across Macro (4.5) -> Meso (1.2..0.25) -> Micro (0.05)
    this.controls.minDistance = this.minDistance;
    this.controls.maxDistance = this.maxDistance;

    // Snap initial target and camera distance cleanly to initialZoomLevel
    this.applyImmediateZoom(initialZoom);

    // Cancel any programmatic UI glide the moment the user drags, scrolls, or pinches
    this.handleControlsStart = () => {
      this.cancelFlight();
    };

    this.handleWheel = () => {
      this.cancelFlight();
    };

    this.handleTouchStart = (event: Event) => {
      const touchEvent = event as TouchEvent;
      if (touchEvent.touches && touchEvent.touches.length >= 1) {
        this.cancelFlight();
      }
    };

    if (typeof this.controls.addEventListener === 'function') {
      this.controls.addEventListener('start', this.handleControlsStart);
    }

    const domElement = this.controls.domElement;
    if (domElement) {
      domElement.addEventListener('wheel', this.handleWheel, { passive: true });
      domElement.addEventListener('touchstart', this.handleTouchStart, { passive: true });
    }
  }

  /** Current monotonic flight epoch counter (incremented on every flight start or cancellation). */
  public getFlightEpoch(): number {
    return this.flightEpoch;
  }

  /** True while reverse-syncing user pinch/wheel distance into the store (anti-loop guard). */
  public getIsSyncingFromControls(): boolean {
    return this.isSyncingFromControls;
  }

  /** True while a programmatic UI zoom glide is currently running. */
  public getIsProgrammaticZoom(): boolean {
    return this.isProgrammaticZoom;
  }

  /**
   * Immediately cancels any active programmatic zoom glide and increments flightEpoch
   * so user touch/pinch input always wins without fighting camera interpolation.
   */
  public cancelFlight(): number {
    const wasFlying = this.isProgrammaticZoom;
    this.isProgrammaticZoom = false;
    this.flightEpoch += 1;
    if (wasFlying) {
      this.onFlightCancel?.(this.flightEpoch);
    }
    return this.flightEpoch;
  }

  /**
   * Piecewise continuous logarithmic mapping from zoomLevel [0..1] to camera distance:
   * - Macro (0.00..0.35): maxDistance (4.5) -> 1.2
   * - Meso  (0.35..0.80): 1.2 -> 0.25
   * - Micro (0.80..1.00): 0.25 -> minDistance (0.05)
   */
  public zoomToDistance(zoomLevel: number): number {
    const z = clamp01(zoomLevel);
    if (z <= MACRO_BOUNDARY_ZOOM) {
      const t = z / MACRO_BOUNDARY_ZOOM;
      return this.maxDistance * Math.pow(this.macroBoundaryDist / this.maxDistance, t);
    }
    if (z <= MESO_BOUNDARY_ZOOM) {
      const t = (z - MACRO_BOUNDARY_ZOOM) / (MESO_BOUNDARY_ZOOM - MACRO_BOUNDARY_ZOOM);
      return this.macroBoundaryDist * Math.pow(this.mesoBoundaryDist / this.macroBoundaryDist, t);
    }
    const t = (z - MESO_BOUNDARY_ZOOM) / (1 - MESO_BOUNDARY_ZOOM);
    return this.mesoBoundaryDist * Math.pow(this.minDistance / this.mesoBoundaryDist, t);
  }

  /** Analytical inverse mapping from OrbitControls camera distance to zoomLevel [0..1] */
  public distanceToZoom(distance: number): number {
    const d = clampFinite(distance, this.minDistance, this.maxDistance, this.maxDistance);
    if (d >= this.macroBoundaryDist) {
      const t = Math.log(d / this.maxDistance) / Math.log(this.macroBoundaryDist / this.maxDistance);
      return clamp01(t * MACRO_BOUNDARY_ZOOM);
    }
    if (d >= this.mesoBoundaryDist) {
      const t =
        Math.log(d / this.macroBoundaryDist) /
        Math.log(this.mesoBoundaryDist / this.macroBoundaryDist);
      return clamp01(MACRO_BOUNDARY_ZOOM + t * (MESO_BOUNDARY_ZOOM - MACRO_BOUNDARY_ZOOM));
    }
    const t = Math.log(d / this.mesoBoundaryDist) / Math.log(this.minDistance / this.mesoBoundaryDist);
    return clamp01(MESO_BOUNDARY_ZOOM + t * (1 - MESO_BOUNDARY_ZOOM));
  }

  /**
   * Keeps OrbitControls distance bounds open enough to inspect the requested scale
   * without locking out continuous pinch-zoom transitions across scales.
   */
  public applyScaleDistanceRange(scale: ZoomScale): ScaleDistanceBounds {
    const bounds = getScaleDistanceBounds(scale);
    this.controls.minDistance = Math.min(this.minDistance, bounds.min);
    this.controls.maxDistance = Math.max(this.maxDistance, bounds.max);
    return bounds;
  }

  /** Returns the current smoothly-interpolated zoom level used by the 3D scene */
  public getCurrentZoomLevel(): number {
    return this.currentZoomLevel;
  }

  /**
   * Called when gameStore.zoomLevel changes.
   * Ignores echoed updates originating from user OrbitControls input (`isSyncingFromControls`),
   * and starts a smooth glide with a fresh `flightEpoch++` when triggered by UI controls.
   */
  public syncFromStore(storeZoomLevel: number): void {
    if (this.isDisposed || this.isSyncingFromControls) return;
    const clamped = clamp01(storeZoomLevel);
    if (Math.abs(clamped - this.lastSyncedStoreZoom) < 0.0005 && !this.isProgrammaticZoom) {
      return;
    }
    this.lastSyncedStoreZoom = clamped;
    this.targetZoomLevel = clamped;
    this.flightEpoch += 1;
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
   * Zero-Allocation: uses pre-allocated scratch vectors and clamps `dt <= 0.05`.
   * Reverse-syncs manual pinch/wheel zoom to the store at <= 8Hz with `isSyncingFromControls`.
   */
  public update(rawDt: number, nowMs: number = performance.now()): ScaleWeights {
    if (this.isDisposed) {
      return getScaleWeights(this.currentZoomLevel);
    }

    const dt = clampDt(rawDt);

    _offset.copy(this.camera.position).sub(this.controls.target);
    const currentDistance = clampFinite(
      _offset.length(),
      this.minDistance,
      this.maxDistance,
      this.maxDistance,
    );

    if (this.isProgrammaticZoom) {
      const targetDistance = this.zoomToDistance(this.targetZoomLevel);
      const nextDistance = THREE.MathUtils.damp(
        currentDistance,
        targetDistance,
        this.dampingLambda,
        dt,
      );

      const arrived = Math.abs(nextDistance - targetDistance) < 0.002;
      const finalDistance = clampFinite(
        arrived ? targetDistance : nextDistance,
        this.minDistance,
        this.maxDistance,
        targetDistance,
      );

      if (_offset.lengthSq() > 1e-8) {
        _offset.normalize().multiplyScalar(finalDistance);
      } else {
        _offset.set(0, 0.15, 1).normalize().multiplyScalar(finalDistance);
      }
      this.camera.position.copy(this.controls.target).add(_offset);

      this.currentZoomLevel = arrived
        ? this.targetZoomLevel
        : this.distanceToZoom(finalDistance);

      if (arrived) {
        this.isProgrammaticZoom = false;
      }
    } else {
      const actualZoom = this.distanceToZoom(currentDistance);
      this.currentZoomLevel = actualZoom;

      // Throttled (<= 8 Hz) reverse-sync of user wheel/pinch zoom back to store with anti-loop guard
      const elapsedSinceEmit = nowMs - this.lastReverseSyncMs;
      if (
        Math.abs(actualZoom - this.lastSyncedStoreZoom) >= 0.004 &&
        elapsedSinceEmit >= ZOOM_REVERSE_SYNC_MIN_INTERVAL_MS
      ) {
        this.lastReverseSyncMs = nowMs;
        this.lastSyncedStoreZoom = actualZoom;
        this.targetZoomLevel = actualZoom;
        this.isSyncingFromControls = true;
        try {
          this.onZoomChange?.(actualZoom);
        } finally {
          this.isSyncingFromControls = false;
        }
      }
    }

    // Smoothly glide orbit target between Macro body center and Chest organ/cell focus
    // Translating both target and camera by the identical delta preserves exact zoom distance
    const focusBlend = smoothstep(0.18, 0.48, this.currentZoomLevel);
    _desiredTarget.lerpVectors(this.macroTarget, this.focusTarget, focusBlend);
    const targetLerp = dt > 0 ? 1 - Math.exp(-this.dampingLambda * dt) : 0;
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
    if (typeof this.controls.removeEventListener === 'function') {
      this.controls.removeEventListener('start', this.handleControlsStart);
    }
    const domElement = this.controls.domElement;
    if (domElement) {
      domElement.removeEventListener('wheel', this.handleWheel);
      domElement.removeEventListener('touchstart', this.handleTouchStart);
    }
  }
}
