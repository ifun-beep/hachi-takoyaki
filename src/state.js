import { FILLINGS, SAUCES, TOPPINGS, DIPS, DRINKS } from './data.js';

const byId = (list, id) => list.find((x) => x.id === id);

/* ---- the box being built ---- */
export const box = {
  filling: 'original',
  sauce: 'classic',
  toppings: ['bonito', 'aonori'],
  size: 8,
  qty: 1,
  dips: {},
  note: '',
  drink: 'none',
};
const boxSubs = [];
export const onBox = (fn) => boxSubs.push(fn);
export function setBox(patch) {
  Object.assign(box, patch);
  boxSubs.forEach((f) => f(box, patch));
}

export const fillingOf = () => byId(FILLINGS, box.filling);
export const sauceOf = () => byId(SAUCES, box.sauce);

export function boxLines() {
  const tops = TOPPINGS.filter((t) => box.toppings.includes(t.id)).map((t) => t.name.replace('+ ', ''));
  const dips = DIPS.filter((d) => box.dips[d.id]).map((d) => `${box.dips[d.id]} x ${d.name}`);
  const lines = [
    `${box.qty} x ${box.size} pc ${fillingOf().name}`,
    `Sauce: ${sauceOf().name}`,
    `Toppings: ${tops.length ? tops.join(', ') : 'none'}`,
  ];
  if (dips.length) lines.push(`Dipping cups: ${dips.join(', ')}`);
  if (box.drink !== 'none') lines.push(`Drink: ${byId(DRINKS, box.drink).name}`);
  if (box.note.trim()) lines.push(`Half & half / note: ${box.note.trim()}`);
  return lines;
}

/* ---- items collected for a catering quote ---- */
export const quoteItems = [];
const quoteSubs = [];
export const onQuote = (fn) => quoteSubs.push(fn);
const emitQuote = () => quoteSubs.forEach((f) => f(quoteItems));
export function addToQuote(text) {
  if (!quoteItems.includes(text)) quoteItems.push(text);
  emitQuote();
}
export function removeFromQuote(i) {
  quoteItems.splice(i, 1);
  emitQuote();
}
