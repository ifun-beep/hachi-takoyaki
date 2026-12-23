import { $, $$, toast, copyText, niceDate, todayISO } from './util.js';
import { boxLines } from './state.js';

let items = [];
let edited = false;

function compose() {
  const day = niceDate($('#or-day').value);
  const time = $('#or-time').value;
  const note = $('#or-note').value.trim();
  const name = $('#or-name').value.trim();
  return [
    "Hi Hachi! I'd like to order:",
    '',
    ...items,
    note && `Notes: ${note}`,
    '',
    `Name: ${name || '...'}`,
    `Pickup: ${[day, time && `at ${time}`].filter(Boolean).join(' ') || '...'}`,
    '',
    'Can you confirm the price and pickup spot? Thank you!',
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '').join('\n'); // no double blank lines
}

function refresh() {
  if (!edited) $('#or-msg').value = compose();
  $('#or-reset').hidden = !edited;
  $('#or-sms').href = `sms:+15879901391?&body=${encodeURIComponent($('#or-msg').value)}`;
}

/** Opens with the current box, or with a specific dish */
export function openOrder(lines = boxLines()) {
  items = lines;
  edited = false;
  $('#or-copy').textContent = 'Copy Order for DM / Text';
  refresh();
  $('#order').showModal();
}

export function initOrder() {
  const dlg = $('#order');
  $('#or-day').min = todayISO();
  $$('[data-open-order]').forEach((b) => b.addEventListener('click', () => openOrder()));
  $('#order-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => e.target === dlg && dlg.close());

  ['#or-name', '#or-day', '#or-time', '#or-note'].forEach((s) => $(s).addEventListener('input', refresh));
  $('#or-msg').addEventListener('input', () => {
    edited = true;
    refresh();
  });
  $('#or-reset').addEventListener('click', () => {
    edited = false;
    refresh();
  });

  const copy = async () => {
    const ok = await copyText($('#or-msg').value);
    $('#or-copy').textContent = ok ? 'Copied. Now paste it to us below' : 'Could not copy. Select the message above';
    if (ok) toast('Order copied — paste into DM or text');
    return ok;
  };
  $('#or-copy').addEventListener('click', copy);
  // Tapping a channel copies first, so the message is ready to paste on arrival
  $$('[data-send]').forEach((a) => a.addEventListener('click', copy));
}
