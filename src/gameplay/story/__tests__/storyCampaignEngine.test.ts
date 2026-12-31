import { describe, expect, it } from 'vitest';
import {
  appendStoryFlagRing,
  MAX_STORY_FLAGS,
  resolveNeutroDialogue,
  sanitizeEffectForSensoryLock,
  sanitizeStoryProgress,
} from '../storyCampaignEngine';
import { STORY_CALM_STATIONS, STORY_MAIN_EPISODES } from '../storyEpisodesData';
import type { StoryFlagKey, StoryVisualEffect } from '../storyTypes';
import { TRANSLATIONS } from '../../../i18n/translations';

describe('BioPolis v3.2 Story Campaign Engine', () => {
  it('enforces hard autism sensory lock by stripping shock, siren_115, cameraShake, and timers', () => {
    const stressfulEffect: StoryVisualEffect = {
      organTarget: 'heart',
      cutawayAxis: 'coronal',
      xrayFocus: true,
      pulseType: 'shock',
      bpmTarget: 118,
      toneHz: 340,
      audioLayer: 'siren_115',
      cameraShake: true,
      hasTimerSec: 60,
    };

    const filtered = sanitizeEffectForSensoryLock(stressfulEffect, true);
    expect(filtered.pulseType).toBe('heal');
    expect(filtered.audioLayer).toBe('pink_noise');
    expect(filtered.cameraShake).toBe(false);
    expect(filtered.hasTimerSec).toBeUndefined();
    expect(filtered.bpmTarget).toBeLessThanOrEqual(64);
  });

  it('prioritizes Neutro offline AI rules in exact 1 -> 2 -> 3 -> 4 order', () => {
    // Priority 1: Autism override beats everything
    const p1 = resolveNeutroDialogue('neutro_opener', 'ep2_golden_flood', {
      roleProfile: 'autism_calm',
      autismSensoryLock: true,
      storyFlags: ['ep1_stress_adrenaline'],
      completedLabIds: ['microbiomeLab'],
      lifeBalanceScore: 95,
    });
    expect(p1.priorityMatched).toBe(1);
    expect(p1.i18nKey).toBe('storyNeutroCalmGuide');

    // Priority 2: Causal carryover flag from Ep 1 in Ep 2
    const p2 = resolveNeutroDialogue('neutro_opener', 'ep2_golden_flood', {
      roleProfile: 'explorer',
      autismSensoryLock: false,
      storyFlags: ['ep1_stress_adrenaline'],
      completedLabIds: ['microbiomeLab'],
      lifeBalanceScore: 85,
    });
    expect(p2.priorityMatched).toBe(2);
    expect(p2.i18nKey).toBe('storyNeutroEp2CarryAdrenaline');

    // Priority 3: Lab recall when no carryover slot matches
    const p3 = resolveNeutroDialogue('neutro_lab_bridge', 'ep3_gray_fog', {
      roleProfile: 'explorer',
      autismSensoryLock: false,
      storyFlags: [],
      completedLabIds: ['breathStressLab'],
      lifeBalanceScore: 60,
    });
    expect(p3.priorityMatched).toBe(3);
    expect(p3.i18nKey).toBe('storyNeutroLabRecallBreath');

    // Priority 4: Clinical role debrief on Ep 5
    const p4 = resolveNeutroDialogue('neutro_debrief', 'ep5_pulse_restored', {
      roleProfile: 'clinical_115',
      autismSensoryLock: false,
      storyFlags: [],
      completedLabIds: [],
      lifeBalanceScore: 70,
    });
    expect(p4.priorityMatched).toBe(4);
    expect(p4.i18nKey).toBe('storyNeutroDebriefClinical');
  });

  it('safely migrates corrupt save payloads and bounds story flags to ring limit', () => {
    const safe = sanitizeStoryProgress({
      currentEpisodeId: 'invalid_ep',
      storyPoints: Number.NaN,
      flags: ['ep1_gradual_dim', 'bad_flag'],
    });
    expect(safe.currentEpisodeId).toBe('hook_0_arrival');
    expect(safe.storyPoints).toBe(0);
    expect(safe.flags).toEqual(['ep1_gradual_dim']);

    let ring: StoryFlagKey[] = [];
    for (let i = 0; i < 25; i += 1) {
      ring = appendStoryFlagRing(ring, 'ep1_gradual_dim');
    }
    expect(ring.length).toBeLessThanOrEqual(MAX_STORY_FLAGS);
  });

  it('maintains 100% fa/en translation key parity for every story episode and calm station', () => {
    const fa = TRANSLATIONS.fa as Record<string, unknown>;
    const en = TRANSLATIONS.en as Record<string, unknown>;

    for (const ep of STORY_MAIN_EPISODES) {
      expect(typeof fa[ep.titleKey]).toBe('string');
      expect(typeof en[ep.titleKey]).toBe('string');
      for (const line of ep.lines) {
        expect(typeof fa[line.textKey]).toBe('string');
        expect(typeof en[line.textKey]).toBe('string');
      }
      for (const ch of ep.choices) {
        expect(typeof fa[ch.labelKey]).toBe('string');
        expect(typeof en[ch.labelKey]).toBe('string');
        expect(typeof fa[ch.outcomeKey]).toBe('string');
        expect(typeof en[ch.outcomeKey]).toBe('string');
      }
    }

    for (const st of STORY_CALM_STATIONS) {
      expect(typeof fa[st.titleKey]).toBe('string');
      expect(typeof en[st.titleKey]).toBe('string');
      expect(typeof fa[st.promptKey]).toBe('string');
      expect(typeof en[st.promptKey]).toBe('string');
      expect(typeof fa[st.stickerKey]).toBe('string');
      expect(typeof en[st.stickerKey]).toBe('string');
    }
  });
});
