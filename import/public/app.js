const PROJECTS = {
  'pure-vinyl': {
    category: 'BRANDING / PHOTOGRAPHY',
    title: 'PHOTOGRAPHY & TACTILE SYSTEM',
    client: 'Pure Vinyl — London, UK',
    image: '/images/work-vinyl.jpg',
    description:
      'An editorial product photography and packaging architecture campaign for Pure Vinyl. Built around deep obsidian shadows, vermilion lacquer pressings, and stark minimalist typography.',
    deliverables: ['Art Direction', 'Product Photography', 'Packaging System', 'Launch Film']
  },
  'auren-wear': {
    category: 'STRATEGY / ART DIRECTION',
    title: 'SOCIAL MEDIA STRATEGY',
    client: 'AUREN Wear — Tokyo / Paris',
    image: '/images/work-corridor.jpg',
    description:
      'A high-contrast architectural campaign and global social rollout for AUREN Wear’s Autumn/Winter capsule. Red-lit concrete corridors, silhouette motion studies, and editorial drop mechanics.',
    deliverables: ['Creative Strategy', 'Campaign Shoot', 'Social Architecture', 'Drop Microsite']
  },
  'kinetix-spatial': {
    category: 'DIGITAL / SPATIAL',
    title: 'SPATIAL BRANDING',
    client: 'Kinetix Labs — San Francisco',
    image: '/images/brand-subway.png',
    description:
      'Full-spectrum launch identity for Kinetix’s next-generation spatial eyewear. Combines subway-scale out-of-home billboards, interactive 3D web experiences, and crimson rim-lit portraiture.',
    deliverables: ['Brand Identity', '3D WebGL', 'OOH Billboards', 'Motion System']
  },
  'monolith-sound': {
    category: 'BRANDING / MOTION',
    title: 'IDENTITY & MOTION',
    client: 'Monolith Audio — Berlin',
    image: '/images/work-vinyl.jpg',
    description:
      'Kinetic brand architecture and bespoke chrome-ring motion language for Monolith Audio’s flagship studio monitors.',
    deliverables: ['Visual Identity', 'Motion Guidelines', 'Sonic Branding', 'Packaging']
  }
};

const TESTIMONIALS = [
  {
    quote:
      '“WORKING WITH SHÆXOR WAS EFFORTLESS FROM DAY ONE. THEY <span class="text-red">BROUGHT OUR VISION TO LIFE</span> WITH EXCEPTIONAL PRECISION.”',
    author: '<span class="text-red">Daniel Hayes</span> &nbsp;•&nbsp; Product Manager, Pure Vinyl',
    image: '/images/work-corridor.jpg'
  },
  {
    quote:
      '“SHÆXOR REDEFINED OUR ENTIRE <span class="text-red">CULTURAL PRESENCE</span>. EVERY FRAME FELT ICONIC, SHARP, AND UNAPOLOGETICALLY BOLD.”',
    author: '<span class="text-red">Sora Takahashi</span> &nbsp;•&nbsp; Creative Lead, AUREN Wear',
    image: '/images/work-corridor.jpg'
  },
  {
    quote:
      '“FROM STRATEGY TO FINAL LAUNCH, THEIR TEAM DELIVERED <span class="text-red">RESULTS THAT DOUBLED</span> OUR GLOBAL CAMPAIGN ENGAGEMENT.”',
    author: '<span class="text-red">Elena Rostova</span> &nbsp;•&nbsp; VP of Brand, Kinetix Labs',
    image: '/images/work-vinyl.jpg'
  }
];

// Header scroll state & active nav link
const header = document.querySelector('.site-header');
const navLinks = document.querySelectorAll('.nav-link');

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
  navLinks.forEach((link) => {
    link.classList.toggle('active', link.dataset.nav === current);
  });
});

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
  if (e.key === 'Escape') closeModals();
});

// Inquiry form submission
document.getElementById('inquiryForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const status = document.getElementById('inquiryStatus');
  status.textContent = 'BRIEF RECEIVED — OUR CREATIVE DIRECTORS WILL RESPOND WITHIN 24H.';
  e.target.reset();
});

// Newsletter form
document.getElementById('newsletterForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const fb = document.getElementById('newsletterFeedback');
  fb.textContent = 'SUBSCRIBED TO SHÆXOR DISPATCH.';
  e.target.reset();
});

// Testimonials carousel
let quoteIdx = 0;
const quoteEl = document.getElementById('testimonialQuote');
const authorEl = document.getElementById('testimonialAuthor');
const imgEl = document.getElementById('testimonialImg');

function renderQuote(idx) {
  const item = TESTIMONIALS[idx];
  quoteEl.innerHTML = item.quote;
  authorEl.innerHTML = item.author;
  imgEl.src = item.image;
}

document.getElementById('prevQuote')?.addEventListener('click', () => {
  quoteIdx = (quoteIdx - 1 + TESTIMONIALS.length) % TESTIMONIALS.length;
  renderQuote(quoteIdx);
});

document.getElementById('nextQuote')?.addEventListener('click', () => {
  quoteIdx = (quoteIdx + 1) % TESTIMONIALS.length;
  renderQuote(quoteIdx);
});

// Smooth Scroll Reveal
const revealTargets = document.querySelectorAll('.bento-card, .work-card, .metric-item, .service-pill, .testimonial-grid');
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

// Animated Split-Tone Metric Counters
const counterEls = document.querySelectorAll('.split-number[data-target]');
if ('IntersectionObserver' in window && counterEls.length) {
  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.target, 10);
        const suffix = el.dataset.suffix || '';
        const duration = 900;
        const start = performance.now();

        function tick(now) {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const currentVal = Math.max(1, Math.round(eased * target));
          el.innerHTML = `${currentVal}<sup>${suffix}</sup>`;
          if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        observer.unobserve(el);
      });
    },
    { threshold: 0.45 }
  );
  counterEls.forEach((el) => counterObserver.observe(el));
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
