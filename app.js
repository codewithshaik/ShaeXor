const EMAIL = 'admin@shaexor.store';

const PROJECTS = {
  photography: {
    category: 'BRANDING / PHOTOGRAPHY',
    title: 'PHOTOGRAPHY & TACTILE SYSTEM',
    client: 'What we do',
    image: '/images/work-vinyl.webp',
    description:
      'Editorial product photography and packaging, built around deep obsidian shadows, vermilion colour and stark minimalist typography.',
    deliverables: ['Art Direction', 'Product Photography', 'Packaging System', 'Launch Film']
  },
  social: {
    category: 'STRATEGY / ART DIRECTION',
    title: 'SOCIAL MEDIA STRATEGY',
    client: 'What we do',
    image: '/images/work-corridor.webp',
    description:
      'High-contrast campaigns and social rollouts: red-lit architecture, silhouette motion studies and editorial launches.',
    deliverables: ['Creative Strategy', 'Campaign Shoot', 'Social Architecture', 'Drop Microsite']
  },
  spatial: {
    category: 'DIGITAL / SPATIAL',
    title: 'SPATIAL BRANDING',
    client: 'What we do',
    image: '/images/brand-subway.webp',
    description:
      'Launch identities that combine subway-scale billboards, interactive 3D web experiences and crimson rim-lit portraiture.',
    deliverables: ['Brand Identity', '3D WebGL', 'OOH Billboards', 'Motion System']
  },
  motion: {
    category: 'BRANDING / MOTION',
    title: 'IDENTITY & MOTION',
    client: 'What we do',
    image: '/images/studio-motion.webp',
    description: 'Kinetic brand architecture and a motion language made for each brand.',
    deliverables: ['Visual Identity', 'Motion Guidelines', 'Sonic Branding', 'Packaging']
  }
};

// Header scroll state & active nav link
const header = document.querySelector('.site-header');
const navLinks = document.querySelectorAll('.nav-link');
const navMarker = document.getElementById('navMarker');
const mobileMenu = document.getElementById('mobileMenu');
const menuToggle = document.getElementById('menuToggle');
let activeId = 'hero';

function moveMarker() {
  const link = document.querySelector('.nav-link.active');
  if (link) navMarker.style.transform = `translateX(${link.offsetLeft}px) scaleX(${link.offsetWidth / 100})`;
}

function setActive(id) {
  if (id === activeId) return;
  activeId = id;
  navLinks.forEach((link) => link.classList.toggle('active', link.dataset.nav === id));
  mobileMenu.querySelectorAll('nav a').forEach((link) => link.classList.toggle('active', link.hash === `#${id}`));
  moveMarker();
}

function toggleMenu(open) {
  mobileMenu.hidden = !open;
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.textContent = open ? 'Close' : 'Menu';
  document.body.style.overflow = open ? 'hidden' : '';
}

moveMarker();
document.fonts?.ready.then(moveMarker);
window.addEventListener('resize', () => {
  moveMarker();
  if (window.innerWidth > 860 && !mobileMenu.hidden) toggleMenu(false);
});
menuToggle.addEventListener('click', () => toggleMenu(mobileMenu.hidden));
mobileMenu.addEventListener('click', (e) => {
  if (e.target.closest('a')) toggleMenu(false);
});

window.addEventListener('scroll', () => {
  if (window.scrollY > window.innerHeight * 0.72) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }

  const sections = ['hero', 'universe', 'work', 'results', 'studio', 'contact'];
  let current = 'hero';
  for (const id of sections) {
    const el = document.getElementById(id);
    if (el && window.scrollY >= el.offsetTop - 160) {
      current = id;
    }
  }
  setActive(current);
}, { passive: true });

// Project filtering
const filterPills = document.querySelectorAll('.filter-pill');
const workCards = document.querySelectorAll('.work-card');

filterPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    const filter = pill.dataset.filter;
    filterPills.forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');

    workCards.forEach((card) => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.classList.toggle('is-hidden', !match);
    });
  });
});

