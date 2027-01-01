import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { type ActiveLayersMap, deriveZoomScale } from '../../core/gameStore';
import {
  LOD_RAYCAST_LAYERS,
  LODManager,
  getRaycastLayerForScale,
} from '../LODManager';
import {
  MAX_FRAME_DT_SEC,
  SCALE_DISTANCE_BOUNDS,
  TOUCH_DEBOUNCE_MS,
  TOUCH_TAP_MAX_DISTANCE_PX,
  ZOOM_REVERSE_SYNC_MIN_INTERVAL_MS,
  ZoomController,
  clampDt,
  clampFinite,
  evaluateTouchTap,
  getScaleWeights,
} from '../ZoomController';

function createMockLayers(): ActiveLayersMap {
  return {
    skeletal: { visible: true, opacity: 1 },
    muscular: { visible: true, opacity: 1 },
    nervous: { visible: true, opacity: 1 },
    circulatory: { visible: true, opacity: 1 },
    respiratory: { visible: true, opacity: 1 },
    digestive: { visible: true, opacity: 1 },
    urinary: { visible: true, opacity: 1 },
    immune: { visible: true, opacity: 1 },
    endocrine: { visible: true, opacity: 1 },
    reproductive: { visible: true, opacity: 1 },
    integumentary: { visible: true, opacity: 1 },
  };
}

function createMockControls() {
  const listeners = new Map<string, Set<() => void>>();
  const mock = {
    target: new THREE.Vector3(0, 1.06, 0),
    minDistance: 0.05,
    maxDistance: 4.5,
    domElement: null as unknown as HTMLElement,
    update: vi.fn(),
    addEventListener: vi.fn((type: string, fn: () => void) => {
      let set = listeners.get(type);
      if (!set) {
        set = new Set();
        listeners.set(type, set);
      }
      set.add(fn);
    }),
    removeEventListener: vi.fn((type: string, fn: () => void) => {
      listeners.get(type)?.delete(fn);
    }),
    emit(type: string) {
      listeners.get(type)?.forEach((fn) => fn());
    },
  };
  return mock;
}

