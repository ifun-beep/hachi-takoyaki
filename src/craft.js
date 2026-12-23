import { $, $$, onScroll, pinProgress, smooth } from './util.js';
import { STEPS } from './data.js';

/* One big ball of a photo. It gets turned over by hand between steps. */
export function initCraft() {
  $('#craft-disc').innerHTML = `<div class="craft-turn">${STEPS.map(
    (s, i) => `<img src="${s.img}" alt="" style="transform:rotateX(${i * 180}deg)" />`
  ).join('')}</div>`;
  $('#craft-steps').innerHTML = STEPS.map(
    (s) => `<li><span class="craft-no">${s.no}</span><h3>${s.title}</h3><p>${s.text}</p></li>`
  ).join('');

  const track = $('#craft-track');
  const turn = $('.craft-turn');
  const imgs = $$('img', turn);
  const steps = $$('#craft-steps li');
  onScroll(() => {
    const t = pinProgress(track) * STEPS.length - 0.5;
    const base = Math.floor(t);
    const at = Math.min(STEPS.length - 1, Math.max(0, base + smooth(0.25, 0.75, t - base)));
    const near = Math.round(at);
    turn.style.transform = `rotateX(${-at * 180}deg)`;
    imgs.forEach((im, i) => (im.style.visibility = i === near ? 'visible' : 'hidden'));
    steps.forEach((s, i) => s.classList.toggle('on', i === near));
  });
}
