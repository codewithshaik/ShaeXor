'use strict';

document.documentElement.classList.add('enhanced');

const menu = document.querySelector('.menu');
const nav = document.getElementById('navigation');
const mobile = matchMedia('(max-width: 700px)');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close menu' : 'Menu';
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('pointerdown', event => {
  if (menu.getAttribute('aria-expanded') === 'true' && !event.target.closest('.header')) setMenu(false);
});
mobile.addEventListener('change', () => setMenu(false));

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && !reduced.matches) {
  const reveal = new IntersectionObserver(changes => {
    for (const entry of changes) {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        reveal.unobserve(entry.target);
      }
    }
  }, { threshold: 0.04 });
  document.querySelectorAll('[data-reveal]').forEach(node => reveal.observe(node));
  document.documentElement.classList.add('fx');
}

const filters = document.querySelector('.filters');
if (filters) {
  filters.hidden = false;
  const cards = [...document.querySelectorAll('.work-card')];
  const buttons = [...filters.querySelectorAll('button')];
  filters.addEventListener('click', event => {
    const chosen = event.target.closest('[data-filter]');
    if (!chosen) return;
    const choice = chosen.dataset.filter;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button === chosen));
    for (const card of cards) card.hidden = choice !== 'All' && card.dataset.category !== choice;
    const count = cards.filter(card => !card.hidden).length;
    document.getElementById('work-status').textContent = count + (count === 1 ? ' concept shown.' : ' concepts shown.');
  });
}

const brief = document.getElementById('brief');
if (brief) {
  brief.hidden = false;
  brief.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(brief);
    const subject = 'Project inquiry · ' + data.get('service');
    const lines = [
      'Hi SHÆXOR,', '', data.get('details').trim(), '',
      'Name: ' + data.get('name').trim(), 'Email: ' + data.get('email').trim(),
      'Service: ' + data.get('service'), 'Budget: ' + (data.get('budget') || 'To discuss'),
    ];
    document.getElementById('brief-status').textContent = 'Review the draft in your email app and send it when you’re ready.';
    window.location.href = 'mailto:' + brief.dataset.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
  });
}

const artwork = document.querySelector('.hero-art');
if (artwork && matchMedia('(any-hover: hover) and (pointer: fine)').matches && !reduced.matches) {
  artwork.addEventListener('pointermove', event => {
    const shape = artwork.getBoundingClientRect();
    const x = (event.clientX - shape.left) / shape.width - .5;
    const y = (event.clientY - shape.top) / shape.height - .5;
    artwork.style.setProperty('--liquid-x', (x * -15) + 'px');
    artwork.style.setProperty('--liquid-y', (y * -12) + 'px');
    artwork.classList.add('in-motion');
  });
  artwork.addEventListener('pointerleave', () => artwork.classList.remove('in-motion'));
}