describe('BioPolis Mobile Touch, ZoomController & 3-Scale LOD', () => {
  it('maps 0-35% to macro, 52% (36-79%) to meso, and 80-100% to micro with layers 1/2/3', () => {
    expect(deriveZoomScale(0.0)).toBe('macro');
    expect(deriveZoomScale(0.15)).toBe('macro');
    expect(deriveZoomScale(0.35)).toBe('macro');
    expect(deriveZoomScale(0.52)).toBe('meso');
    expect(deriveZoomScale(0.79)).toBe('meso');
    expect(deriveZoomScale(0.8)).toBe('micro');
    expect(deriveZoomScale(1.0)).toBe('micro');

    const wMacro = getScaleWeights(0.15);
    const wMeso = getScaleWeights(0.52);
    const wMicro = getScaleWeights(1.0);
    expect(wMacro.macro).toBeCloseTo(1, 4);
    expect(wMeso.meso).toBeCloseTo(1, 4);
    expect(wMicro.micro).toBeCloseTo(1, 4);

    expect(getRaycastLayerForScale('macro')).toBe(LOD_RAYCAST_LAYERS.macro);
    expect(getRaycastLayerForScale('meso')).toBe(LOD_RAYCAST_LAYERS.meso);
    expect(getRaycastLayerForScale('micro')).toBe(LOD_RAYCAST_LAYERS.micro);
    expect(LOD_RAYCAST_LAYERS).toEqual({ macro: 1, meso: 2, micro: 3 });
  });

  it('increments flightEpoch, cancels programmatic glide immediately on controls start, and clamps dt <= 0.05', () => {
    expect(clampDt(0.25)).toBe(MAX_FRAME_DT_SEC);
    expect(clampDt(-1)).toBe(0);
    expect(clampDt(Number.NaN)).toBe(0);
    expect(clampFinite(Number.POSITIVE_INFINITY, 0.05, 4.5, 1.2)).toBe(1.2);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.02, 80);
    camera.position.set(0, 1.4, 3.0);
    const controls = createMockControls();
    const onFlightCancel = vi.fn();

    const zc = new ZoomController(
      camera,
      controls as unknown as OrbitControls,
      { initialZoomLevel: 0.15, onFlightCancel },
    );

    const epochBefore = zc.getFlightEpoch();
    zc.syncFromStore(0.52);
    expect(zc.getFlightEpoch()).toBe(epochBefore + 1);
    expect(zc.getIsProgrammaticZoom()).toBe(true);

    // One frame step moves camera closer toward Meso distance
    const distBefore = camera.position.distanceTo(controls.target);
    zc.update(0.5, 100); // rawDt 0.5 must be clamped to 0.05 internally
    const distAfter = camera.position.distanceTo(controls.target);
    expect(distAfter).toBeLessThan(distBefore);

    // Touch/orbit start immediately cancels active flight and increments flightEpoch
    const epochFlying = zc.getFlightEpoch();
    controls.emit('start');
    expect(zc.getIsProgrammaticZoom()).toBe(false);
    expect(zc.getFlightEpoch()).toBe(epochFlying + 1);
    expect(onFlightCancel).toHaveBeenCalledTimes(1);

    zc.dispose();
  });

  it('prevents pinch-zoom <-> slider feedback loops via isSyncingFromControls and 8Hz throttle', () => {
    const camera = new THREE.PerspectiveCamera(42, 1, 0.02, 80);
    camera.position.set(0, 1.4, 3.0);
    const controls = createMockControls();

    const emitted: number[] = [];
    let zc!: ZoomController;
    zc = new ZoomController(camera, controls as unknown as OrbitControls, {
      initialZoomLevel: 0.15,
      onZoomChange: (nextZoom) => {
        emitted.push(nextZoom);
        expect(zc.getIsSyncingFromControls()).toBe(true);
        // Echoing store write back into syncFromStore must NOT re-trigger programmatic zoom
        zc.syncFromStore(nextZoom);
        expect(zc.getIsProgrammaticZoom()).toBe(false);
      },
    });

    // Simulate manual pinch-zoom moving camera closer to Meso (~0.65m)
    const dir = camera.position.clone().sub(controls.target).normalize();
    camera.position.copy(controls.target).addScaledVector(dir, 0.65);

    zc.update(0.016, 200);
    expect(emitted.length).toBe(1);
    expect(zc.getIsProgrammaticZoom()).toBe(false);

    // Second update 40ms later (< 125ms throttle window) must be throttled
    camera.position.copy(controls.target).addScaledVector(dir, 0.45);
    zc.update(0.016, 200 + ZOOM_REVERSE_SYNC_MIN_INTERVAL_MS - 40);
    expect(emitted.length).toBe(1);

    // Third update after >= 125ms emits cleanly
    zc.update(0.016, 200 + ZOOM_REVERSE_SYNC_MIN_INTERVAL_MS + 10);
    expect(emitted.length).toBe(2);

    zc.dispose();
  });

  it('separates single-finger organ tap from drag (>8px), multi-touch pinch, and <80ms debounce', () => {
    expect(TOUCH_TAP_MAX_DISTANCE_PX).toBe(8);
    expect(TOUCH_DEBOUNCE_MS).toBe(80);

    // Valid single-finger tap within 8px after debounce window
    expect(
      evaluateTouchTap({
        startX: 100,
        startY: 200,
        endX: 104,
        endY: 205,
        maxActivePointers: 1,
        multiTouchDetected: false,
        nowMs: 500,
        lastAcceptedTapMs: 300,
      }),
    ).toBe(true);

    // Drag > 8px must NOT register as organ tap
    expect(
      evaluateTouchTap({
        startX: 100,
        startY: 200,
        endX: 112,
        endY: 200,
        maxActivePointers: 1,
        multiTouchDetected: false,
        nowMs: 500,
        lastAcceptedTapMs: 300,
      }),
    ).toBe(false);

    // Multi-touch pinch must NOT register as organ tap
    expect(
      evaluateTouchTap({
        startX: 100,
        startY: 200,
        endX: 100,
        endY: 200,
        maxActivePointers: 2,
        multiTouchDetected: true,
        nowMs: 500,
        lastAcceptedTapMs: 300,
      }),
    ).toBe(false);

    // Rapid bounce < 80ms must be debounced
    expect(
      evaluateTouchTap({
        startX: 100,
        startY: 200,
        endX: 101,
        endY: 200,
        maxActivePointers: 1,
        multiTouchDetected: false,
        nowMs: 540,
        lastAcceptedTapMs: 500,
      }),
    ).toBe(false);
  });

  it('switches visibility cleanly across LOD0_macro, LOD1_meso, and LOD2_micro and disposes micro via disposeObject3D', () => {
    const scene = new THREE.Scene();
    const layers = createMockLayers();
    const lod = new LODManager(scene, 'medium', 'male', false);

    const makeTrackedGroup = (name: string) => {
      const group = new THREE.Group();
      group.name = name;
      const geo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
      const mat = new THREE.MeshBasicMaterial({ color: 0x06b6d4 });
      const geoDispose = vi.spyOn(geo, 'dispose');
      const matDispose = vi.spyOn(mat, 'dispose');
      group.add(new THREE.Mesh(geo, mat));
      return { group, geoDispose, matDispose };
    };

    const macroRes = makeTrackedGroup('macro-respiratory');
    const mesoHeart = makeTrackedGroup('meso-circulatory');
    const microAlveoli = makeTrackedGroup('micro-respiratory');
    const microNeuron = makeTrackedGroup('micro-nervous');

    lod.register({
      id: 'macro-respiratory',
      systemId: 'respiratory',
      scale: 'macro',
      build: () => macroRes.group,
    });
    lod.register({
      id: 'meso-circulatory',
      systemId: 'circulatory',
      scale: 'meso',
      build: () => mesoHeart.group,
    });
    lod.register({
      id: 'micro-respiratory',
      systemId: 'respiratory',
      scale: 'micro',
      build: () => microAlveoli.group,
    });
    lod.register({
      id: 'micro-nervous',
      systemId: 'nervous',
      scale: 'micro',
      build: () => microNeuron.group,
    });

    // 1. LOD0_macro (15%)
    lod.update(0.15, layers, 'medium', 'male', 0.016, 0, null, null, {
      zoomScale: 'macro',
    });
    expect(lod.getModuleGroup('macro-respiratory')?.visible).toBe(true);
    expect(lod.getModuleGroup('meso-circulatory')).toBeNull();
    expect(lod.getModuleGroup('micro-respiratory')).toBeNull();

    // 2. LOD1_meso (52%)
    lod.update(0.52, layers, 'medium', 'male', 0.016, 0, 'heart', null, {
      zoomScale: 'meso',
      explicitMesoPreset: true,
      allowHeartMeso: true,
    });
    expect(lod.getModuleGroup('meso-circulatory')?.visible).toBe(true);
    expect(lod.getModuleGroup('micro-respiratory')).toBeNull();

    // 3. LOD2_micro (100% — Alveoli mounted at focus target on Layer 3, macro/meso hidden)
    const microTarget = new THREE.Vector3(0, 1.29, 0.02);
    lod.update(1.0, layers, 'medium', 'male', 0.016, 0, 'alveoli', 'micro-respiratory', {
      zoomScale: 'micro',
      allowMicroTransition: true,
      microFocusTarget: microTarget,
    });
    expect(lod.getModuleGroup('macro-respiratory')?.visible).toBe(false);
    expect(lod.getModuleGroup('meso-circulatory')?.visible).toBe(false);
    const activeMicro = lod.getModuleGroup('micro-respiratory');
    expect(activeMicro?.visible).toBe(true);
    expect(activeMicro?.position.distanceTo(microTarget)).toBeCloseTo(0, 5);
    expect(activeMicro?.layers.isEnabled(LOD_RAYCAST_LAYERS.micro)).toBe(true);

    // 4. Switching micro stage from Alveoli -> Neuron immediately disposes Alveoli via disposeObject3D
    lod.update(1.0, layers, 'medium', 'male', 0.016, 0, 'neuron_axon', 'micro-nervous', {
      zoomScale: 'micro',
      allowMicroTransition: true,
      microFocusTarget: microTarget,
    });
    expect(microAlveoli.geoDispose).toHaveBeenCalledTimes(1);
    expect(microAlveoli.matDispose).toHaveBeenCalledTimes(1);
    expect(lod.getModuleGroup('micro-respiratory')).toBeNull();
    expect(lod.getModuleGroup('micro-nervous')?.visible).toBe(true);

    // 5. Leaving LOD2_micro back to Macro immediately disposes active Neuron micro stage
    lod.update(0.15, layers, 'medium', 'male', 0.016, 0, null, null, {
      zoomScale: 'macro',
    });
    expect(microNeuron.geoDispose).toHaveBeenCalledTimes(1);
    expect(microNeuron.matDispose).toHaveBeenCalledTimes(1);
    expect(lod.getModuleGroup('micro-nervous')).toBeNull();

    lod.disposeAll();
  });

  it('maintains invertible piecewise scale distance bounds across macro, meso, and micro', () => {
    const camera = new THREE.PerspectiveCamera(42, 1, 0.02, 80);
    const controls = createMockControls();
    const zc = new ZoomController(camera, controls as unknown as OrbitControls, {
      initialZoomLevel: 0.15,
    });

    expect(zc.zoomToDistance(0)).toBeCloseTo(SCALE_DISTANCE_BOUNDS.macro.max, 4);
    expect(zc.zoomToDistance(0.35)).toBeCloseTo(SCALE_DISTANCE_BOUNDS.macro.min, 4);
    expect(zc.zoomToDistance(0.8)).toBeCloseTo(SCALE_DISTANCE_BOUNDS.meso.min, 4);
    expect(zc.zoomToDistance(1)).toBeCloseTo(SCALE_DISTANCE_BOUNDS.micro.min, 4);

    for (const z of [0.0, 0.15, 0.35, 0.52, 0.8, 0.88, 1.0]) {
      const dist = zc.zoomToDistance(z);
      expect(zc.distanceToZoom(dist)).toBeCloseTo(z, 4);
    }

    zc.dispose();
  });
});
