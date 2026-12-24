import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../js/engine.js';
import { FACTS, DOCS, JOINS, NEAR, TOPICS, RECAP, ROOM, NOTE_WORDS, ending, epilogue } from '../js/story.js';
import { play, goodNote } from './player.js';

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
  leave(s, 'M.R. was a lover', 'lover');
  assert.equal(s.wore, true);
  leave(s, 'M.R. might be a lover?', 'lover');
  assert.equal(s.wore, false, 'a doubt that was written down should survive');
  read(s, 'stubs'); read(s, 'paper'); join(s, 'stubs', 'widow', 'mr');
  assert.ok(!s.known.includes('lover'));
});

test('the postcard can be checked, and checking it stops the easy story', () => {
  const s = E.wake(E.newGame());
  read(s, 'stubs'); read(s, 'card'); say(s, 'mary');
  assert.equal(E.pair(s, 'stubs', 'card').made, null);
});

test('Josie carries last night into the morning, whether or not you do', () => {
  const morning = noted => {
    const s = E.wake(E.newGame());
    read(s, 'stubs'); read(s, 'card'); join(s, 'stubs', 'card', 'lover'); say(s, 't-lover');
    leave(s, noted);
    return s.chat.map(l => l.text).join(' ');
  };
  assert.match(morning('M.R. was a lover.'), /My note says it flatly/);
  assert.match(morning(''), /only my whole night/);
});

test('going over old ground costs nothing', () => {
  const s = E.wake(E.newGame());
  read(s, 'stubs'); read(s, 'paper'); join(s, 'stubs', 'widow', 'mr');
  const left = E.room(s);
  join(s, 'stubs', 'widow', null); join(s, 'mr', 'stubs', null);
  assert.equal(E.room(s), left);
});

test('a page you have been to before costs only what you marked', () => {
  const s = E.wake(E.newGame());
  read(s, 'stubs'); leave(s, '');
  assert.ok(E.priceOf(s, 'stubs') < 15); assert.equal(E.priceOf(s, 'paper'), E.docCost('paper'));
  read(s, 'stubs'); assert.ok(s.known.includes('stubs'));
});

test('thinking out loud always leads somewhere, all the way to the end', () => {
  const s = E.wake(E.newGame()), heard = [];
  const topic = id => E.topics(s).some(t => t.id === id && t.cost <= E.room(s)) && E.say(s, id);
  for (let i = 0; i < 400 && !(E.lastDay(s) && E.room(s) < 40); i++) {
    s.said = s.said.filter(x => x !== 'nudge');
    const line = topic('nudge') && s.chat.at(-1).text;
    let moved = false;
    if (line) {
      heard.push(line);
      for (const j of JOINS) if (!moved && line.startsWith('Try putting ') && j.makes !== 'lover' && j.of.every(f => s.known.includes(f)) && !s.known.includes(j.makes)) moved = !!E.pair(s, ...j.of).made;
      for (const d of s.docs) if (!moved && line.startsWith('Have you') && line.includes(DOCS[d].sub.slice(1)) && !s.read.includes(d) && E.readDoc(s, d)) { E.factsIn(E.docText(d)).forEach(f => E.lift(s, f)); moved = true; }
      for (const t of ['night', 'kitchen', 'diary', 'inquiry', 'board', 't-mr', 't-wrong', 't-there', 't-board', 't-vigil', 'recap']) if (!moved) moved = topic(t);
    }
    if (!moved) { if (E.lastDay(s)) break; E.writeNote(s, goodNote(s)); E.wake(s); }
  }
  E.gather(s);
  assert.deepEqual(['mr', 'wrong', 'there', 'board', 'vigil'].filter(f => !s.known.includes(f)), [], heard.join('\n'));
});

test('a save from an earlier version still opens', () => {
  const s = E.newGame(); E.wake(s); delete s.toldOn; delete s.back;
  read(s, 'stubs'); read(s, 'paper'); join(s, 'stubs', 'widow', 'mr'); say(s, 't-mr');
  leave(s, ''); E.gather(s); assert.ok(ending(s).length);
});

