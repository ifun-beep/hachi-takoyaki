import { $, $$, onScroll, glideTo } from './util.js';
import { initPan } from './pan.js';
import { initBuilder } from './builder.js';
import { initMenu } from './menu.js';
import { initCraft } from './craft.js';
import { initCatering } from './catering.js';
import { initOrder } from './order.js';

initPan();
initBuilder();
initMenu();
initCraft();
initCatering();
initOrder();

/* Header: hides on the way down, returns on the way up */
const head = $('#head');
const toggle = $('#nav-toggle');
const setNav = (open) => {
  head.classList.toggle('nav-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? 'Close' : 'Menu';
};
toggle.addEventListener('click', () => setNav(!head.classList.contains('nav-open')));

let lastY = window.scrollY;
onScroll(() => {
  const y = window.scrollY;
  if (Math.abs(y - lastY) < 6) return;
  head.classList.toggle('away', y > lastY && y > 120);
  if (y > lastY) setNav(false);
  lastY = y;
});
head.addEventListener('focusin', () => head.classList.remove('away'));

$$('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const target = $(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    setNav(false);
    glideTo(target);
    history.replaceState(null, '', a.getAttribute('href'));
  })
);
