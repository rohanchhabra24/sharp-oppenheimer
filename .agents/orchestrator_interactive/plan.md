# Plan: Quantum Explainer Interactive Features Implementation

This plan outlines the systematic implementation of interactive features and animations for the Quantum Explainer website.

## Phase 1: Preparation & Setup
- [x] Create coord files: `ORIGINAL_REQUEST.md`, `BRIEFING.md`, `progress.md`, `plan.md`.
- [x] Establish `PROJECT.md` for interactive features phase.

## Phase 2: Sequential Milestone Implementation
We will implement the features milestone-by-milestone, feature-by-feature, using the Explorer -> Worker -> Reviewer -> Challenger -> Auditor cycle.

### Milestone 1: Hero & Chapter 2 Features
- **Feature 1.1: Scroll-Linked Title Transformation (Hero)**
  - Morph subhead text ("the machine that thinks in maybes") into an animated qubit dot as user scrolls.
- **Feature 1.2: Toggleable Analogy Switch (Chapter 2)**
  - Switch between "coin" and "ripple" animations.
- **Feature 1.3: Tap-to-Collapse Interaction (Chapter 2)**
  - Qubit spins and collapses with Born rule probability readout.

### Milestone 2: Chapter 3 Core Features (Part 1)
- **Feature 2.1: Mini Bloch Sphere Interactivity (Section 3.1 & 3.6)**
  - Add X, Z, H buttons to rotate the sphere point with live readouts of theta, phi, and amplitudes.
- **Feature 2.2: Superposition Sandbox (Section 3.2)**
  - Hadamard button + Measure 100 times button with fast loop and live 50/50 bar chart tallying.
- **Feature 2.3: Entanglement Correlator (Section 3.3)**
  - Spin/measure one sphere to make the other snap instantly, showing No-Communication Theorem note.

### Milestone 3: Chapter 3 Core Features (Part 2)
- **Feature 3.1: Interference Playground (Section 3.4)**
  - Phase dial to shift waves from constructive to destructive reinforcement in real-time.
- **Feature 3.2: Tiny Circuit Builder (Section 3.6 & 3.7)**
  - Drag-and-drop/clickable gate wire builder with 2-3 qubits, 4-5 gate types, and live probability bars.

### Milestone 4: Chapter 4 Hardware & Problem Classes
- **Feature 4.1: Filterable Hardware Cards (Chapter 4)**
  - Flip/expand static comparison table into cards showing tradeoffs and visuals.
- **Feature 4.2: Coherence-Time Race Animation (Chapter 4)**
  - Horizontal bar timer race comparing qubit lifetime (micro vs milliseconds).
- **Feature 4.3: Annealer vs Universal Toggle (Section 4.1)**
  - Energy landscape ball-rolling vs sequence of discrete gates animations.
- **Feature 4.4: Cross-Cutting Hover-Map (Section 4.6)**
  - Highlight industries connected to problem classes dynamically.

### Milestone 5: Chapter 5 Industry Deep Dive
- **Feature 5.1: Animated QUBO Optimization (Chapter 5)**
  - Selector tab to update a shared node-weighted graph settling into optimal configuration.
- **Feature 5.2: Shor's QFT Clock Animation (Section 5.4)**
  - Visualizing period-finding patterns locking into place.
- **Feature 5.3: "Harvest Now, Decrypt Later" Timeline (Section 5.4)**
  - Timeline slider displaying data vulnerability based on year/marker.

### Milestone 6: Chapter 6 & 7 Future & Roadmap
- **Feature 6.1: Scrubbable Roadmap Timeline (Chapter 6)**
  - Horizontal scrubber updating qubit/error-rate numbers.
- **Feature 6.2: NISQ vs FTQC Noise Visualization (Chapter 6)**
  - Wobbly qubit (NISQ) vs steady logical qubit (FTQC).
- **Feature 6.3: Quiz Cards (Chapter 7)**
  - Tap-to-reveal question cards testing core ideas.

### Milestone 7: Chapter 8, 9 & Site-wide Features
- **Feature 7.1: True/False Gamified Flip Cards (Chapter 8)**
  - Flip misconceptions to reveal "why" with score tracking.
- **Feature 7.2: Hover-Linked Glossary Terms (Chapter 9)**
  - Bolded terms trigger glossary definition tooltips.
- **Feature 7.3: Site-wide Enhancements**
  - Optional ambient audio hum, Try it yourself CTAs, Accessibility (reduced motion), Mobile 2D fallbacks.

## Phase 3: Final Verification & Handover
- Run complete E2E testing/verification.
- Perform final audit.
- Write handoff.md.
