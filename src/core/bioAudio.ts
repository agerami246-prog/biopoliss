import type { PhysiologyEngine } from './physiology';

export interface BioAudioConfig {
  enabled: boolean;
  masterVolume: number;
  heartbeatEnabled: boolean;
  breathingEnabled: boolean;
  ecgBeepEnabled: boolean;
}

type AudioContextCtor = typeof AudioContext;

function getAudioContextConstructor(): AudioContextCtor | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const win = window as Window & {
    webkitAudioContext?: AudioContextCtor;
  };
  return window.AudioContext ?? win.webkitAudioContext ?? null;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Detects whether a cyclic phase in [0, 1) crossed `threshold` moving forward
 * from `prevPhase` to `nextPhase`, including clean 1 -> 0 wrap-around.
 */
function crossedPhaseThreshold(
  prevPhase: number,
  nextPhase: number,
  threshold: number,
): boolean {
  if (prevPhase === nextPhase) {
    return false;
  }
  if (nextPhase > prevPhase) {
    return prevPhase < threshold && nextPhase >= threshold;
  }
  // Wrapped around 1.0 -> 0.0
  return prevPhase < threshold || nextPhase >= threshold;
}

/**
 * Generates ONE small reusable 2-second pink-weighted noise AudioBuffer
 * at engine initialization (zero per-frame allocations).
 */
function createReusableBreathNoiseBuffer(ctx: AudioContext): AudioBuffer {
  const durationSec = 2.0;
  const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const channel = buffer.getChannelData(0);

  // Paul Kellet's lightweight 3-stage pink noise approximation for warm airway texture
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < length; i += 1) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + white * 0.099046;
    b1 = 0.963 * b1 + white * 0.2965164;
    b2 = 0.57 * b2 + white * 1.0526913;
    const pink = (b0 + b1 + b2 + white * 0.1848) * 0.16;
    channel[i] = clamp(pink, -0.95, 0.95);
  }

  // Crossfade last 256 samples into first 256 samples for click-free looping
  const fadeSamples = Math.min(256, Math.floor(length / 8));
  for (let i = 0; i < fadeSamples; i += 1) {
    const t = i / fadeSamples;
    const tailIdx = length - fadeSamples + i;
    channel[tailIdx] = channel[tailIdx] * (1 - t) + channel[i] * t;
  }

  return buffer;
}

/**
 * Phase 56: Procedural Biological Audio Engine (Pure Web Audio API, Zero External Files).
 *
 * Synthesizes 3 real-time physiological channels synced to PhysiologyEngine:
 * 1. Cardiac Heart Sounds (S1 "Lub" & S2 "Dub")
 * 2. Respiratory Airflow (Inhale / Exhale pink noise bandpass + asthma constriction resonance)
 * 3. Clinical ECG / SpO2 Monitor Beep (SpO2 pitch modulation + soft continuous flatline on arrest)
 */
