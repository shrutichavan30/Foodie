/* ============================================================
   PORTFOLIO — script.js
   GSAP + ScrollTrigger animations, custom cursor, magnetic
   buttons, 3D tilt cards, typewriter role effect.
   ============================================================ */

/* Register ScrollTrigger plugin with GSAP */
gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', () => {

  /* ── Update footer year ── */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ── Skip all motion if user prefers reduced motion ── */
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    gsap.set('#about-card, .skill-badge, .card, .contact-info, .contact-form-wrap', {
      opacity: 1, x: 0, y: 0, scale: 1
    });
    document.querySelectorAll('.hero-orb').forEach(o => o.style.opacity = '0.14');
    initNav();
    initContactForm();
    initButtons();
    return;
  }

  /* ============================================================
     1. CUSTOM CURSOR
     Dot tracks instantly; ring lags via GSAP quickTo (0.4s).
     Only active on fine-pointer (mouse) devices.
  ============================================================ */
  const dot  = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');

  if (dot && ring && window.matchMedia('(pointer: fine)').matches) {
    const ringX = gsap.quickTo(ring, 'x', { duration: 0.4, ease: 'power3.out' });
    const ringY = gsap.quickTo(ring, 'y', { duration: 0.4, ease: 'power3.out' });
    const dotX  = gsap.quickTo(dot,  'x', { duration: 0.08, ease: 'none' });
    const dotY  = gsap.quickTo(dot,  'y', { duration: 0.08, ease: 'none' });

    window.addEventListener('mousemove', e => {
      dotX(e.clientX);  dotY(e.clientY);
      ringX(e.clientX); ringY(e.clientY);
    });

    /* Expand cursor over interactive elements */
    document.querySelectorAll('a, button, .btn, .social-link, .small-link, .skill-badge, nav a')
      .forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
      });
  }

  /* ============================================================
     2. MAGNETIC EFFECT
     Buttons/links with .magnetic gently follow the mouse,
     snap back with elastic easing on leave.
  ============================================================ */
  document.querySelectorAll('.magnetic').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r  = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width  / 2)) * 0.28;
      const dy = (e.clientY - (r.top  + r.height / 2)) * 0.28;
      gsap.to(el, { x: dx, y: dy, duration: 0.3, ease: 'power2.out' });
    });
    el.addEventListener('mouseleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.55, ease: 'elastic.out(1, 0.4)' });
    });
  });

  /* ============================================================
     3. HEADER — shrinks on scroll via ScrollTrigger
  ============================================================ */
  const header = document.getElementById('site-header');
  ScrollTrigger.create({
    start: 'top -70',
    onUpdate: self => header.classList.toggle('scrolled', self.scroll() > 70)
  });

  /* ============================================================
     4. NAV + BUTTONS
  ============================================================ */
  initNav();
  initButtons();

  /* ============================================================
     5. HERO BACKGROUND SYSTEM
     a) Canvas particle network — floating dots + connecting lines,
        mouse-reactive push, fades in after init.
     b) Dot-grid — CSS handles animation; GSAP fades it in here.
     c) Aurora orbs — CSS `translate` keyframes provide organic drift;
        GSAP `transform: translateY` provides scroll parallax.
        Both compose on the same element without conflict because
        CSS `translate` and `transform` are independent properties.
  ============================================================ */

  /* Init canvas ASAP so it fades in with the hero */
  initHeroCanvas();

  /* Fade orbs + dot-grid in staggered */
  gsap.to('.hero-orb', {
    opacity: 1, duration: 1.4, stagger: 0.18, ease: 'power2.out', delay: 0.2
  });
  gsap.to('.dot-grid', { opacity: 0.35, duration: 1.8, ease: 'power2.out', delay: 0.5 });

  /* Scroll parallax — GSAP uses transform:translateY; CSS drift uses
     the `translate` property, so they compose cleanly */
  gsap.to('.orb-1', {
    y: -120, ease: 'none',
    scrollTrigger: { trigger: '#about', start: 'top top', end: 'bottom top', scrub: 2 }
  });
  gsap.to('.orb-2', {
    y: -80, ease: 'none',
    scrollTrigger: { trigger: '#about', start: 'top top', end: 'bottom top', scrub: 2.8 }
  });
  gsap.to('.orb-4', {
    y: -100, ease: 'none',
    scrollTrigger: { trigger: '#about', start: 'top top', end: 'bottom top', scrub: 1.6 }
  });

  /* ============================================================
     6. HERO ENTRANCE — staggered GSAP timeline
     Card -> avatar -> name -> role -> bio -> buttons
  ============================================================ */
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  /* Card slides up and fades in */
  tl.from('#about-card',    { y: 50, opacity: 0, duration: 0.9 })
  /* Avatar pops in with scale-back */
    .from('#hero-avatar',   { scale: 0.65, opacity: 0, duration: 0.7, ease: 'back.out(1.6)' }, '-=0.55')
  /* Name slides up */
    .from('#hero-name',     { y: 28, opacity: 0, duration: 0.6 }, '-=0.45')
  /* Role line */
    .from('#role-typewriter', { y: 18, opacity: 0, duration: 0.5 }, '-=0.35')
  /* Bio paragraph */
    .from('#hero-bio',      { y: 18, opacity: 0, duration: 0.5 }, '-=0.3')
  /* CTA buttons stagger */
    .from('#hero-cta .btn', { y: 18, opacity: 0, stagger: 0.14, duration: 0.45 }, '-=0.25')
  /* Start typewriter after entrance completes */
    .call(startTypewriter, null, '+=0.15');

  /* ============================================================
     7. TYPEWRITER ROLE EFFECT
     Cycles through roles, types forward then deletes.
  ============================================================ */
  const roles = [
    'Full-Stack Developer',
    'MERN Stack Engineer',
    'Java Developer',
    'ASP.NET Developer',
    'UI/UX Enthusiast'
  ];
  let rIdx = 0, cIdx = 0, deleting = false, typeTimer;
  const roleEl = document.getElementById('role-text');

  function startTypewriter() {
    if (roleEl) typeStep();
  }

  function typeStep() {
    const cur = roles[rIdx];
    if (!deleting) {
      roleEl.textContent = cur.slice(0, ++cIdx);
      if (cIdx === cur.length) {
        deleting = true;
        typeTimer = setTimeout(typeStep, 1800);
        return;
      }
    } else {
      roleEl.textContent = cur.slice(0, --cIdx);
      if (cIdx === 0) {
        deleting = false;
        rIdx = (rIdx + 1) % roles.length;
      }
    }
    typeTimer = setTimeout(typeStep, deleting ? 38 : 62);
  }

  /* ============================================================
     8. SKILLS — scroll-triggered stagger reveal
     Badges animate in from random positions with back.out.
  ============================================================ */
  /* Section title underline grows in */
  ScrollTrigger.create({
    trigger: '#skills',
    start: 'top 82%',
    onEnter: () => document.querySelector('#skills .section-title').classList.add('line-in')
  });

  gsap.from('#skills .section-title', {
    y: 32, opacity: 0, duration: 0.65,
    scrollTrigger: { trigger: '#skills', start: 'top 82%' }
  });

  /* Stagger badges from random order */
  gsap.from('.skill-badge', {
    opacity: 0, y: 28, scale: 0.85,
    stagger: { amount: 0.7, from: 'random' },
    duration: 0.5,
    ease: 'back.out(1.5)',
    scrollTrigger: { trigger: '#skills-grid', start: 'top 82%' }
  });

  /* ============================================================
     9. PROJECT CARDS — scroll reveal + 3D tilt hover + glow
  ============================================================ */
  ScrollTrigger.create({
    trigger: '#projects',
    start: 'top 82%',
    onEnter: () => document.querySelector('#projects .section-title').classList.add('line-in')
  });

  gsap.from('#projects .section-title', {
    y: 32, opacity: 0, duration: 0.65,
    scrollTrigger: { trigger: '#projects', start: 'top 82%' }
  });

  /* Cards stagger in on scroll */
  gsap.from('.card', {
    opacity: 0, y: 50,
    stagger: 0.14,
    duration: 0.65,
    ease: 'power3.out',
    scrollTrigger: { trigger: '.project-list', start: 'top 82%' }
  });

  /* 3D tilt + cursor glow on each card */
  document.querySelectorAll('.tilt-card').forEach(card => {
    const glow = card.querySelector('.card-glow');

    card.addEventListener('mousemove', e => {
      const r   = card.getBoundingClientRect();
      const x   = e.clientX - r.left;
      const y   = e.clientY - r.top;
      const cx  = r.width  / 2;
      const cy  = r.height / 2;
      const rY  =  ((x - cx) / cx) * 9;   /* max +-9 deg */
      const rX  = -((y - cy) / cy) * 6;   /* max +-6 deg */

      /* Apply 3D rotation via GSAP */
      gsap.to(card, {
        rotationY: rY, rotationX: rX,
        transformPerspective: 900,
        ease: 'power2.out', duration: 0.28
      });

      /* Move glow radial to follow cursor */
      if (glow) gsap.to(glow, { left: x, top: y, duration: 0.18, ease: 'none' });
    });

    /* Snap back with elastic spring on mouse leave */
    card.addEventListener('mouseleave', () => {
      gsap.to(card, {
        rotationY: 0, rotationX: 0,
        ease: 'elastic.out(1, 0.45)', duration: 0.75
      });
    });
  });

  /* ============================================================
     10. CONTACT SECTION — slide in from sides
  ============================================================ */
  ScrollTrigger.create({
    trigger: '#contact',
    start: 'top 82%',
    onEnter: () => document.querySelector('#contact .section-title').classList.add('line-in')
  });

  gsap.from('.contact-info', {
    x: -50, opacity: 0, duration: 0.75, ease: 'power3.out',
    scrollTrigger: { trigger: '#contact', start: 'top 80%' }
  });

  gsap.from('.contact-form-wrap', {
    x: 50, opacity: 0, duration: 0.75, ease: 'power3.out',
    scrollTrigger: { trigger: '#contact', start: 'top 80%' }
  });

  /* ============================================================
     11. CONTACT FORM
  ============================================================ */
  initContactForm();

  /* ============================================================
     12. SCROLL SPY — highlight active nav link
  ============================================================ */
  ['about', 'skills', 'projects', 'contact'].forEach(id => {
    ScrollTrigger.create({
      trigger: `#${id}`,
      start: 'top 58%',
      end: 'bottom 42%',
      onEnter:     () => setActiveNav(id),
      onEnterBack: () => setActiveNav(id)
    });
  });

}); /* END DOMContentLoaded */

