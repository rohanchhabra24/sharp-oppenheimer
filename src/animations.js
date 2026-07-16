import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const scrollProgress = {
  hero: 0,
  child: 0,
  technical: 0,
  industry: 0,
  future: 0,
};

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Helper to select only visible elements to avoid GSAP setting opacity: 0 on hidden track elements
function getVisible(parent, selector) {
  return Array.from(parent.querySelectorAll(selector)).filter(el => {
    let p = el;
    while (p && p !== parent) {
      if (window.getComputedStyle(p).display === 'none') return false;
      p = p.parentElement;
    }
    return window.getComputedStyle(el).display !== 'none';
  });
}

/* ── Hero ─────────────────────────────────────────────── */
function initHero() {
  const hero = document.querySelector('#hero');
  if (!hero) return;

  const reduced = prefersReducedMotion();

  const headline = hero.querySelector('.hero-headline');
  const subheads = getVisible(hero, '.hero-subhead');
  const scrollCue = hero.querySelector('.scroll-cue');
  const qubit = hero.querySelector('.hero-qubit-container');

  // Coordinated timeline with scrubbing & pinning
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: reduced ? 'bottom top' : '+=100vh',
      pin: !reduced,
      pinSpacing: !reduced,
      scrub: true,
      onUpdate: (self) => {
        scrollProgress.hero = self.progress;
      },
    },
  });

  // 1. Scroll cue fades out immediately (first 20% scroll)
  if (scrollCue) {
    tl.fromTo(
      scrollCue,
      { opacity: 1 },
      { opacity: 0, ease: 'none', duration: 0.2 },
      0
    );
  }

  // 2. Headline fades out and scales down slightly (40% to 80% scroll)
  if (headline) {
    tl.fromTo(
      headline,
      { opacity: 1, scale: 1 },
      { opacity: 0, scale: reduced ? 1 : 0.95, ease: 'power1.inOut', duration: 0.4 },
      0.4
    );
  }

  // 3. Subheads (active track) fade out and scale down (20% to 60% scroll)
  subheads.forEach((subhead) => {
    tl.fromTo(
      subhead,
      { opacity: 1, scale: 1 },
      { opacity: 0, scale: reduced ? 1 : 0.5, ease: 'power1.inOut', duration: 0.4 },
      0.2
    );
  });

  // 4. Qubit container fades in and scales up (40% to 80% scroll)
  if (qubit) {
    tl.fromTo(
      qubit,
      { opacity: 0, scale: reduced ? 0.5 : 0.2 },
      { opacity: 1, scale: 1, ease: 'back.out(1.7)', duration: 0.4 },
      0.4
    );
  }
}

