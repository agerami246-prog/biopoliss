import * as THREE from 'three';
import { SCRATCH_COLOR } from '../scene/memoryUtils';
import { syncCutawayAndXrayToScene } from './anatomyCutaway';
import { v2ExpansionStore } from './v2ExpansionStore';

/**
 * Phase 114: "Show, Don't Tell" Visual Action Juice Controller
 * Connects live SpO2 oxygenation, healing auras, defibrillator shock waves, and neural sparks
 * directly to the 3D scene background/fog tint with ZERO per-frame allocations.
 * Respects Hard Autism Sensory-Safe Lock (no harsh flashes).
 */

const BASE_BG_HEX = 0x050914;
const HYPOXIA_TINT_HEX = 0x160c24;
const HEAL_TINT_HEX = 0x062622;
const SHOCK_TINT_HEX = 0x2b2408;
const NEURAL_TINT_HEX = 0x0b1f3a;
const OXYGEN_TINT_HEX = 0x062133;
const CALM_AUTISM_BG_HEX = 0x0a1622;

const BASE_COLOR = new THREE.Color(BASE_BG_HEX);
const TARGET_COLOR = new THREE.Color(BASE_BG_HEX);

export interface PhysiologyVitalsSource {
  spo2?: number;
  getVitals?: () => { spo2?: number };
}

export function applyBioPolisV2SceneEffects(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  physiology: PhysiologyVitalsSource,
  nowMs: number,
): void {
  const state = v2ExpansionStore.getState();

  // 1. Phase 109: Live Cross-Section Clipping Plane & X-Ray Focus (dirty-checked, zero per-frame traversal)
  syncCutawayAndXrayToScene(
    renderer,
    scene,
    state.cutawayAxis,
    state.cutawayOffset,
    state.xrayFocus,
    state.cutawayRevision,
  );

  // 2. Phase 114: Visual Action Juice (Zero-Allocation via SCRATCH_COLOR)
  if (state.autismSensoryLock) {
    SCRATCH_COLOR.setHex(CALM_AUTISM_BG_HEX);
    renderer.setClearColor(SCRATCH_COLOR, 1);
    return;
  }

  const vitalsSpo2 =
    typeof physiology.spo2 === 'number'
      ? physiology.spo2
      : typeof physiology.getVitals === 'function'
        ? (physiology.getVitals()?.spo2 ?? 98)
        : 98;

  SCRATCH_COLOR.copy(BASE_COLOR);

  // Subtle hypoxia tint when SpO2 drops below 92% ("Show, Don't Tell")
  if (vitalsSpo2 < 92) {
    const severity = Math.min(1, Math.max(0, (92 - vitalsSpo2) / 22));
    TARGET_COLOR.setHex(HYPOXIA_TINT_HEX);
    SCRATCH_COLOR.lerp(TARGET_COLOR, severity * 0.65);
  }

  // Transient action pulse (heal / shock / neural / oxygen)
  if (state.activePulse) {
    const elapsed = nowMs - state.activePulse.startedAt;
    if (elapsed >= state.activePulse.durationMs) {
      v2ExpansionStore.clearExpiredPulse(nowMs);
    } else {
      const tNorm = Math.max(0, Math.min(1, elapsed / state.activePulse.durationMs));
      const envelope = Math.sin(tNorm * Math.PI); // Smooth 0 -> 1 -> 0 bell curve
      if (state.activePulse.type === 'heal') TARGET_COLOR.setHex(HEAL_TINT_HEX);
      else if (state.activePulse.type === 'shock') TARGET_COLOR.setHex(SHOCK_TINT_HEX);
      else if (state.activePulse.type === 'neural') TARGET_COLOR.setHex(NEURAL_TINT_HEX);
      else TARGET_COLOR.setHex(OXYGEN_TINT_HEX);

      SCRATCH_COLOR.lerp(TARGET_COLOR, envelope * 0.72);
    }
  }

  renderer.setClearColor(SCRATCH_COLOR, 1);
}
