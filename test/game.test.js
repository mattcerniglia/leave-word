import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../js/engine.js';
import { FACTS, DOCS, JOINS, NEAR, TOPICS, RECAP, ROOM, NOTE_WORDS, ending, epilogue } from '../js/story.js';
import { play } from './player.js';

const read = (s, id) => { assert.ok(E.readDoc(s, id), `no room for ${id} (${E.room(s)} left)`); E.factsIn(E.docText(id)).forEach(f => E.lift(s, f)); };
const join = (s, a, b, makes) => { const r = E.pair(s, a, b); assert.equal(r.made, makes, `${a}+${b}: ${r.text}`); };
const say = (s, id) => { assert.ok(E.topics(s).some(t => t.id === id), `cannot say ${id}`); assert.ok(E.say(s, id), `no room to say ${id}`); };
const leave = (s, t, ...must) => { assert.ok(E.writeNote(s, t), 'note too long'); const c = E.note(s).carries; must.forEach(m => assert.ok(c.includes(m), `note lost ${m}`)); E.wake(s); };

test('every reference points at something real', () => {
  const ok = id => assert.ok(FACTS[id], id);
  for (const d in DOCS) E.factsIn(E.docText(d)).forEach(ok);
  for (const j of [...JOINS, ...NEAR]) { j.of.forEach(ok); if (j.makes) ok(j.makes); }
  Object.values(RECAP).forEach(t => E.factsIn(t).forEach(ok));
  TOPICS.forEach(t => t.tell && ok(t.tell));
});

test('a fact copied out word for word always survives', () => {
  for (const id in FACTS) assert.deepEqual(E.carried(FACTS[id].text, [id]), [id]);
});

test('every fact fits in a note by itself, and vague notes carry nothing', () => {
  for (const id in FACTS) assert.ok(E.count(FACTS[id].text) <= NOTE_WORDS);
  assert.deepEqual(E.carried('Remember what we found! It’s all in the documents. Keep going, you’re close.', Object.keys(FACTS)), []);
});

test('a careful player can find everything, first time through', () => {
  const s = E.wake(E.newGame());
  read(s, 'stubs'); read(s, 'paper'); join(s, 'stubs', 'widow', 'mr'); say(s, 't-mr');
  say(s, 'inquiry');
  leave(s, 'She’s Josie. M.R. = Miriam Reyle, skipper’s widow. Told her. Boat struck 1.20.', 'name', 'mr', 'struck');
  read(s, 'log'); join(s, 'log', 'later', 'hour'); say(s, 'board'); read(s, 'rules');
  leave(s, 'She’s Josie. M.R. = Miriam Reyle, skipper’s widow. High water really 11.52, log faked. Lamp burns four hours. Struck 1.20.', 'name', 'mr', 'hour', 'four', 'struck');
  read(s, 'lamp'); join(s, 'lamp', 'four', 'dark'); join(s, 'dark', 'struck', 'light'); say(s, 'night'); say(s, 'diary'); say(s, 'kitchen');
  join(s, 'kitchen', 'light', 'vigil');
  leave(s, 'Josie. No brother talk. Birthday Sunday, don’t mention. M.R. Miriam Reyle, widow. High water 11.52. Light out at one. Kitchen lamp was for Daniel.', 'name', 'colin', 'bday', 'mr', 'hour', 'dark', 'vigil');
  read(s, 'diary'); join(s, 'dark', 'hand', 'there'); read(s, 'figure'); join(s, 'press', 'hour', 'board'); say(s, 't-board');
  leave(s, 'Josie. No brother talk. Birthday Sunday, don’t mention. Miriam Reyle, widow. High water 11.52. Light out: Arthur at birth. Kitchen lamp for Daniel.', 'there', 'vigil', 'hour', 'mr');
  read(s, 'inquiry'); join(s, 'hour', 'blame', 'wrong'); say(s, 'open'); read(s, 'letter');
  leave(s, 'Josie. Birthday today, not kept. Miriam Reyle, widow, knew. Daniel in time. Light out: Arthur at birth. Kitchen lamp for Daniel.', 'bday', 'mr', 'wrong', 'there', 'vigil');
  assert.ok(E.lastDay(s));
  say(s, 'recap'); // she kept the part that wasn't in the note
  for (const f of ['mr', 'wrong', 'board', 'there', 'vigil']) assert.ok(s.known.includes(f), f);
  const lines = ending(s); assert.ok(lines.filter(b => b.choice).length === 2);
  s.end.truth = true; assert.match(epilogue(s).join(' '), /four hours/);
});

test('a guess hardens overnight, and being wrong can be put right', () => {
  const s = E.wake(E.newGame());
  read(s, 'stubs'); read(s, 'card'); join(s, 'stubs', 'card', 'lover');
  leave(s, 'M.R. might be a lover?', 'lover');
  assert.equal(s.wore, true);
  read(s, 'stubs'); read(s, 'paper'); join(s, 'stubs', 'widow', 'mr');
  assert.ok(!s.known.includes('lover'));
});

test('nothing breaks for careless players or empty notes', () => {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const found = [];
  for (let i = 0; i < 300; i++) {
    const { s, log } = play({ skill: 0.4, rnd, early: false, ...(i % 3 ? {} : { note: () => '' }) });
    for (const l of log) assert.ok(l.used <= ROOM, 'overfull');
    for (const truth of [true, false]) { s.end.truth = truth; assert.ok(ending(s).length && epilogue(s).length); }
    if (i % 3) found.push(['mr', 'wrong', 'there', 'board', 'vigil'].filter(f => s.known.includes(f)).length);
  }
  assert.ok(found.some(n => n >= 3)); assert.ok(found.filter(n => n === 5).length < found.length / 2, 'too easy');
});