/* ============================================================
   HELPERS
   Defined outside DOMContentLoaded so they are hoistable.
============================================================ */

/** Smooth-scroll nav links; close mobile menu on click */
function initNav() {
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      document.getElementById('main-nav')?.classList.remove('open');
      document.getElementById('hamburger')?.setAttribute('aria-expanded', 'false');
    });
  });

  /* Hamburger toggle */
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('main-nav');
  if (hamburger && nav) {
    hamburger.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });
  }
}

/** Resume download + scrollToProjects buttons */
function initButtons() {
  const resumeBtn = document.getElementById('downloadResume');
  if (resumeBtn) {
    resumeBtn.addEventListener('click', () => {
      const a = document.createElement('a');
      a.href = 'https://drive.google.com/file/d/1vsxeFAimYvIqSkcY86dxjH6NmftehAq8/view?usp=drivesdk';
      a.target = '_blank';
      document.body.appendChild(a);
      a.click();
      a.remove();
    });
  }

  const projBtn = document.getElementById('scrollToProjects');
  if (projBtn) {
    projBtn.addEventListener('click', () => {
      document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
}

/** Contact form: focus animations + validation + submit handler */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  /* Subtle scale on focus via GSAP */
  form.querySelectorAll('input, textarea').forEach(field => {
    field.addEventListener('focus', () => {
      gsap.to(field, { scale: 1.015, duration: 0.2, ease: 'power2.out' });
    });
    field.addEventListener('blur', () => {
      gsap.to(field, { scale: 1, duration: 0.2, ease: 'power2.in' });
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name  = document.getElementById('name')?.value.trim();
    const email = document.getElementById('email')?.value.trim();
    const msg   = document.getElementById('message')?.value.trim();
    const btn   = document.getElementById('sendBtn');
    if (!name || !email || !msg) { alert('Please complete all fields.'); return; }

    btn.disabled = true;
    btn.querySelector('span').textContent = 'Sending...';

    /* TODO: Replace with real backend POST / email service */
    setTimeout(() => {
      alert('Message ready! Wire this to your backend or email service.');
      form.reset();
      btn.disabled = false;
      btn.querySelector('span').textContent = 'Send Message';
    }, 900);
  });
}

/** Highlight the correct nav link based on scroll position */
function setActiveNav(id) {
  document.querySelectorAll('.nav-link').forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
  });
}

/* ============================================================
   CANVAS PARTICLE NETWORK
   Floating dots that connect with lines when close.
   Mouse moves inside the section push particles away.
   Uses requestAnimationFrame; pauses when tab hidden.
   Skipped automatically if prefers-reduced-motion is set.
============================================================ */
function initHeroCanvas() {
  /* Skip on reduced-motion or touch-only devices to save battery */
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');

  /* ── Config ── */
  const MAX_CONNECT_DIST = 125;   /* px — max distance to draw a line     */
  const MOUSE_PUSH_RADIUS = 110;  /* px — radius of mouse repulsion field */
  const MOUSE_PUSH_FORCE  = 0.9;  /* strength multiplier                  */
  const MAX_SPEED         = 1.15; /* px/frame speed cap                   */
  const DOT_COLOR         = '79,142,247';   /* RGB of --accent blue        */
  const LINE_COLOR        = '79,142,247';

  let W, H, particles;
  const mouse = { x: -9999, y: -9999 };
  let rafId;

  /* ── Sizing ── */
  function resize() {
    /* Use getBoundingClientRect for accurate dimensions after layout */
    const r = canvas.getBoundingClientRect();
    W = canvas.width  = r.width  || window.innerWidth;
    H = canvas.height = r.height || window.innerHeight * 0.9;
  }

  /* ── Particle factory ── */
  function makeParticle() {
    return {
      x:  Math.random() * W,
      y:  Math.random() * H,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      r:  Math.random() * 1.4 + 0.5,
      a:  Math.random() * 0.35 + 0.1,   /* base opacity */
    };
  }

  function init() {
    resize();
    /* Density: ~1 particle per 9 000 px²; cap at 100 */
    const n = Math.min(Math.floor((W * H) / 9000), 100);
    particles = Array.from({ length: n }, makeParticle);
  }

  /* ── Animation loop ── */
  function frame() {
    ctx.clearRect(0, 0, W, H);

    const len = particles.length;

    for (let i = 0; i < len; i++) {
      const p = particles[i];

      /* Mouse repulsion */
      const mdx = p.x - mouse.x;
      const mdy = p.y - mouse.y;
      const md2 = mdx * mdx + mdy * mdy;
      if (md2 < MOUSE_PUSH_RADIUS * MOUSE_PUSH_RADIUS && md2 > 0) {
        const md    = Math.sqrt(md2);
        const force = ((MOUSE_PUSH_RADIUS - md) / MOUSE_PUSH_RADIUS) * MOUSE_PUSH_FORCE;
        p.vx += (mdx / md) * force;
        p.vy += (mdy / md) * force;
      }

      /* Speed cap */
      const spd = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      if (spd > MAX_SPEED) {
        p.vx = (p.vx / spd) * MAX_SPEED;
        p.vy = (p.vy / spd) * MAX_SPEED;
      }

      /* Move + wrap edges */
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0)  p.x = W;
      if (p.x > W)  p.x = 0;
      if (p.y < 0)  p.y = H;
      if (p.y > H)  p.y = 0;

      /* Draw dot */
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${DOT_COLOR},${p.a})`;
      ctx.fill();

      /* Draw connection lines to subsequent particles only (avoid duplicates) */
      for (let j = i + 1; j < len; j++) {
        const q   = particles[j];
        const dx  = p.x - q.x;
        const dy  = p.y - q.y;
        const d2  = dx * dx + dy * dy;
        if (d2 < MAX_CONNECT_DIST * MAX_CONNECT_DIST) {
          const alpha = (1 - Math.sqrt(d2) / MAX_CONNECT_DIST) * 0.14;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(${LINE_COLOR},${alpha})`;
          ctx.lineWidth   = 0.6;
          ctx.stroke();
        }
      }
    }

    rafId = requestAnimationFrame(frame);
  }

  /* ── Bootstrap ── */
  init();
  frame();

  /* Fade canvas in once running */
  canvas.style.opacity = '1';

  /* ── Mouse tracking — listen on the section, not the canvas ── */
  const section = document.getElementById('about');
  if (section) {
    section.addEventListener('mousemove', e => {
      const r   = canvas.getBoundingClientRect();
      mouse.x   = e.clientX - r.left;
      mouse.y   = e.clientY - r.top;
    }, { passive: true });
    section.addEventListener('mouseleave', () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });
  }

  /* ── Resize — reinit particle positions ── */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(init, 150);
  }, { passive: true });

  /* ── Pause when tab is hidden to save CPU ── */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else {
      rafId = requestAnimationFrame(frame);
    }
  });
}