document.getElementById('exploreProjectsBtn')?.addEventListener('click', () => {
  document.querySelector('.filter-pill[data-filter="all"]')?.click();
  document.getElementById('workGrid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// Case study modal
const projectModal = document.getElementById('projectModal');
const modalImg = document.getElementById('modalImg');
const modalCategory = document.getElementById('modalCategory');
const modalTitle = document.getElementById('modalTitle');
const modalClient = document.getElementById('modalClient');
const modalDesc = document.getElementById('modalDesc');
const modalDeliverables = document.getElementById('modalDeliverables');

function openProjectModal(projectKey) {
  const data = PROJECTS[projectKey];
  if (!data) return;
  modalImg.src = data.image;
  modalImg.alt = data.title;
  modalCategory.textContent = data.category;
  modalTitle.textContent = data.title;
  modalClient.textContent = data.client;
  modalDesc.textContent = data.description;
  modalDeliverables.innerHTML = data.deliverables.map((d) => `<span>${d}</span>`).join('');
  projectModal.hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeModals() {
  projectModal.hidden = true;
  inquiryModal.hidden = true;
  document.body.style.overflow = '';
}

workCards.forEach((card) => {
  card.addEventListener('click', () => openProjectModal(card.dataset.project));
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openProjectModal(card.dataset.project);
    }
  });
});

document.getElementById('closeProjectModal')?.addEventListener('click', closeModals);

// Inquiry modal
const inquiryModal = document.getElementById('inquiryModal');
const openInquiry = () => {
  projectModal.hidden = true;
  inquiryModal.hidden = false;
  document.body.style.overflow = 'hidden';
};

document.getElementById('startProjectBtn')?.addEventListener('click', openInquiry);
document.getElementById('openInquiryQuick')?.addEventListener('click', openInquiry);
document.getElementById('modalStartSimilar')?.addEventListener('click', openInquiry);
document.getElementById('closeInquiryModal')?.addEventListener('click', closeModals);

[projectModal, inquiryModal].forEach((backdrop) => {
  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModals();
  });
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!mobileMenu.hidden) {
    toggleMenu(false);
    menuToggle.focus();
  }
  closeModals();
});

// Both forms open the visitor's email app with the message filled in
function openEmail(subject, body) {
  window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

document.getElementById('inquiryForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(e.target);
  openEmail(
    `New project: ${data.get('scope')}`,
    `Name: ${data.get('name')}\nEmail: ${data.get('email')}\nScope: ${data.get('scope')}\n\n${data.get('brief')}`
  );
  document.getElementById('inquiryStatus').textContent =
    `PRESS SEND IN YOUR EMAIL APP TO REACH US. IF IT DIDN'T OPEN, WRITE TO ${EMAIL.toUpperCase()}.`;
});

document.getElementById('newsletterForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = e.target.querySelector('input').value;
  openEmail('Newsletter sign-up', `Please add ${email} to the SHÆXOR newsletter.`);
  document.getElementById('newsletterFeedback').textContent = 'PRESS SEND IN YOUR EMAIL APP TO JOIN.';
});

// Smooth Scroll Reveal
const revealTargets = document.querySelectorAll('.bento-card, .work-card, .metric-item, .service-pill');
revealTargets.forEach((el) => el.classList.add('reveal'));

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  );
  revealTargets.forEach((el) => revealObserver.observe(el));
} else {
  revealTargets.forEach((el) => el.classList.add('is-visible'));
}

// Subtle 3D Tilt Micro-Parallax on Bento Cards (Desktop)
if (window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.bento-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 3.5}deg) rotateX(${-y * 3.5}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
}

// Staggered reveal timing
document.querySelectorAll('.bento-card, .work-card, .metric-item, .service-pill').forEach((el, idx) => {
  el.style.setProperty('--reveal-delay', `${(idx % 4) * 75}ms`);
});

// Razor-thin scroll progress rail (60fps rAF)
const scrollProgress = document.getElementById('scrollProgress');
if (scrollProgress) {
  let ticking = false;
  const updateProgress = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    scrollProgress.style.transform = `scaleX(${ratio})`;
    ticking = false;
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(updateProgress);
        ticking = true;
      }
    },
    { passive: true }
  );
  updateProgress();
}

// Cursor-reactive Hero Depth Parallax (Desktop)
const heroStage = document.querySelector('.hero-title-stage');
const heroWord = document.querySelector('.hero-giant-word');
const heroPortrait = document.querySelector('.hero-portrait-frame');
if (heroStage && heroWord && heroPortrait && window.matchMedia('(pointer: fine)').matches) {
  heroStage.addEventListener('pointermove', (e) => {
    const rect = heroStage.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    heroWord.style.transform = `translate3d(${x * -16}px, ${y * -8}px, 0)`;
    heroPortrait.style.transform = `translate3d(${x * 12}px, ${y * 8}px, 0)`;
  });
  heroStage.addEventListener('pointerleave', () => {
    heroWord.style.transform = '';
    heroPortrait.style.transform = '';
  });
}

// Magnetic Pill Buttons (Desktop)
if (window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.pill-outline-btn, .pill-white-btn').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.22;
      btn.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });
}

// Socioaddict film: plays only while it is on screen, and can be paused
const film = document.getElementById('socioFilm');
const filmToggle = document.getElementById('socioToggle');
if (film && filmToggle) {
  let wanted = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const play = () => film.play().catch(() => {});
  film.addEventListener('play', () => (filmToggle.textContent = 'Pause film'));
  film.addEventListener('pause', () => (filmToggle.textContent = 'Play film'));
  filmToggle.addEventListener('click', () => {
    wanted = film.paused;
    if (wanted) play();
    else film.pause();
  });
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && wanted) play();
    else film.pause();
  }, { threshold: 0.25 }).observe(film);
}
