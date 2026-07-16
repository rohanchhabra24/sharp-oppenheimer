# Plan: Quantum Explainer UI/UX Fixes

This plan outlines the orchestrator strategy for identifying and fixing pop-up overflow and content visibility issues on the Quantum Explainer website.

## Steps

1. **Initialization** [Done]
   - Initialize coordination files: `ORIGINAL_REQUEST.md`, `BRIEFING.md`, `progress.md`, `plan.md`, `context.md`.
   - Setup project-wide `PROJECT.md` if not already present.

2. **Exploration** [Pending]
   - Spawn 3 Explorer agents (`teamwork_preview_explorer`) to investigate the codebase.
   - Specifically investigate:
     - The HTML element `#reveal-card` (styles, scripts, height constraint, overflow behavior).
     - The sections "Common Misconceptions" (Section 7), "Glossary of Terms" (Section 9), and "Where it's actually being used" (Section 5).
     - Look for GSAP ScrollTrigger configurations, CSS rules (opacity, visibility, transform, height, display), or layout conflicts that prevent them from displaying or transitioning to `opacity: 1`.

3. **Synthesis** [Pending]
   - Aggregate findings from the 3 Explorer agents into a consolidated strategy.

4. **Implementation** [Pending]
   - Spawn a Worker agent (`teamwork_preview_worker`) to implement the changes according to the synthesized strategy.
   - Worker must test that the build compiles successfully with `npm run build`.

5. **Review** [Pending]
   - Spawn 2 Reviewer agents (`teamwork_preview_reviewer`) to verify the fixes independently.
   - Verify:
     - `#reveal-card` has a height limit and is scrollable.
     - Sections 5, 7, and 9 correctly transition to opacity: 1 and are visible when scrolled into view.
     - No compilation or build errors.

6. **Challenger Verification** [Pending]
   - Spawn 2 Challenger agents (`teamwork_preview_challenger`) to run verification.

7. **Audit** [Pending]
   - Spawn a Forensic Auditor agent (`teamwork_preview_auditor`) to verify authenticity/integrity.

8. **Conclusion & Handover** [Pending]
   - Report final completion and verified status back to the Sentinel.
