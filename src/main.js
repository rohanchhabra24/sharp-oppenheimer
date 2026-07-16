import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import './styles/index.css';
import { initChandelier, updateChandelier } from './chandelier.js';
import { initBlochSphere } from './blochSphere.js';
import { initChildParticles, triggerCollapse } from './childParticles.js';
import { initAnimations, getScrollProgress } from './animations.js';
import { initIndustryMap } from './industryMap.js';
import { initModal } from './modal.js';
import { initTracker } from './tracker.js';
import { initAnalogySwitch } from './analogySwitch.js';
import { initQubitPlayground } from './qubitPlayground.js';
import { initSuperpositionSandbox } from './superpositionSandbox.js';
import { initInterferencePG } from './interferencePG.js';
import { initFlipCards } from './flipCards.js';
import { initGlossaryTooltips } from './glossaryTooltips.js';
import { initCoherenceRace } from './coherenceRace.js';
import { initHarvestTimeline } from './harvestTimeline.js';
import { initNisqViz } from './nisqViz.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const lenis = new Lenis();
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => { lenis.raf(time * 1000); });
gsap.ticker.lagSmoothing(0);

// Unified function to recreate ScrollTriggers when page heights or visibility change
function setupScrollTriggers() {
  // Kill all existing ScrollTriggers to prevent spacer calculations colliding
  ScrollTrigger.getAll().forEach(t => t.kill());

  // Re-run animations initialization
  try {
    initAnimations();
  } catch(e) {
    console.error('Animations init failed:', e);
  }

  // Re-run Chandelier scroll link
  try {
    ScrollTrigger.create({
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      onUpdate: (self) => updateChandelier(self.progress),
    });
  } catch(e) {
    console.error('Chandelier ScrollTrigger failed:', e);
  }

  // Force ScrollTrigger to recalculate offset heights immediately
  ScrollTrigger.refresh();
}

