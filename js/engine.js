// The rules, with no drawing in them. Everything here runs in node too.
import { DAYS, ROOM, THINK, NOTE_WORDS, FACTS, JOINS, NEAR, NOTHING, DOCS, TOPICS, RECAP, opening } from './story.js';

export const plain = t => t.replace(/\[\[\w+\|(.+?)\]\]/g, '$1');
export const count = t => (plain(String(t)).match(/[\p{L}\p{N}][\p{L}\p{N}’'.:-]*/gu) || []).length;
export const factsIn = t => [...String(t).matchAll(/\[\[(\w+)\|/g)].map(m => m[1]);

export function docText(id) {
  return DOCS[id].body.map(p => typeof p === 'string' ? p : p.table.flat().join(' ')).join(' ');
}
export const docCost = id => count(docText(id));
// Josie remembers what you picked out last time, and puts a pencil mark beside it.
// Going back to a page costs only the marked words.
export function priceOf(s, id) {
  const marks = [...docText(id).matchAll(/\[\[(\w+)\|(.+?)\]\]/g)].filter(m => s.everKnown.includes(m[1]));
  return marks.length ? count(marks.map(m => m[2]).join(' ')) : docCost(id);
}
export const linesCost = ls => ls.reduce((a, l) => a + count(l.text), 0);

export function newGame() {
  return {
    v: 1, day: 0, phase: 'wake', used: 0, known: [], read: [], chat: [], said: [], thoughts: 0,
    docs: Object.keys(DOCS).filter(d => DOCS[d].start), arrived: [], due: {},
    asked: {}, told: [], heard: [], onceDone: [], trust: 0, slips: {}, flags: {}, wore: false,
    notes: [], tides: [], everKnown: [], end: {},
  };
}
export const room = s => ROOM - s.used;
export const note = s => s.notes.length ? s.notes[s.notes.length - 1] : null;

// ---- the note: which known things do these words actually carry?
export const tidy = t => t.toLowerCase().replace(/[’‘]/g, "'").replace(/(\d)[.:](\d\d)(?!\d)/g, '$1$2').replace(/(\d)(?=[a-z])/g, '$1 ');
export function carried(text, known) {
  const t = tidy(text);
  return known.filter(id => FACTS[id].keys.some(g => g.every(rx => rx.test(t))));
}

// Either of these puts an end to the easy story.
const noLover = s => s.known.includes('mr') || s.known.includes('mary');

function learn(s, id) {
  if (!FACTS[id] || s.known.includes(id)) return false;
  if (id === 'mr') s.known = s.known.filter(x => x !== 'lover');
  if (id === 'mary') s.known = s.known.filter(x => x !== 'lover');
  if (id === 'lover' && noLover(s)) return false;
  s.known.push(id);
  if (!s.everKnown.includes(id)) s.everKnown.push(id);
  return true;
}

function speak(s, lines) {
  for (const l of lines) {
    s.chat.push(l);
    s.used += count(l.text);
    if (l.who === 'josie') for (const f of factsIn(l.text)) {
      if (!s.heard.includes(f)) s.heard.push(f);
      learn(s, f); // what is said to you, you know
    }
  }
}

const HEDGE = /\?|might|may\b|maybe|perhaps|possib|probab|think|guess|unsure|not sure|could be|unproven|theory/i;

export function wake(s) {
  const last = note(s);
  s.phase = 'work'; s.used = 0; s.known = []; s.read = []; s.chat = []; s.said = []; s.thoughts = 0; s.wore = false;
  if (last) {
    s.used += count(last.text);
    // A guess comes back as a certainty, unless the note spent a word on the doubt.
    for (const f of last.carries) { learn(s, f); if (f === 'lover') s.wore = !HEDGE.test(last.text); }
  }
  // Deliveries. If nobody has asked by now, she finds things on her own.
  const bring = (doc, on) => { if (!s.docs.includes(doc) && s.day >= on) { s.docs.push(doc); s.arrived.push(doc); } };
  s.arrived = [];
  bring('inquiry', s.asked.inquiry ? s.due.inquiry : 2);
  bring('refusal', s.asked.board ? s.due.board : 3);
  bring('figure', s.asked.board ? s.due.board : 3);
  bring('diary', s.asked.diary ? s.due.diary : 4);
  speak(s, opening(s));
  return s;
}

export function readDoc(s, id) {
  if (s.read.includes(id)) return true;
  if (!s.docs.includes(id) || priceOf(s, id) > room(s)) return false;
  s.read.push(id); s.used += priceOf(s, id);
  return true;
}
export function lift(s, id) { return learn(s, id); }

const same = (p, a, b) => (p[0] === a && p[1] === b) || (p[0] === b && p[1] === a);
export function pair(s, a, b) {
  // Seeing that you already have something is free.
  const part = (x, y) => JOINS.some(j => j.makes === x && j.of.includes(y));
  const known = JOINS.find(j => same(j.of, a, b) && s.known.includes(j.makes));
  if (known || part(a, b) || part(b, a)) {
    const text = known ? 'I already have that.' : 'One of those is already part of the other.';
    s.chat.push({ who: 'thought', text });
    return { ok: true, made: null, text };
  }
  if (THINK > room(s)) return { ok: false };
  const join = JOINS.find(j => same(j.of, a, b));
  let text, made = null;
  if (join && !(join.makes === 'lover' && noLover(s))) { made = join.makes; text = join.say; }
  else text = (NEAR.find(j => same(j.of, a, b)) || {}).say || NOTHING[s.thoughts++ % NOTHING.length];
  s.used += THINK;
  s.chat.push({ who: 'thought', text });
  if (made) learn(s, made);
  return { ok: true, made, text };
}

export function topics(s) {
  const k = new Set(s.known);
  return TOPICS.filter(t => !s.said.includes(t.id) && !s.onceDone.includes(t.id) && !(t.tell && s.told.includes(t.tell)) && t.when(s, k))
    .map(t => ({ id: t.id, label: t.label, tell: !!t.tell, cost: linesCost(t.lines(s, k)) }));
}
export function say(s, id) {
  const t = TOPICS.find(x => x.id === id);
  const lines = t.lines(s, new Set(s.known));
  if (linesCost(lines) > room(s)) return false;
  s.said.push(id);
  if (t.once) s.onceDone.push(id);
  speak(s, lines);
  if (t.asks) { s.asked[t.asks] = true; s.due[t.asks] = s.day + 1; }
  if (t.tell) for (const x of [t.tell, ...(t.also || [])]) if (!s.told.includes(x)) { s.told.push(x); (s.toldOn ||= {})[x] = s.day; }
  if (t.tell === 'mr') s.told = s.told.filter(x => x !== 'lover');
  if (t.then) t.then(s);
  s.trust += t.trust || 0;
  return true;
}

// Before the telling: anything Josie was told and you've lost, she gives back.
export function gather(s) {
  s.end = {};
  const covered = { light: 'there', hour: 'wrong' };
  const lost = s.told.filter(f => RECAP[f] && !s.known.includes(f) && !s.told.includes(covered[f]));
  s.back = [...new Set([...(s.back || []), ...lost])];
  s.back.forEach(f => learn(s, f));
}

export const lastDay = s => s.day === DAYS.length - 1;
// Enough to tell it early, if the player gets there before Sunday.
export const canTell = s => lastDay(s) || (s.known.includes('mr') && s.known.includes('there') && (s.known.includes('wrong') || s.known.includes('hour')));

export function writeNote(s, text) {
  const words = count(text);
  if (words > NOTE_WORDS) return false;
  const carries = carried(text, s.known);
  s.notes.push({ day: s.day, text: text.trim(), carries, knew: s.known.length });
  s.tides.push(s.used / ROOM);
  if (s.phase === 'last') { s.phase = 'epilogue'; return true; }
  s.day += 1; s.phase = 'wake';
  return true;
}
