// A few pretend players, for checking the game can be finished and isn't trivial.
import * as E from '../js/engine.js';
import { DOCS, JOINS, FACTS, NOTE_WORDS } from '../js/story.js';

// Short phrasings a thoughtful player might write.
export const TERSE = {
  name: 'Call her Josie.', bday: 'Birthday Sunday, don’t mention.', colin: 'Never ask about brother.',
  mr: 'M.R. = Miriam Reyle, skipper’s widow.', hour: 'High water 11.52.', wrong: 'Daniel Reyle was in time.',
  dark: 'Light out at one.', light: 'Boat crossed, light out.', there: 'Light out: Arthur at Josie’s birth.', board: 'Board had him change log.',
  kitchen: 'Kitchen lamp every year.', vigil: 'Kitchen lamp was for Daniel.', letter: 'Miriam knew, wrote letter.', relief: 'Board refused relief.',
  hand: 'Arthur at birth, back by one.', press: 'Board: change figure.', four: 'Lamp burns four hours.', lamp: 'Lamp filled 9pm, then 5.40.', born: 'Born that night.',
};
const PRIORITY = ['name', 'mr', 'there', 'wrong', 'vigil', 'board', 'kitchen', 'dark', 'light', 'hour', 'bday', 'colin', 'letter', 'relief', 'hand', 'four', 'lamp', 'press'];

// No point working out a step you've already got past.
const PAST = { dark: ['light', 'there'], until: ['wrong'], hour: ['wrong'], light: ['there'] };
const stale = (s, id) => s.known.includes(id) || (PAST[id] || []).some(x => s.known.includes(x));
// Which facts are still worth looking for, working backwards from what's missing.
function wanted(s) {
  const want = new Set();
  const chase = id => { if (stale(s, id) || want.has(id)) return; want.add(id); for (const j of JOINS) if (j.makes === id) j.of.forEach(chase); };
  ['mr', 'there', 'wrong', 'board', 'vigil', 'letter'].forEach(chase);
  return want;
}

export function goodNote(s) {
  const got = [];
  for (const f of PRIORITY) {
    if (!s.known.includes(f) || s.told.includes(f) && !['mr', 'there', 'wrong'].includes(f) && s.known.length > 14) continue;
    if (f === 'light' && s.known.includes('there') || f === 'hour' && s.known.includes('wrong') || f === 'dark' && (s.known.includes('light') || s.known.includes('there'))) continue;
    const next = [...got, TERSE[f]].join(' ');
    if (E.count(next) <= NOTE_WORDS) got.push(TERSE[f]);
  }
  return got.join(' ');
}

export function play({ note = goodNote, skill = 1, rnd = Math.random, early = true } = {}) {
  const s = E.newGame();
  const log = [];
  for (;;) {
    E.wake(s);
    for (const l of s.chat) for (const f of E.factsIn(l.text)) E.lift(s, f);
    for (let guard = 0; guard < 80; guard++) {
      let moved = false;
      for (const j of JOINS) {
        if (j.makes === 'lover' || stale(s, j.makes) || !j.of.every(f => s.known.includes(f)) || rnd() > skill) continue;
        if (E.pair(s, ...j.of).ok) moved = true;
      }
      const ts = E.topics(s).filter(t => t.cost <= E.room(s) && !['father', 'colin', 't-hour', 't-light'].includes(t.id));
      if (ts.length) { E.say(s, ts[0].id); moved = true; }
      else {
        const useful = s.docs.filter(d => !s.read.includes(d) && d !== 'card' && E.priceOf(s, d) <= E.room(s))
          .map(d => ({ d, n: E.factsIn(E.docText(d)).filter(f => wanted(s).has(f)).length }))
          .filter(x => x.n || rnd() > skill).sort((a, b) => b.n - a.n);
        if (useful.length) {
          const pick = skill === 1 ? useful[0] : useful[Math.floor(rnd() * useful.length)];
          E.readDoc(s, pick.d); for (const f of E.factsIn(E.docText(pick.d))) E.lift(s, f); moved = true;
        }
      }
      if (!moved) break;
    }
    log.push({ day: s.day, used: s.used, known: [...s.known], trust: s.trust });
    if (E.lastDay(s) || early && E.canTell(s)) return { s, log };
    E.writeNote(s, note(s));
  }
}