/* ── Child Thinking ───────────────────────────────────── */
function initChildThinking() {
  const section = document.querySelector('#child-thinking');
  if (!section) return;

  const reduced = prefersReducedMotion();

  ScrollTrigger.create({
    trigger: section,
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: (self) => {
      scrollProgress.child = self.progress;
    },
  });

  const chapterLabel = section.querySelector('.chapter-label');
  if (chapterLabel) {
    gsap.fromTo(chapterLabel,
      { opacity: 0, y: reduced ? 0 : 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        scrollTrigger: {
          trigger: chapterLabel,
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  }

  const h2 = section.querySelector('h2');
  if (h2) {
    gsap.fromTo(h2,
      { opacity: 0, y: reduced ? 0 : 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        delay: 0.15,
        scrollTrigger: {
          trigger: h2,
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  }

  const particleContainer = section.querySelector('#child-particle-container');
  if (particleContainer) {
    gsap.fromTo(
      particleContainer,
      { opacity: 0 },
      {
        opacity: 1,
        duration: 0.8,
        scrollTrigger: {
          trigger: particleContainer,
          start: 'top 70%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  }

  const prompt = section.querySelector('.interaction-prompt');
  if (prompt) {
    gsap.fromTo(
      prompt,
      { opacity: 0 },
      {
        opacity: 1,
        duration: 0.8,
        scrollTrigger: {
          trigger: prompt,
          start: 'top 60%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  }
}

/* ── Technical ────────────────────────────────────────── */
function initTechnical() {
  const section = document.querySelector('#technical');
  if (!section) return;

  const reduced = prefersReducedMotion();

  ScrollTrigger.create({
    trigger: section,
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: (self) => {
      scrollProgress.technical = self.progress;
    },
  });

  const chapterLabel = section.querySelector('.chapter-label');
  const h2 = section.querySelector('h2');
  const sectionIntro = section.querySelector('.section-intro');

  [chapterLabel, h2, sectionIntro].forEach((el) => {
    if (!el) return;
    gsap.fromTo(el,
      { opacity: 0, y: reduced ? 0 : 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        scrollTrigger: {
          trigger: el,
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  });

  // Sub-chapters (filter out hidden ones like track-technical in simple mode)
  const subChapters = Array.from(section.querySelectorAll('.sub-chapter')).filter(sub => {
    return window.getComputedStyle(sub).display !== 'none';
  });

  subChapters.forEach((sub) => {
    if (!reduced) {
      ScrollTrigger.create({
        trigger: sub,
        start: 'top top',
        end: '+=150vh',
        pin: true,
        pinSpacing: true,
      });
    }

    const children = getVisible(sub, '.sub-label, h3, p, .canvas-container, .grounding, .table-wrapper');
    if (children.length) {
      gsap.fromTo(children,
        { opacity: 0, y: reduced ? 0 : 25 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.1,
          scrollTrigger: {
            trigger: sub,
            start: 'top 75%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }
  });

  // Gallery slides
  const slides = section.querySelectorAll('.gallery-slide');
  if (slides.length) {
    gsap.fromTo(slides,
      { opacity: 0, y: reduced ? 0 : 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.2,
        scrollTrigger: {
          trigger: slides[0],
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  }
}

/* ── Hardware Deep Dive ───────────────────────────────── */
function initHardwareDeepDive() {
  const section = document.querySelector('#hardware-deep-dive');
  if (!section) return;

  const reduced = prefersReducedMotion();
  const children = getVisible(section, '.chapter-label, h2, .section-intro, .timeline, .table-wrapper, .grounding');

  if (children.length) {
    gsap.fromTo(children,
      { opacity: 0, y: reduced ? 0 : 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.12,
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  }
}

/* ── Industry ─────────────────────────────────────────── */
function initIndustry() {
  const section = document.querySelector('#industry');
  if (!section) return;

  const reduced = prefersReducedMotion();

  ScrollTrigger.create({
    trigger: section,
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: (self) => {
      scrollProgress.industry = self.progress;
    },
  });

  const fadeEls = getVisible(section, '.chapter-label, h2, .section-intro');
  fadeEls.forEach((el) => {
    gsap.fromTo(el,
      { opacity: 0, y: reduced ? 0 : 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        scrollTrigger: {
          trigger: el,
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  });

  const nodes = getVisible(section, '.industry-node');
  if (nodes.length) {
    gsap.fromTo(nodes,
      { opacity: 0, y: reduced ? 0 : 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.15,
        scrollTrigger: {
          trigger: section,
          start: 'top 75%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  }
}

/* ── Future ───────────────────────────────────────────── */
function initFuture() {
  const section = document.querySelector('#future');
  if (!section) return;

  const reduced = prefersReducedMotion();

  ScrollTrigger.create({
    trigger: section,
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: (self) => {
      scrollProgress.future = self.progress;
    },
  });

  const chapterLabel = section.querySelector('.chapter-label');
  const h2 = section.querySelector('h2');
  [chapterLabel, h2].forEach((el) => {
    if (!el) return;
    gsap.fromTo(el,
      { opacity: 0, y: reduced ? 0 : 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        scrollTrigger: {
          trigger: el,
          start: 'top 80%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  });

  // Scope timeline query to this section
  const timeline = section.querySelector('.timeline');
  if (timeline && window.innerWidth >= 768 && !reduced) {
    gsap.to(timeline, {
      x: () => -(timeline.scrollWidth - window.innerWidth),
      ease: 'none',
      scrollTrigger: {
        trigger: '#future',
        start: 'top top',
        end: () => "+=" + timeline.scrollWidth,
        scrub: 1,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });
  } else if (timeline) {
    const timelineItems = getVisible(timeline, '.timeline-beat');
    if (timelineItems.length) {
      gsap.fromTo(timelineItems,
        { opacity: 0, y: reduced ? 0 : 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.15,
          scrollTrigger: {
            trigger: timeline,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }
  }

  const closingLine = section.querySelector('.closing-line');
  if (closingLine) {
    gsap.fromTo(closingLine,
      { opacity: 0, scale: reduced ? 1 : 0.95 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.8,
        scrollTrigger: {
          trigger: closingLine,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  }
}

/* ── CTA ─────────────────────────────────────────────── */
function initCTA() {
  const section = document.querySelector('#cta');
  if (!section) return;

  const reduced = prefersReducedMotion();
  const children = getVisible(section, 'h2, p, button');

  if (children.length) {
    gsap.fromTo(children,
      { opacity: 0, y: reduced ? 0 : 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.15,
        scrollTrigger: {
          trigger: section,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  }
}

/* ── Misconceptions ───────────────────────────────────── */
function initMisconceptions() {
  const section = document.querySelector('#misconceptions');
  if (!section) return;

  const reduced = prefersReducedMotion();
  const children = getVisible(section, '.chapter-label, h2, .section-intro, .misconception-card');

  if (children.length) {
    gsap.fromTo(children,
      { opacity: 0, y: reduced ? 0 : 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.1,
        scrollTrigger: {
          trigger: section,
          start: 'top 95%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  }
}

/* ── Roadmap ──────────────────────────────────────────── */
function initRoadmap() {
  const section = document.querySelector('#roadmap');
  if (!section) return;

  const reduced = prefersReducedMotion();
  const children = getVisible(section, '.chapter-label, h2, .section-intro, .tracker-container');

  if (children.length) {
    gsap.fromTo(children,
      { opacity: 0, y: reduced ? 0 : 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.1,
        scrollTrigger: {
          trigger: section,
          start: 'top 95%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  }

  const phases = section.querySelectorAll('.roadmap-phase');
  phases.forEach((phase) => {
    const phaseChildren = getVisible(phase, '.phase-header, .resource-card');
    if (phaseChildren.length) {
      gsap.fromTo(phaseChildren,
        { opacity: 0, y: reduced ? 0 : 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.15,
          scrollTrigger: {
            trigger: phase,
            start: 'top 95%',
            toggleActions: 'play none none reverse',
          },
        }
      );
    }
  });
}

/* ── Glossary ─────────────────────────────────────────── */
function initGlossary() {
  const section = document.querySelector('#glossary');
  if (!section) return;

  const reduced = prefersReducedMotion();
  const children = getVisible(section, '.chapter-label, h2, .section-intro, .glossary-toggle-btn');

  if (children.length) {
    gsap.fromTo(children,
      { opacity: 0, y: reduced ? 0 : 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.1,
        scrollTrigger: {
          trigger: section,
          start: 'top 95%',
          toggleActions: 'play none none reverse',
        },
      }
    );
  }
}

/* ── Footer ───────────────────────────────────────────── */
function initFooter() {
  const footer = document.querySelector('footer');
  if (!footer) return;

  gsap.fromTo(footer,
    { opacity: 0, y: prefersReducedMotion() ? 0 : 20 },
    {
      opacity: 1,
      y: 0,
      duration: 0.6,
      scrollTrigger: {
        trigger: footer,
        start: 'top bottom',
        toggleActions: 'play none none reverse',
      },
    }
  );
}

/* ── Public API ───────────────────────────────────────── */
export function initAnimations() {
  initHero();
  initChildThinking();
  initTechnical();
  initHardwareDeepDive();
  initIndustry();
  initFuture();
  initCTA();
  initMisconceptions();
  initRoadmap();
  initGlossary();
  initFooter();
}

export function getScrollProgress() {
  return { ...scrollProgress };
}
