# BioPolis (زیست‌شهر) — Strict Agent Rules & Architecture

## 1. Core Technical Standards (NON-NEGOTIABLE)
- Stack: React, TypeScript, Tailwind CSS, Vanilla Three.js, Web Audio API, Capacitor (Android/iOS offline-first).
- 100% Procedural & Offline: NEVER import external `.glb` models, heavy textures, or external audio/media. Generate all 3D geometry and Web Audio sounds procedurally in code.
- Modular Isolation: Implement ALL Phase 61+ gameplay logic inside `src/gameplay/` and UI inside `src/ui/gameplay/`. NEVER cause regressions in the core 11-system simulator.
- Mobile WebGL Optimization:
  - Zero per-frame allocations inside animation loops (reuse `SCRATCH_VEC3`, `SCRATCH_COLOR`).
  - Throttle React state updates from the 3D loop to ~6–8 Hz.
  - Always clean up scene memory with `disposeObject3D` when exiting a scene/mode.
- UI, Localization & Storage:
  - Bilingual: Persian (`dir="rtl"`) default + English (`dir="ltr"`).
  - Theme: Medical Glass (dark glassmorphism). Prevent overlapping modals.
  - Android Back button support via `nativeBridge.ts`.
  - Unified persistence in `biopolis_save_v1` — NEVER break backward compatibility of existing saves.

## 2. Strict Git & Branching Workflow
- NEVER commit or push directly to `main` or `master`.
- Before editing ANY file for a new phase:
  1. Run `git status` to ensure a clean workspace.
  2. Sync main: `git checkout main && git pull origin main`
  3. Create a phase branch: `git checkout -b phase/<number>-<short-kebab-name>`
- NEVER merge into `main`. Stop after pushing the branch and report the branch name and summary to the user.

## 3. Mandatory Critique & QA Gate
Before committing, act as a strict QA Reviewer:
1. Run `npx tsc --noEmit` and `npm run build`. Fix all errors until both pass cleanly.
2. Audit new Three.js/React code for: per-frame allocations, missing `disposeObject3D`, modal overlaps, RTL layout issues, and broken `biopolis_save_v1` fields.

## 4. Living Memory
At the end of every phase, update `CURRENT_STATE.md` (keep it under 40 lines), then commit and push:
`git add . && git commit -m "feat(phase-X): <short summary>" && git push -u origin HEAD`