import { $, $$, toast, glideTo, copyText, niceDate, todayISO } from './util.js';
import { SERVICES, ADDONS } from './data.js';
import { quoteItems, onQuote, removeFromQuote } from './state.js';

// Aligned with Hachi Takoyaki's 5 pieces/guest planning guide
const PIECES_PER_GUEST = 5;
const MAX = 250;

const plan = { guests: 60, service: 'truck', addons: new Set() };

function recommend() {
  const { guests, service, addons } = plan;
  const plus = guests >= MAX ? '+' : '';
  const packs = Math.ceil((guests * PIECES_PER_GUEST) / 32);
  const pieces = packs * 32;
  const lines = [];
  let title;
  if (service === 'packs') {
    title = `${packs}${plus} Party Packs`;
    lines.push(`${packs}${plus} trays of 32, ${pieces}${plus} pieces in all`);
  } else {
    title = service === 'truck' ? 'The truck, parked onsite' : 'The truck, plus cloud drinks';
    lines.push(`About ${pieces}${plus} pieces, cooked to order on cast iron`);
  }
  lines.push('A mix of Original, no-seafood Chizuyaki and Veggieyaki');
  const drinks = service === 'truck-drinks' || addons.has('drinks');
  if (drinks) lines.push(`Cloud Drinks Bar, about ${guests}${plus} iced 16 oz drinks`);
  ADDONS.forEach((a) => a.id !== 'drinks' && addons.has(a.id) && lines.push(a.name));
  return { title, packs, lines, guests: `${guests}${plus}` };
}

export function initCatering() {
  const opts = (list, type, name) => list.map((o) => `
    <label class="pick" data-${name}="${o.id}"><input type="${type}" name="${name}" value="${o.id}" ${o.id === plan.service ? 'checked' : ''} /><span>${o.name}</span></label>`).join('');
  $('#est-service').innerHTML = opts(SERVICES, 'radio', 'service');
  $('#est-addons').innerHTML = opts(ADDONS, 'checkbox', 'addon');
  $('#est-packs').innerHTML = '<i></i>'.repeat(Math.ceil((MAX * PIECES_PER_GUEST) / 32));

  const range = $('#est-range');
  const trays = $$('#est-packs i');
  function render() {
    const r = recommend();
    $('#est-guests').textContent = r.guests;
    range.style.setProperty('--fill', `${((plan.guests - 15) / (MAX - 15)) * 100}%`);
    range.setAttribute('aria-valuetext', `${r.guests} guests`);
    $('#est-title').textContent = r.title;
    $('#est-lines').innerHTML = r.lines.map((l) => `<li>${l}</li>`).join('');
    trays.forEach((t, i) => t.classList.toggle('on', i < r.packs));
  }
  range.addEventListener('input', () => {
    plan.guests = +range.value;
    render();
  });
  $('#estimator').addEventListener('change', (e) => {
    if (e.target.name === 'service') plan.service = e.target.value;
    if (e.target.name === 'addon') plan.addons[e.target.checked ? 'add' : 'delete'](e.target.value);
    render();
  });
  render();

  $('#est-use').addEventListener('click', () => {
    const r = recommend();
    $('#quote-setup').value = [`${r.guests} guests: ${r.title}`, ...r.lines.map((l) => `- ${l}`)].join('\n');
    toast('Setup copied into your quote');
    glideTo($('#quote'));
  });

  /* boxes and dishes sent over from the rest of the page */
  onQuote((items) => {
    $('#quote-empty').hidden = items.length > 0;
    const ul = $('#quote-items');
    ul.replaceChildren(...items.map((text, i) => {
      const li = document.createElement('li');
      const span = document.createElement('span');
      span.textContent = text;
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = '✕';
      b.setAttribute('aria-label', `Remove ${text}`);
      b.addEventListener('click', () => removeFromQuote(i));
      li.append(span, b);
      return li;
    }));
  });

  /* form */
  const form = $('#quote-form');
  const done = $('#quote-done');
  form.date.min = todayISO();
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    const text = [
      'Catering request for Hachi Takoyaki',
      `Name: ${f.name}`,
      `Contact: ${f.contact}`,
      `Date: ${niceDate(f.date)}`,
      `Where: ${f.city}`,
      f.setup && `\n${f.setup}`,
      quoteItems.length && `\nAlso:\n${quoteItems.map((q) => `- ${q}`).join('\n')}`,
      f.notes && `\nNotes: ${f.notes}`,
    ].filter(Boolean).join('\n');
    // HANDOFF: POST `text` or the raw fields to the catering-quote endpoint here.
    $('#quote-done-title').textContent = `Your request is ready, ${f.name.split(' ')[0]}.`;
    $('#quote-text').textContent = text;
    $('#quote-mail').href = `mailto:talkabouttakoyaki.ltd@gmail.com?subject=${encodeURIComponent(`Hachi Catering Request — ${f.name} (${niceDate(f.date)})`)}&body=${encodeURIComponent(text)}`;
    $('#quote-sms').href = `sms:+15879901391?&body=${encodeURIComponent(text)}`;
    form.hidden = true;
    done.hidden = false;
    done.focus({ preventScroll: true });
  });
  $('#quote-copy').addEventListener('click', async () =>
    toast((await copyText($('#quote-text').textContent)) ? 'Request copied' : 'Could not copy. Select the text and copy it by hand.')
  );
  $('#quote-edit').addEventListener('click', () => {
    done.hidden = true;
    form.hidden = false;
    form.name.focus?.();
  });
}
