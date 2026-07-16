export function initModal() {
  const modalOverlay = document.getElementById('video-modal');
  const modalClose = document.querySelector('.modal-close');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');
  const modalLink = document.getElementById('modal-link');
  const resourceCards = document.querySelectorAll('.resource-card');

  if (!modalOverlay) return;

  // Open modal when clicking a resource card
  resourceCards.forEach(card => {
    card.addEventListener('click', () => {
      const title = card.querySelector('h4').innerText;
      const desc = card.querySelector('p').innerText;
      const url = card.getAttribute('data-video');
      const id = card.getAttribute('data-id');

      modalTitle.innerText = title;
      modalDesc.innerText = desc;
      modalLink.href = url;
      
      // Store current ID on the modal for the tracker
      modalOverlay.setAttribute('data-current-id', id);

      // Check if already completed in tracker (will be handled by tracker.js via event)
      const event = new CustomEvent('modal-opened', { detail: { id } });
      window.dispatchEvent(event);

      modalOverlay.classList.remove('hidden');
      // small delay for transition
      setTimeout(() => modalOverlay.classList.add('active'), 10);
    });
  });

  // Close modal logic
  const closeModal = () => {
    modalOverlay.classList.remove('active');
    setTimeout(() => modalOverlay.classList.add('hidden'), 400); // match CSS transition
  };

  modalClose.addEventListener('click', closeModal);
  
  // Close on outside click
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
      closeModal();
    }
  });
}
