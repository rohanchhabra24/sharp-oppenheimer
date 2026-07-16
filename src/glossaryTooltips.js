/**
 * glossaryTooltips.js
 *
 * Feature 9.1 — Hover-Linked Glossary Tooltips
 * Scans all <strong> elements across the page for terms matching
 * the glossary, and wraps them in a tooltip so the definition appears
 * on hover/tap without navigating away from the reading context.
 */

// Master glossary: term → definition (must match content.md / glossary section)
const GLOSSARY = {
  'qubit': 'The basic unit of quantum information; a two-level quantum system that can exist in a superposition of |0⟩ and |1⟩.',
  'qubits': 'The basic unit of quantum information; a two-level quantum system that can exist in a superposition of |0⟩ and |1⟩.',
  'superposition': 'A quantum state that is a weighted linear combination of basis states, characterized by both magnitude (weight) and relative phase.',
  'entanglement': 'A quantum-mechanical link between qubits such that their states cannot be described independently, enabling stronger-than-classical correlations.',
  'entangled': 'Quantum-mechanically linked, such that the joint state cannot be factored into independent single-qubit states.',
  'interference': 'The reinforcement (constructive) or cancellation (destructive) of quantum amplitudes based on their relative phase directions.',
  'amplitude': 'The complex coefficient on a basis state. The squared magnitude yields the probability of collapse to that state (Born rule).',
  'amplitudes': 'Complex coefficients on basis states. Their squared magnitudes yield probabilities (Born rule).',
  'bloch sphere': 'A geometric representation of a single qubit\'s state space as a point on the surface of a three-dimensional unit sphere.',
  'decoherence': 'The loss of quantum coherence due to unwanted environmental interactions.',
  'gate': 'A reversible operation applied to one or more qubits, represented as a unitary matrix (e.g., Hadamard, CNOT).',
  'gates': 'Reversible operations applied to qubits, represented as unitary matrices.',
  'circuit': 'A sequence of quantum gates applied to qubits, ending in measurement to read out computational results.',
  'nisq': 'Noisy Intermediate-Scale Quantum — the current hardware era lacking full error correction and having high gate error rates.',
  'logical qubit': 'An error-corrected qubit built by combining many noisy physical qubits via redundancy (e.g., surface codes).',
  'logical qubits': 'Error-corrected qubits built by combining many noisy physical qubits via redundancy (e.g., surface codes).',
  'qubo': 'Quadratic Unconstrained Binary Optimization — a mathematical formulation for combinatorial optimization problems that maps onto quantum annealers and QAOA.',
  'qaoa': 'Quantum Approximate Optimization Algorithm — a hybrid variational algorithm where a classical optimizer tunes parameters in a quantum circuit to solve QUBOs.',
  'vqe': 'Variational Quantum Eigensolver — a hybrid algorithm mapping molecular Hamiltonians onto qubits to solve ground-state energies.',
  'quantum annealing': 'A hardware framework (like D-Wave) specialized for solving optimization problems by physically relaxing qubits into the lowest energy configuration.',
  'no-communication theorem': 'A mathematical proof showing that quantum entanglement cannot be used to transmit controllable information faster than light.',
  'born rule': 'The rule stating that the probability of a measurement outcome equals the squared magnitude of the corresponding amplitude.',
  'hadamard': 'The Hadamard gate (H) creates equal superposition from |0⟩: H|0⟩ = (|0⟩ + |1⟩)/√2.',
  'pqc': 'Post-Quantum Cryptography — encryption algorithms designed to resist attacks from both classical and quantum computers.',
  'post-quantum cryptography': 'Cryptographic standards designed to remain secure even against large quantum computers using Shor\'s algorithm.',
  'shor\'s algorithm': 'A quantum algorithm that factors large integers in polynomial time using the Quantum Fourier Transform, threatening RSA encryption.',
  'grover\'s algorithm': 'A quantum search algorithm providing a quadratic speedup over classical search for unstructured databases.',
  'quantum fourier transform': 'The QFT — a quantum analogue of the classical Fourier transform used in Shor\'s algorithm and phase estimation.',
  'qft': 'Quantum Fourier Transform — a quantum analogue of the classical Fourier transform, central to Shor\'s algorithm.',
};

let activeTooltip = null;

function createTooltip(definition) {
  const tip = document.createElement('div');
  tip.className = 'glossary-tooltip';
  tip.setAttribute('role', 'tooltip');
  tip.textContent = definition;
  return tip;
}

function positionTooltip(tip, anchor) {
  const rect = anchor.getBoundingClientRect();
  const scrollY = window.scrollY;
  const scrollX = window.scrollX;

  // Default: above the anchor
  let top = rect.top + scrollY - tip.offsetHeight - 10;
  let left = rect.left + scrollX + rect.width / 2 - tip.offsetWidth / 2;

  // Clamp horizontally
  const margin = 12;
  if (left < margin) left = margin;
  if (left + tip.offsetWidth > window.innerWidth - margin) {
    left = window.innerWidth - margin - tip.offsetWidth;
  }

  // If above viewport, flip below
  if (top < scrollY + 10) {
    top = rect.bottom + scrollY + 10;
  }

  tip.style.top = `${top}px`;
  tip.style.left = `${left}px`;
}

function showTooltip(anchor, definition) {
  hideTooltip();
  const tip = createTooltip(definition);
  document.body.appendChild(tip);
  activeTooltip = tip;
  // Position after render (need offsetHeight to be computed)
  requestAnimationFrame(() => {
    positionTooltip(tip, anchor);
    tip.classList.add('visible');
  });
}

function hideTooltip() {
  if (activeTooltip) {
    activeTooltip.remove();
    activeTooltip = null;
  }
}

function findGlossaryDefinition(text) {
  const lower = text.toLowerCase().trim();
  // Exact match first
  if (GLOSSARY[lower]) return GLOSSARY[lower];
  // Partial match for compound terms
  for (const term of Object.keys(GLOSSARY)) {
    if (lower.includes(term) || term.includes(lower)) {
      return GLOSSARY[term];
    }
  }
  return null;
}

export function initGlossaryTooltips() {
  // Don't run inside the glossary drawer itself
  const sections = document.querySelectorAll('section:not(#glossary), .reveal-card');

  sections.forEach((section) => {
    // Target <strong> elements with bolded terms
    const strongs = section.querySelectorAll('strong');
    strongs.forEach((el) => {
      const text = el.textContent;
      const definition = findGlossaryDefinition(text);
      if (!definition) return;

      // Mark as a glossary link
      el.classList.add('glossary-term-link');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-describedby', 'glossary-tooltip-live');

      el.addEventListener('mouseenter', () => showTooltip(el, definition));
      el.addEventListener('mouseleave', hideTooltip);
      el.addEventListener('focus', () => showTooltip(el, definition));
      el.addEventListener('blur', hideTooltip);
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (activeTooltip) {
          hideTooltip();
        } else {
          showTooltip(el, definition);
        }
      });
    });
  });

  // Close on outside click
  document.addEventListener('click', hideTooltip);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hideTooltip();
  });
}