document.addEventListener('DOMContentLoaded', () => {
  // Setup ScrollTriggers initially
  setupScrollTriggers();

  try { initChandelier('chandelier-container'); } catch(e) { console.error('Chandelier:', e); }
  try { initChildParticles('child-particle-container'); } catch(e) { console.error('Child particles:', e); }
  try { initBlochSphere('bloch-sphere-container', { entangled: false }); } catch(e) { console.error('Bloch sphere:', e); }
  try { initBlochSphere('entanglement-container', { entangled: true }); } catch(e) { console.error('Entangled spheres:', e); }
  try { initIndustryMap(); } catch(e) { console.error('Industry map:', e); }
  try { initModal(); } catch(e) { console.error('Modal:', e); }
  try { initTracker(); } catch(e) { console.error('Tracker:', e); }
  try { initAnalogySwitch(); } catch(e) { console.error('Analogy switch:', e); }
  try { initQubitPlayground(); } catch(e) { console.error('Qubit playground:', e); }
  try { initSuperpositionSandbox(); } catch(e) { console.error('Superposition sandbox:', e); }
  try { initInterferencePG(); } catch(e) { console.error('Interference playground:', e); }
  try { initFlipCards(); } catch(e) { console.error('Flip cards:', e); }
  try { initGlossaryTooltips(); } catch(e) { console.error('Glossary tooltips:', e); }
  try { initCoherenceRace(); } catch(e) { console.error('Coherence race:', e); }
  try { initHarvestTimeline(); } catch(e) { console.error('Harvest timeline:', e); }
  try { initNisqViz(); } catch(e) { console.error('NISQ viz:', e); }

  const revealCard = document.getElementById('reveal-card');
  const continueBtn = document.getElementById('continue-btn');
  const childContainer = document.getElementById('child-particle-container');
  const startLearningBtn = document.getElementById('start-learning-btn');

  // Track Switch Logic
  const trackSwitch = document.getElementById('track-switch');
  const simpleLabel = document.querySelector('.simple-label');
  const technicalLabel = document.querySelector('.technical-label');

  if (trackSwitch) {
    trackSwitch.addEventListener('click', () => {
      const currentTrack = document.body.dataset.track;
      const nextTrack = currentTrack === 'simple' ? 'technical' : 'simple';
      document.body.dataset.track = nextTrack;

      if (nextTrack === 'simple') {
        simpleLabel.classList.add('active');
        technicalLabel.classList.remove('active');
      } else {
        technicalLabel.classList.add('active');
        simpleLabel.classList.remove('active');
      }

      // Rebuild and refresh all scroll triggers since section heights have changed
      setupScrollTriggers();

      // Additional delayed refresh to allow elements to settle in rendering tree
      setTimeout(() => {
        ScrollTrigger.refresh();
      }, 100);
      setTimeout(() => {
        ScrollTrigger.refresh();
      }, 500);
    });
  }

  // Glossary Toggle Logic
  const glossaryBtn = document.getElementById('glossary-toggle-btn');
  const glossaryDrawer = document.getElementById('glossary-drawer');

  if (glossaryBtn && glossaryDrawer) {
    glossaryBtn.addEventListener('click', () => {
      const isOpen = glossaryDrawer.classList.contains('open');
      if (isOpen) {
        glossaryDrawer.classList.remove('open');
        glossaryBtn.setAttribute('aria-expanded', 'false');
        glossaryBtn.textContent = 'Show Glossary';
      } else {
        glossaryDrawer.classList.add('open');
        glossaryBtn.setAttribute('aria-expanded', 'true');
        glossaryBtn.textContent = 'Hide Glossary';
      }

      // Refresh ScrollTrigger once the drawer layout shift transition completes
      setTimeout(() => {
        ScrollTrigger.refresh();
      }, 600);
    });
  }

  if (childContainer) {
    childContainer.addEventListener('click', () => {
      triggerCollapse(() => {
        if (revealCard) { revealCard.dataset.state = 'expanded'; revealCard.focus(); }
      });
    });
    childContainer.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); childContainer.click(); }
    });
  }

  // Close reveal card via × button or Escape key
  const closeRevealBtn = document.getElementById('reveal-card-close');
  function closeRevealCard() {
    if (revealCard) revealCard.dataset.state = 'collapsed';
  }
  if (closeRevealBtn) closeRevealBtn.addEventListener('click', closeRevealCard);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && revealCard && revealCard.dataset.state === 'expanded') {
      closeRevealCard();
    }
  });

  if (continueBtn) {
    continueBtn.addEventListener('click', () => {
      closeRevealCard();
      lenis.scrollTo('#technical', { duration: 1.5 });
    });
  }

  if (startLearningBtn) {
    startLearningBtn.addEventListener('click', () => {
      lenis.scrollTo('#roadmap', { duration: 1.5 });
    });
  }

  // Gallery scroll nav buttons
  const galleryTrack = document.getElementById('gallery-track');
  const galleryPrev = document.getElementById('gallery-prev');
  const galleryNext = document.getElementById('gallery-next');
  if (galleryTrack && galleryPrev && galleryNext) {
    galleryPrev.addEventListener('click', () => {
      const slide = galleryTrack.querySelector('.gallery-slide');
      const jump = slide ? slide.offsetWidth * 1.2 : 600;
      galleryTrack.scrollBy({ left: -jump, behavior: 'smooth' });
    });
    galleryNext.addEventListener('click', () => {
      const slide = galleryTrack.querySelector('.gallery-slide');
      const jump = slide ? slide.offsetWidth * 1.2 : 600;
      galleryTrack.scrollBy({ left: jump, behavior: 'smooth' });
    });
  }

  // Timeline scroll nav buttons
  const timelineEl = document.getElementById('timeline');
  const timelinePrev = document.getElementById('timeline-prev');
  const timelineNext = document.getElementById('timeline-next');
  if (timelineEl && timelinePrev && timelineNext) {
    timelinePrev.addEventListener('click', () => {
      const beat = timelineEl.querySelector('.timeline-beat');
      const jump = beat ? beat.offsetWidth * 1.2 : 500;
      timelineEl.scrollBy({ left: -jump, behavior: 'smooth' });
    });
    timelineNext.addEventListener('click', () => {
      const beat = timelineEl.querySelector('.timeline-beat');
      const jump = beat ? beat.offsetWidth * 1.2 : 500;
      timelineEl.scrollBy({ left: jump, behavior: 'smooth' });
    });
  }

  // Global window load event to finalize layout heights after Three.js meshes and web fonts are fully loaded
  window.addEventListener('load', () => {
    ScrollTrigger.refresh();
  });

  // Refresh ScrollTrigger on window resize
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 200);
  });
});
