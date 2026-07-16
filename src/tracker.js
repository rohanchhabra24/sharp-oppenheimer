export function initTracker() {
  const STORAGE_KEY = 'quantum_explainer_progress';
  const totalItems = 4; // Phase 0 (2) + Phase 1 (2) + Phase 2 (1) + Phase 3 (1) = 6 resources. Wait, my HTML has 6 cards. Let's count them dynamically.
  
  const resourceCards = document.querySelectorAll('.resource-card');
  const totalResources = resourceCards.length;
  
  const fillBar = document.getElementById('tracker-fill');
  const pctText = document.getElementById('progress-pct');
  const modalCheckbox = document.getElementById('modal-mark-done');
  const modalOverlay = document.getElementById('video-modal');

  // Load from local storage
  let completedIds = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

  const updateUI = () => {
    if (totalResources === 0) return;
    const pct = Math.round((completedIds.length / totalResources) * 100);
    if (fillBar) fillBar.style.width = `${pct}%`;
    if (pctText) pctText.innerText = pct;

    // Update cards UI
    resourceCards.forEach(card => {
      const id = card.getAttribute('data-id');
      if (completedIds.includes(id)) {
        card.classList.add('completed');
        card.querySelector('.card-action').innerText = 'Completed ✓';
      } else {
        card.classList.remove('completed');
        // Reset text based on some heuristic or leave it alone.
      }
    });

    // Update phase UI
    document.querySelectorAll('.roadmap-phase').forEach(phase => {
      const cardsInPhase = Array.from(phase.querySelectorAll('.resource-card'));
      const allDone = cardsInPhase.length > 0 && cardsInPhase.every(c => completedIds.includes(c.getAttribute('data-id')));
      if (allDone) {
        phase.classList.add('completed');
      } else {
        phase.classList.remove('completed');
      }
    });
  };

  // Listen to modal open to set checkbox state
  window.addEventListener('modal-opened', (e) => {
    const id = e.detail.id;
    if (modalCheckbox) {
      modalCheckbox.checked = completedIds.includes(id);
    }
  });

  // Handle checkbox toggle
  if (modalCheckbox) {
    modalCheckbox.addEventListener('change', (e) => {
      const currentId = modalOverlay.getAttribute('data-current-id');
      if (!currentId) return;

      if (e.target.checked) {
        if (!completedIds.includes(currentId)) completedIds.push(currentId);
      } else {
        completedIds = completedIds.filter(id => id !== currentId);
      }
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completedIds));
      updateUI();
    });
  }

  // Initial render
  updateUI();
}