export class BioAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;

  // Channel 2: Persistent zero-allocation respiratory noise pipeline
  private breathNoiseBuffer: AudioBuffer | null = null;
  private breathSource: AudioBufferSourceNode | null = null;
  private breathFilter: BiquadFilterNode | null = null;
  private breathGain: GainNode | null = null;

  // Channel 3: Persistent soft continuous flatline oscillator (active only on arrest/deceased)
  private flatlineOsc: OscillatorNode | null = null;
  private flatlineFilter: BiquadFilterNode | null = null;
  private flatlineGain: GainNode | null = null;

  // Master & channel config
  public enabled = true;
  public masterVolume = 0.55;
  public heartbeatEnabled = true;
  public breathingEnabled = true;
  public ecgBeepEnabled = true;

  // Playback lifecycle flags
  private unlocked = false;
  private playbackActive = false;
  private isDocumentHidden =
    typeof document !== 'undefined' ? document.hidden === true : false;
  private visibilityListenerBound = false;

  // Phase tracking for cardiac & transition edge detection
  private hasSyncedPhase = false;
  private prevCardiacPhase = 0;
  private prevArrestOrDeceased = false;
  private lastLubTriggerTime = -1;
  private lastDubTriggerTime = -1;
  private lastEcgBeepTriggerTime = -1;

  private readonly handleVisibilityChange = () => {
    if (typeof document === 'undefined') return;
    this.isDocumentHidden = document.hidden === true;
    this.applyPlaybackState();
  };

  /**
   * Lazily initializes & unlocks Web Audio API on the first user gesture
   * (pointerdown / keydown) so mobile iOS Safari & Android Chrome allow playback.
   */
  public unlock(): void {
    const AudioCtx = getAudioContextConstructor();
    if (!AudioCtx) {
      return;
    }

    if (!this.visibilityListenerBound && typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.handleVisibilityChange);
      this.visibilityListenerBound = true;
      this.isDocumentHidden = document.hidden === true;
    }

    if (!this.ctx) {
      try {
        const ctx = new AudioCtx();
        this.ctx = ctx;
        this.buildAudioGraph(ctx);
      } catch {
        this.ctx = null;
        return;
      }
    }

    this.unlocked = true;

    if (this.ctx && this.ctx.state === 'suspended' && this.shouldRunAudio()) {
      void this.ctx.resume().catch(() => {
        // Ignore browser autoplay rejection until next gesture
      });
    }

    this.applyPlaybackState();
  }

  public isUnlocked(): boolean {
    return this.unlocked && this.ctx !== null;
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = Boolean(enabled);
    this.applyPlaybackState();
  }

  public setMasterVolume(volume: number): void {
    this.masterVolume = clamp(volume, 0, 1);
    this.applyMasterGain();
  }

  public setHeartbeatEnabled(enabled: boolean): void {
    this.heartbeatEnabled = Boolean(enabled);
  }

  public setBreathingEnabled(enabled: boolean): void {
    this.breathingEnabled = Boolean(enabled);
    if (!this.breathingEnabled) {
      this.silenceBreathing();
    }
  }

  public setEcgBeepEnabled(enabled: boolean): void {
    this.ecgBeepEnabled = Boolean(enabled);
    if (!this.ecgBeepEnabled) {
      this.silenceFlatline();
    }
  }

  public syncConfig(config: Partial<BioAudioConfig>): void {
    if (typeof config.enabled === 'boolean') {
      this.enabled = config.enabled;
    }
    if (typeof config.masterVolume === 'number') {
      this.masterVolume = clamp(config.masterVolume, 0, 1);
    }
    if (typeof config.heartbeatEnabled === 'boolean') {
      this.heartbeatEnabled = config.heartbeatEnabled;
    }
    if (typeof config.breathingEnabled === 'boolean') {
      this.breathingEnabled = config.breathingEnabled;
      if (!this.breathingEnabled) {
        this.silenceBreathing();
      }
    }
    if (typeof config.ecgBeepEnabled === 'boolean') {
      this.ecgBeepEnabled = config.ecgBeepEnabled;
      if (!this.ecgBeepEnabled) {
        this.silenceFlatline();
      }
    }
    this.applyPlaybackState();
  }

  /**
   * Controls whether the simulation is actively playing (gameState === 'playing').
   * Automatically mutes & suspends cleanly on menu, pause, gameover, or hidden tab.
   */
  public setPlaybackActive(active: boolean): void {
    if (this.playbackActive === active) {
      return;
    }
    this.playbackActive = active;
    if (!active) {
      this.hasSyncedPhase = false;
    }
    this.applyPlaybackState();
  }

  /**
   * Main per-frame update called from BioScene's animation loop while playing.
   */
  public update(dt: number, engine: PhysiologyEngine): void {
    if (!Number.isFinite(dt) || dt <= 0) {
      return;
    }

    const arrestOrDeceased =
      engine.isDeceased ||
      engine.ecgRhythm === 'arrest' ||
      engine.status === 'arrest' ||
      engine.bpm <= 0;

    // Detect emergency resuscitation / defibrillation recovery from arrest or death
    if (
      this.hasSyncedPhase &&
      this.prevArrestOrDeceased &&
      !arrestOrDeceased &&
      engine.bpm > 20
    ) {
      this.playDefibCue();
    }
    this.prevArrestOrDeceased = arrestOrDeceased;

    if (!this.shouldRunAudio() || !this.ctx || !this.masterGain) {
      this.prevCardiacPhase = engine.cardiacPhase;
      this.hasSyncedPhase = true;
      return;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
      this.prevCardiacPhase = engine.cardiacPhase;
      this.hasSyncedPhase = true;
      return;
    }

    const now = this.ctx.currentTime;
    const currentPhase = engine.cardiacPhase;

    // 1. Heartbeat (S1 Lub & S2 Dub) + 3. Clinical ECG R-Wave Beep
    if (!arrestOrDeceased && this.hasSyncedPhase) {
      const bpm = clamp(engine.bpm, 25, 220);
      const outputFactor = clamp(engine.cardiacOutputIndex / 100, 0.35, 1.0);
      const minIntervalSec = Math.max(0.14, (60 / bpm) * 0.42);

      // S1 "Lub" at AV valve closure (cardiacPhase ~ 0.18)
      if (
        this.heartbeatEnabled &&
        crossedPhaseThreshold(this.prevCardiacPhase, currentPhase, 0.18) &&
        now - this.lastLubTriggerTime >= minIntervalSec
      ) {
        this.lastLubTriggerTime = now;
        this.triggerHeartSound(now, 'lub', bpm, outputFactor);
      }

      // S2 "Dub" at Semilunar valve closure (cardiacPhase ~ 0.50; naturally scales with bpm ~0.27s after S1 at 72 BPM)
      if (
        this.heartbeatEnabled &&
        crossedPhaseThreshold(this.prevCardiacPhase, currentPhase, 0.5) &&
        now - this.lastDubTriggerTime >= minIntervalSec
      ) {
        this.lastDubTriggerTime = now;
        this.triggerHeartSound(now, 'dub', bpm, outputFactor);
      }

      // Clinical ECG R-wave beep with authentic SpO2 pitch modulation (cardiacPhase ~ 0.20)
      if (
        this.ecgBeepEnabled &&
        crossedPhaseThreshold(this.prevCardiacPhase, currentPhase, 0.2) &&
        now - this.lastEcgBeepTriggerTime >= minIntervalSec
      ) {
        this.lastEcgBeepTriggerTime = now;
        this.triggerEcgBeep(now, engine.oxygen, engine.ecgRhythm === 'arrhythmia');
      }
    }

    this.prevCardiacPhase = currentPhase;
    this.hasSyncedPhase = true;

    // 2. Respiratory Breathing Channel (Inhale / Exhale + Asthma Bronchoconstriction)
    this.updateBreathingChannel(now, engine, arrestOrDeceased);

    // 3b. Continuous Soft Flatline Tone during Cardiac Arrest / Biological Death
    this.updateFlatlineChannel(now, arrestOrDeceased);
  }

  /**
   * Lightweight procedural UI/mission tone cue routed through the shared master gain.
   */
  public playUiTone(
    freq: number,
    type: OscillatorType,
    peakGain: number,
    durationSec: number,
    delaySec = 0,
  ): void {
    if (!this.enabled || this.masterVolume <= 0.001 || this.isDocumentHidden) {
      return;
    }
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') {
      return;
    }

    const startTime = this.ctx.currentTime + Math.max(0, delaySec);
    const osc = this.ctx.createOscillator();
    const gainNode = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    gainNode.gain.setValueAtTime(0.0001, startTime);
    gainNode.gain.linearRampToValueAtTime(
      Math.max(0.0002, peakGain),
      startTime + 0.015,
    );
    gainNode.gain.exponentialRampToValueAtTime(
      0.0001,
      startTime + Math.max(0.03, durationSec),
    );
    osc.connect(gainNode);
    gainNode.connect(this.masterGain);
    osc.start(startTime);
    osc.stop(startTime + Math.max(0.03, durationSec) + 0.02);
  }

  /**
   * Subtle one-shot defibrillator charge + crisp pulse cue for CPR resuscitation.
   */
  public playDefibCue(): void {
    if (!this.enabled || this.masterVolume <= 0.001 || this.isDocumentHidden) {
      return;
    }
    if (!this.ctx || !this.masterGain || this.ctx.state !== 'running') {
      return;
    }

    const now = this.ctx.currentTime;

    // Rising capacitor charge whine (soft & brief)
    const chargeOsc = this.ctx.createOscillator();
    const chargeGain = this.ctx.createGain();
    chargeOsc.type = 'sine';
    chargeOsc.frequency.setValueAtTime(320, now);
    chargeOsc.frequency.exponentialRampToValueAtTime(1480, now + 0.24);

    chargeGain.gain.setValueAtTime(0.0001, now);
    chargeGain.gain.linearRampToValueAtTime(0.085, now + 0.04);
    chargeGain.gain.linearRampToValueAtTime(0.11, now + 0.22);
    chargeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

    chargeOsc.connect(chargeGain);
    chargeGain.connect(this.masterGain);
    chargeOsc.start(now);
    chargeOsc.stop(now + 0.27);

    // Crisp discharge thump right after charge
    const pulseStart = now + 0.25;
    const pulseOsc = this.ctx.createOscillator();
    const pulseFilter = this.ctx.createBiquadFilter();
    const pulseGain = this.ctx.createGain();

    pulseOsc.type = 'triangle';
    pulseOsc.frequency.setValueAtTime(160, pulseStart);
    pulseOsc.frequency.exponentialRampToValueAtTime(48, pulseStart + 0.1);

    pulseFilter.type = 'lowpass';
    pulseFilter.frequency.setValueAtTime(420, pulseStart);

    pulseGain.gain.setValueAtTime(0.0001, pulseStart);
    pulseGain.gain.linearRampToValueAtTime(0.28, pulseStart + 0.008);
    pulseGain.gain.exponentialRampToValueAtTime(0.0001, pulseStart + 0.12);

    pulseOsc.connect(pulseFilter);
    pulseFilter.connect(pulseGain);
    pulseGain.connect(this.masterGain);
    pulseOsc.start(pulseStart);
    pulseOsc.stop(pulseStart + 0.13);
  }

  /**
   * Gentle warm harmonic triad chime on clinical scenario victory.
   */
  public playSuccessCue(): void {
    if (!this.enabled || this.masterVolume <= 0.001 || this.isDocumentHidden) {
      return;
    }
    if (!this.ctx || !this.masterGain) {
      return;
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
      return;
    }

    const now = this.ctx.currentTime;
    // Warm C-major ascending triad (C5, E5, G5)
    const notes = [523.25, 659.25, 783.99];

    for (let i = 0; i < notes.length; i += 1) {
      const start = now + i * 0.09;
      const freq = notes[i];

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = i === notes.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, start);

      const peakGain = i === notes.length - 1 ? 0.14 : 0.11;
      const decaySec = i === notes.length - 1 ? 0.55 : 0.34;

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(peakGain, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + decaySec);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + decaySec + 0.02);
    }
  }

  /**
   * Cleanly releases all Web Audio API resources and listeners.
   */
  public dispose(): void {
    if (this.visibilityListenerBound && typeof document !== 'undefined') {
      document.removeEventListener(
        'visibilitychange',
        this.handleVisibilityChange,
      );
      this.visibilityListenerBound = false;
    }

    try {
      this.breathSource?.stop();
    } catch {
      // Node may already be stopped
    }
    try {
      this.flatlineOsc?.stop();
    } catch {
      // Node may already be stopped
    }

    this.breathSource?.disconnect();
    this.breathFilter?.disconnect();
    this.breathGain?.disconnect();
    this.flatlineOsc?.disconnect();
    this.flatlineFilter?.disconnect();
    this.flatlineGain?.disconnect();
    this.masterGain?.disconnect();

    this.breathSource = null;
    this.breathFilter = null;
    this.breathGain = null;
    this.breathNoiseBuffer = null;
    this.flatlineOsc = null;
    this.flatlineFilter = null;
    this.flatlineGain = null;
    this.masterGain = null;

    if (this.ctx) {
      const closingCtx = this.ctx;
      this.ctx = null;
      void closingCtx.close().catch(() => {});
    }

    this.unlocked = false;
    this.playbackActive = false;
    this.hasSyncedPhase = false;
    this.prevArrestOrDeceased = false;
  }

  private buildAudioGraph(ctx: AudioContext): void {
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, ctx.currentTime);
    masterGain.connect(ctx.destination);
    this.masterGain = masterGain;

    // Persistent Respiratory Breathing Loop (1 reusable buffer, zero per-frame allocations)
    this.breathNoiseBuffer = createReusableBreathNoiseBuffer(ctx);

    const breathSource = ctx.createBufferSource();
    breathSource.buffer = this.breathNoiseBuffer;
    breathSource.loop = true;

    const breathFilter = ctx.createBiquadFilter();
    breathFilter.type = 'bandpass';
    breathFilter.frequency.setValueAtTime(420, ctx.currentTime);
    breathFilter.Q.setValueAtTime(1.4, ctx.currentTime);

    const breathGain = ctx.createGain();
    breathGain.gain.setValueAtTime(0, ctx.currentTime);

    breathSource.connect(breathFilter);
    breathFilter.connect(breathGain);
    breathGain.connect(masterGain);
    breathSource.start(ctx.currentTime);

    this.breathSource = breathSource;
    this.breathFilter = breathFilter;
    this.breathGain = breathGain;

    // Persistent Flatline Oscillator (muted at 0 unless cardiac arrest / deceased)
    const flatlineOsc = ctx.createOscillator();
    flatlineOsc.type = 'sine';
    flatlineOsc.frequency.setValueAtTime(440, ctx.currentTime);

    const flatlineFilter = ctx.createBiquadFilter();
    flatlineFilter.type = 'lowpass';
    flatlineFilter.frequency.setValueAtTime(1100, ctx.currentTime);

    const flatlineGain = ctx.createGain();
    flatlineGain.gain.setValueAtTime(0, ctx.currentTime);

    flatlineOsc.connect(flatlineFilter);
    flatlineFilter.connect(flatlineGain);
    flatlineGain.connect(masterGain);
    flatlineOsc.start(ctx.currentTime);

    this.flatlineOsc = flatlineOsc;
    this.flatlineFilter = flatlineFilter;
    this.flatlineGain = flatlineGain;
  }

  private shouldRunAudio(): boolean {
    return (
      this.unlocked &&
      this.enabled &&
      this.playbackActive &&
      !this.isDocumentHidden
    );
  }

  private applyMasterGain(): void {
    if (!this.ctx || !this.masterGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const target = this.shouldRunAudio() ? clamp(this.masterVolume, 0, 1) : 0;
    this.masterGain.gain.setTargetAtTime(target, now, 0.035);
  }

  private applyPlaybackState(): void {
    if (!this.ctx || !this.masterGain) {
      return;
    }

    const active = this.shouldRunAudio();
    this.applyMasterGain();

    if (!active) {
      this.silenceBreathing();
      this.silenceFlatline();
      if (this.ctx.state === 'running') {
        void this.ctx.suspend().catch(() => {});
      }
    } else if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
  }

  private silenceBreathing(): void {
    if (!this.ctx || !this.breathGain) return;
    this.breathGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
  }

  private silenceFlatline(): void {
    if (!this.ctx || !this.flatlineGain) return;
    this.flatlineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.03);
  }

  /**
   * Channel 1: Realistic low-frequency cardiac Lub (S1) / Dub (S2) thump.
   */
  private triggerHeartSound(
    time: number,
    kind: 'lub' | 'dub',
    bpm: number,
    outputFactor: number,
  ): void {
    if (!this.ctx || !this.masterGain) return;

    const isLub = kind === 'lub';
    // Tighten envelope slightly during high BPM tachycardia so beats never smear
    const paceScale = clamp(72 / Math.max(40, bpm), 0.6, 1.15);

    const oscBody = this.ctx.createOscillator();
    const oscSub = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    if (isLub) {
      // S1 "Lub": Warm, deeper valve closure (~55-68 Hz pitch sweep)
      oscBody.type = 'triangle';
      oscBody.frequency.setValueAtTime(68, time);
      oscBody.frequency.exponentialRampToValueAtTime(52, time + 0.11 * paceScale);

      oscSub.type = 'sine';
      oscSub.frequency.setValueAtTime(60, time);
      oscSub.frequency.exponentialRampToValueAtTime(44, time + 0.12 * paceScale);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(155, time);
      filter.Q.setValueAtTime(1.5, time);
    } else {
      // S2 "Dub": Slightly crisper, higher-pitched semilunar valve snap (~75-92 Hz)
      oscBody.type = 'triangle';
      oscBody.frequency.setValueAtTime(92, time);
      oscBody.frequency.exponentialRampToValueAtTime(72, time + 0.08 * paceScale);

      oscSub.type = 'sine';
      oscSub.frequency.setValueAtTime(82, time);
      oscSub.frequency.exponentialRampToValueAtTime(62, time + 0.085 * paceScale);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(220, time);
      filter.Q.setValueAtTime(1.8, time);
    }

    const peak = (isLub ? 0.42 : 0.31) * (0.65 + 0.35 * outputFactor);
    const attackSec = isLub ? 0.008 : 0.005;
    const decaySec = (isLub ? 0.135 : 0.095) * paceScale;

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + attackSec);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + attackSec + decaySec);

    oscBody.connect(filter);
    oscSub.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    const stopTime = time + attackSec + decaySec + 0.025;
    oscBody.start(time);
    oscSub.start(time);
    oscBody.stop(stopTime);
    oscSub.stop(stopTime);
  }

  /**
   * Channel 2: Smooth pink-noise bandpass respiratory airflow synced to breathPhase.
   */
  private updateBreathingChannel(
    now: number,
    engine: PhysiologyEngine,
    arrestOrDeceased: boolean,
  ): void {
    if (!this.breathGain || !this.breathFilter) return;

    if (
      !this.breathingEnabled ||
      arrestOrDeceased ||
      engine.respiratoryRate <= 0
    ) {
      this.breathGain.gain.setTargetAtTime(0, now, 0.06);
      return;
    }

    const p = ((engine.breathPhase % 1) + 1) % 1;
    const isInhale = p < 0.5;
    const subPhase = isInhale ? p / 0.5 : (p - 0.5) / 0.5;

    // Smooth bell-shaped airflow curve peaking mid-inhale and softening on exhale
    const rawAirflow = Math.sin(subPhase * Math.PI);
    const shapedFlow = Math.pow(Math.max(0, rawAirflow), 1.25);

    const bronchoNorm = clamp(engine.bronchoconstriction / 100, 0, 1);
    const isAsthmaActive =
      engine.respiratoryCondition === 'asthma' || bronchoNorm > 0.18;
    const rrIntensity = clamp((engine.respiratoryRate - 10) / 22, 0, 1);

    // Center frequency in ~320-650 Hz (tighter/higher resonance during asthma bronchoconstriction)
    const baseFreq = isInhale ? 465 : 345;
    const asthmaFreqShift = isAsthmaActive ? bronchoNorm * 185 : 0;
    const targetFreq = clamp(
      baseFreq + asthmaFreqShift + shapedFlow * 45,
      320,
      650,
    );

    // Narrower Q during bronchoconstriction gives subtle wheezing air resistance
    const targetQ = isAsthmaActive ? 1.45 + bronchoNorm * 2.8 : 1.35;

    // Subtle, soothing overall level so breathing blends organically beneath heartbeat
    const baseAmplitude = isInhale ? 0.095 : 0.072;
    const exertionBoost = 1 + rrIntensity * 0.35 + bronchoNorm * 0.25;
    const targetGain = shapedFlow * baseAmplitude * exertionBoost;

    this.breathFilter.frequency.setTargetAtTime(targetFreq, now, 0.06);
    this.breathFilter.Q.setTargetAtTime(targetQ, now, 0.08);
    this.breathGain.gain.setTargetAtTime(targetGain, now, 0.05);
  }

  /**
   * Channel 3a: Crisp 65ms clinical ECG R-wave beep with authentic SpO2 pitch modulation.
   * ~880 Hz at 98–100% SpO2, smoothly dropping toward ~520 Hz as SpO2 drops.
   */
  private triggerEcgBeep(
    time: number,
    oxygen: number,
    isArrhythmia: boolean,
  ): void {
    if (!this.ctx || !this.masterGain) return;

    const clampedO2 = clamp(oxygen, 60, 100);
    const spo2Ratio = (clampedO2 - 60) / 40; // 0 at 60%, 1 at 100%
    const freq = 520 + spo2Ratio * 360; // 520 Hz -> 880 Hz

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    const beepDuration = 0.065; // 65 ms crisp clinical ping
    const peakGain = isArrhythmia ? 0.072 : 0.065;

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peakGain, time + 0.004);
    gain.gain.setValueAtTime(peakGain, time + beepDuration - 0.016);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + beepDuration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + beepDuration + 0.015);
  }

  /**
   * Channel 3b: Soft non-harsh continuous 440 Hz flatline tone during cardiac arrest / death.
   */
  private updateFlatlineChannel(now: number, arrestOrDeceased: boolean): void {
    if (!this.flatlineGain) return;

    const shouldPlayFlatline =
      this.ecgBeepEnabled && arrestOrDeceased && this.shouldRunAudio();

    const targetGain = shouldPlayFlatline ? 0.045 : 0;
    const timeConstant = shouldPlayFlatline ? 0.08 : 0.03;
    this.flatlineGain.gain.setTargetAtTime(targetGain, now, timeConstant);
  }
}

export const bioAudioEngine = new BioAudioEngine();

export function playDefibCue(): void {
  bioAudioEngine.playDefibCue();
}

export function playSuccessCue(): void {
  bioAudioEngine.playSuccessCue();
}