// Ordinary ways of saying each thing. Every one should get through.
const SAID = {
  name: ['call her josie', 'JOSIE not josephine!'], colin: ['don’t ask about family', 'brother = sore point', 'avoid Colin'],
  bday: ['it’s her birthday sunday but she hates it', 'no birthday wishes', 'born 9 nov, doesn’t celebrate her birthday', 'bday is touchy'],
  mr: ['MR is Miriam Reyle', 'M.R. = drowned skipper’s widow', 'money went to Miriam, wife of the dead skipper', 'the money was for Miriam Reyle'],
  hour: ['HW was 11:52 not 10:52', 'high tide really 11.52pm', 'tide log is an hour out', 'log falsified by one hour', 'he changed the tide log by an hour', 'log was altered 1 hour'],
  wrong: ['skipper was innocent', 'Daniel wasn’t late', 'Daniel not at fault', 'the skipper did nothing wrong', 'Reyle crossed in time', 'captain not to blame', 'inquiry got it wrong'],
  dark: ['light went out ~1am', 'lamp out at 1', 'lamp died around one', 'the light ran out at 1.00'],
  light: ['boat crossed with no light', 'light was out when boat hit', 'Constance came in in the dark', 'light had gone out when the ship wrecked'],
  there: ['light went out bc Arthur was at the birth', 'he left the light for Josie’s birth', 'lamp went out while he was with his wife giving birth', 'Arthur left his post, Josie being born, light went out', 'light out because Josie was being born'],
  board: ['Harbour Board made him change the log', 'Board pressured Arthur to alter tide', 'board forced him to fake the log'],
  kitchen: ['he lit a lamp in the kitchen every birthday eve', 'oil lamp in window every year'],
  vigil: ['kitchen lamp = his penance', 'kitchen lamp was him keeping the light', 'lit the kitchen lamp every year for the drowned skipper', 'kitchen lamp was guilt about the boat'],
  hand: ['Arthur was at the hospital for the birth', 'dad stayed with mum for birth', 'he meant to be back by 1'],
  born: ['Josie born same night', 'same night as her birth'], four: ['lamp lasts 4 hours', 'lamp only burns 4hrs', 'burns for four hours'],
  two: ['bar safe 2 hrs after high water', 'two hour rule for the bar'], struck: ['boat hit at 1:20', 'wreck 1.20am', 'struck twenty past one'],
  lamp: ['lamp filled at 9, next at 5:40', 'last filled 9pm'], log: ['log says 10:52'], later: ['tides get 20 min later each time', 'each tide about twenty mins after'],
  relief: ['asked for relief keeper, refused'], press: ['Board leaned on him about the figure', 'board letter: “look again at your figure”'],
  blame: ['inquiry blamed the skipper', 'they said Daniel was too late'], sworn: ['Arthur swore the light was lit', 'he said light was on'],
  letter: ['letter from Miriam, she knew', 'unopened letter from Reyle'], widow: ['Daniel Reyle drowned', 'skipper Reyle, wife Miriam'],
  stubs: ['money to MR every november', 'paid M.R. yearly'], lover: ['MR = affair?', 'he had another woman'], mary: ['postcard is his sister', 'Aunt Mary wrote it'],
  until: ['bar safe till 1:52'], steer: ['boats steer by the light'], card: ['postcard from Aberdeen'],
};
test('ordinary phrasing gets through', () => {
  const missed = [];
  for (const [id, lines] of Object.entries(SAID)) for (const l of lines) if (!E.carried(l, [id]).length) missed.push(`${id}: ${l}`);
  assert.deepEqual(missed, []);
});
test('the opposite of a fact does not pass for it', () => {
  for (const [id, l] of [['wrong', 'Daniel was too late, his fault'], ['dark', 'the light was burning all night'], ['light', 'boat had the light to steer by'], ['there', 'Josie likes the light'], ['board', 'Harbour Board refused relief'], ['vigil', 'ask about the kitchen lamp'], ['hour', 'tide log says 10.52, check it'], ['mr', 'who is M.R.?']])
    assert.deepEqual(E.carried(l, [id]), [], `${id}: ${l}`);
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
