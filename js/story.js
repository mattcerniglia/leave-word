// Everything anyone says or writes in the game.
//
// Markup: [[factId|visible words]] marks a phrase the player can lift.
// Text is measured in words, and the words are what fill the sitting, so
// every line here has a price. Cutting a sentence makes the game easier.

export const DAYS = ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const ROOM = 360;       // words that fit in one sitting
export const THINK = 12;       // words it costs to put two things together, whatever comes of it
export const NOTE_WORDS = 30;  // words that fit in the note

// ---------------------------------------------------------------- facts
// keys: a note carries a fact if every pattern in any one group matches.
// Digits are normalised first, so 11.52, 11:52 and 1152 are all "1152".

const n = {
  mr: /\bm\W{0,2}r\b|reyle|miriam/, hw: /high|hw\b|tide|log/, light: /light|lamp/,
  arthur: /arthur|father|dad|\bhe\b|keeper/, josie: /josie|\bshe\b|\bher\b|josephine/,
  daniel: /daniel|reyle|skipper|captain/, boat: /constance|boat|ship|wreck/, born: /birth|born|baby/,
};

export const FACTS = {
  name:    { text: 'She is Josie. Only her father called her Josephine.', keys: [[/josie/]], kind: true },
  colin:   { text: 'Her brother Colin and she don’t speak. Don’t ask.', keys: [[/colin|brother|family/]], kind: true },
  bday:    { text: 'Sunday is her birthday. She doesn’t keep it.', keys: [[/birthday/, /sunday|today|tomorrow|keep|don.?t|no |not |never|9/], [/bday/]], kind: true },

  stubs:   { text: 'M.R. was sent money every 9 November, 1962 to 2010.', keys: [[n.mr, /money|paid|pay|stub|order|sent/]] },
  card:    { text: '“M.” wrote to Arthur from Aberdeen: thinking of you always.', keys: [[/aberdeen|postcard/]] },
  log:     { text: 'The log gives high water as 10.52 pm on 8 November 1961.', keys: [[/1052/]] },
  later:   { text: 'Each high water comes about twenty minutes after the last one.', keys: [[/twenty|20/, /later|after|min|each/]] },
  struck:  { text: 'The Constance struck Harrow Bar at 1.20 am, 9 November 1961.', keys: [[/\b120\b/], [/twenty past (one|1)/]] },
  widow:   { text: 'Her skipper, Daniel Reyle, drowned. He left a widow, Miriam.', keys: [[/miriam/], [/reyle/, /drown|widow|skipper|died/]] },
  two:     { text: 'The bar is safe until two hours after high water.', keys: [[/two hours?|2 ?h/]] },
  four:    { text: 'The lamp burns four hours, then goes out.', keys: [[/four hours?|4 ?h/]] },
  steer:   { text: 'At night the boats have only the light to steer by.', keys: [[/steer/]] },
  lamp:    { text: 'The lamp was filled at 9 pm and not touched until 5.40.', keys: [[/540/], [/lamp|light|fill/, /\b9 ?pm|nine|900/]] },
  blame:   { text: 'The inquiry blamed the skipper for crossing too late.', keys: [[/blam|inquiry|error/, /skipper|daniel|reyle|late|him/], [n.daniel, /too late/]] },
  sworn:   { text: 'Arthur told the inquiry the light was burning.', keys: [[n.light, /told|said|swor|claim|lied/, /burning|\blit\b|\bon\b/]] },
  born:    { text: 'Josie was born that same night, at Stennick, fourteen miles away.', keys: [[/born/], [/birth\b/]] },
  hand:    { text: 'Arthur stayed at the birth. He’d meant to be back by one.', keys: [[/back by one|back by 1/], [n.arthur, /\bat\b|stay|with|there/, /birth\b|hospital|born|mother/]] },
  relief:  { text: 'He asked for a relief keeper. The Board refused.', keys: [[/relief/], [/board/, /refus|said no/]] },
  press:   { text: 'The Board told Arthur to look again at his figure.', keys: [[/board/, /figure|look again|press|change|told|made|forced|threat/]] },
  kitchen: { text: 'Every year, the night before her birthday, he burned a lamp in the kitchen till dawn.', keys: [[/kitchen/], [/window/, n.light]] },
  letter:  { text: 'Miriam wrote in 2011. She had always known. He never opened it.', keys: [[/letter/, /miriam|reyle|m\W?r\b|open/], [/miriam/, /knew|known|wrote/]] },

  mary:    { text: 'The postcard is from his sister, Mary.', keys: [[/mary|sister|aunt/]] },

  // things worked out
  lover:   { text: 'M.R. might be a woman Arthur loved.', worn: 'M.R. was a woman Arthur loved.', keys: [[/lover|loved|affair|mistress|other woman|romance/]], made: true },
  mr:      { text: 'M.R. is Miriam Reyle, the drowned skipper’s widow. The money went to her.', keys: [[/miriam/, /widow|wife|m\W?r\b|skipper/], [/m\W?r\b/, /widow/], [/miriam reyle/]], made: true },
  hour:    { text: 'The log is wrong by an hour. High water was 11.52.', keys: [[/1152/], [/log|tide/, /hour/, /wrong|out|off|fals|chang|alter|moved|fake/]], made: true },
  until:   { text: 'That night the bar was safe until 1.52.', keys: [[/\b152\b/]], made: true },
  wrong:   { text: 'Daniel Reyle crossed in time. He was not to blame.', keys: [[n.daniel, /in time|innocent|nothing wrong|not to blame|wasn.?t|not late|blameless|not at fault|no fault|not guilty/], [/inquiry/, /wrong/]], made: true },
  dark:    { text: 'The light went out at about one o’clock.', keys: [[n.light, /\bout\b|dark|unlit|died|failed/, /\bone\b|\b1\b|1 ?am|100/]], made: true },
  light:   { text: 'The Constance crossed in the dark. The light was out.', keys: [[n.light, /\bout\b|dark|unlit|died|failed|\bno (light|lamp)/, n.boat], [n.boat, /dark/]], made: true },
  there:   { text: 'The light went out because Arthur was at Josie’s birth.', keys: [[n.light, /\bout\b|dark|unlit|died|failed/, /birth\b|born/], [/left/, n.light, /birth\b|born|baby/]], made: true },
  board:   { text: 'The Board had Arthur move the tide by an hour. He signed it.', keys: [[/board/, /log|hour|tide|1152|1052/]], made: true },
  vigil:   { text: 'The kitchen lamp was the light. He kept it for Daniel, every year.', keys: [[/kitchen|window/, /daniel|reyle|skipper|keeping the light|kept the light|vigil|atone|penance|memor|constance|harbou?r light|guilt/]], made: true },
};

// ---------------------------------------------------------- working out
// Two known things that together make a third.

export const JOINS = [
  { of: ['stubs', 'card'], makes: 'lover', say: 'Money every year. A card signed with one letter. It fits, and it is what she’s afraid of. But fitting isn’t knowing.' },
  { of: ['stubs', 'widow'], makes: 'mr', say: 'The same initials. And the date on every stub is the date the boat was lost.' },
  { of: ['log', 'later'], makes: 'hour', say: 'The morning’s high water was 11.34. The next has to be later: 11.52. The log says 10.52. One figure has been changed.' },
  { of: ['hour', 'two'], makes: 'until', say: '11.52, and two hours of safe water after it.' },
  { of: ['until', 'struck'], makes: 'wrong', say: 'She struck at twenty past one. There was half an hour of safe water left. He was in time.' },
  { of: ['hour', 'blame'], makes: 'wrong', say: 'Give the hour back, and he was ninety minutes past high water, not two and a half hours. He was in time.' },
  { of: ['lamp', 'four'], makes: 'dark', say: 'Filled at nine. Four hours. Nobody came back to it until morning.' },
  { of: ['dark', 'struck'], makes: 'light', say: 'Out at one. She struck at twenty past. He had been steering by something that wasn’t there any more.' },
  { of: ['dark', 'steer'], makes: 'light', say: 'Anything crossing the bar after one had nothing to steer by.' },
  { of: ['dark', 'sworn'], makes: 'light', say: 'He said it was burning. His own lamp book says it can’t have been.' },
  { of: ['dark', 'hand'], makes: 'there', say: 'He filled it at nine and meant to be back by one. That was exactly as long as it would last. Then he stayed.' },
  { of: ['light', 'hand'], makes: 'there', say: 'He filled it at nine and meant to be back by one. That was exactly as long as it would last. Then he stayed.' },
  { of: ['lamp', 'hand'], makes: 'there', say: 'Filled at nine, and he meant to be back by one. He knew how long it would burn. Then he stayed, and it went out.' },
  { of: ['press', 'hour'], makes: 'board', say: 'They wanted an hour gone. He gave them the hour.' },
  { of: ['press', 'log'], makes: 'board', say: '“Your figure for the evening of the 8th.” That’s this one. It was changed after they wrote to him.' },
  { of: ['kitchen', 'light'], makes: 'vigil', say: 'Filled every four hours, till dawn, on that one night. He wasn’t avoiding her. He was keeping the light.' },
  { of: ['kitchen', 'there'], makes: 'vigil', say: 'Filled every four hours, till dawn, on that one night. He wasn’t avoiding her. He was keeping the light.' },
];

// Right to put side by side, but not enough.
export const NEAR = [
  { of: ['log', 'two'], say: 'By the log, the bar was safe until 12.52. That only helps if the log is right.' },
  { of: ['two', 'struck'], say: 'I’d need to know when high water really was.' },
  { of: ['log', 'struck'], say: 'Two and a half hours apart. Is that too long? I’d need the rule.' },
  { of: ['log', 'blame'], say: 'The blame rests on this one figure. Is the figure right?' },
  { of: ['lamp', 'struck'], say: 'Nobody touched the lamp in between. How long does it burn?' },
  { of: ['lamp', 'steer'], say: 'How long does a lamp burn if nobody comes?' },
  { of: ['lamp', 'sworn'], say: 'He said it was burning. How long would it have lasted?' },
  { of: ['lamp', 'born'], say: 'He left the lamp alone all night, and she was born that night. I’d need someone who was in the room.' },
  { of: ['dark', 'born'], say: 'She was born that night. Was he there? I’d need someone who was in the room.' },
  { of: ['light', 'born'], say: 'She was born that night. Was he there? I’d need someone who was in the room.' },
  { of: ['struck', 'born'], say: 'The same night. That can’t be nothing. Where was Arthur?' },
  { of: ['kitchen', 'four'], say: 'So he’d have been up every four hours, all night. Like a keeper. Why that night?' },
  { of: ['kitchen', 'dark'], say: 'The lamp he did keep, and the one he let go out. Did it matter, that it went out?' },
  { of: ['kitchen', 'lamp'], say: 'The lamp he did keep, and the one he didn’t. What happened that night?' },
  { of: ['kitchen', 'born'], say: 'The night she was born. She thinks it’s about her. What else happened?' },
  { of: ['kitchen', 'bday'], say: 'The night before her birthday. What else happened on that night?' },
  { of: ['stubs', 'struck'], say: 'The same date. Who would he owe, for that?' },
];
export const NOTHING = ['I can’t make those touch.', 'Nothing there that I can see.', 'Those are just two true things.', 'No. Not those two.'];

// Questions the sitting keeps open, given only what it knows right now.
export const QUESTIONS = [
  { q: 'Who is M.R.?', when: k => !k.has('mr') },
  { q: 'Is the tide log right about that night?', when: k => (k.has('log') || k.has('blame')) && !k.has('hour') },
  { q: 'Was the skipper really too late?', when: k => (k.has('blame') || k.has('hour')) && !k.has('wrong') },
  { q: 'Who changed the figure, and why?', when: k => k.has('hour') && !k.has('board') },
  { q: 'Was the light still burning at 1.20?', when: k => (k.has('lamp') || k.has('four')) && !k.has('dark') && !k.has('light') && !k.has('there') },
  { q: 'Where was Arthur when the light went out?', when: k => (k.has('dark') || k.has('light')) && !k.has('there') },
  { q: 'Why did he owe Miriam anything?', when: k => k.has('mr') && !['dark', 'light', 'there', 'wrong'].some(x => k.has(x)) },
  { q: 'Why doesn’t she keep her birthday?', when: k => k.has('bday') && !k.has('kitchen') && !k.has('vigil') },
  { q: 'What did Miriam write to him?', when: (k, s) => s.flags.sealed && !k.has('letter') && !s.told.includes('letter') },
  { q: 'Who is M., in Aberdeen?', when: k => k.has('card') && !k.has('mary') && !k.has('mr') },
  { q: 'Why the lamp in the kitchen?', when: k => k.has('kitchen') && !k.has('vigil') },
];

// ------------------------------------------------------------- the box

export const DOCS = {
  stubs: { title: 'Money order stubs', sub: 'in a tobacco tin', style: 'type', start: true, body: [
    'Forty-nine stubs in a perished rubber band. The first is for two pounds. The last is for sixty.',
    'Every one is made out in the same small capitals:',
    '“[[stubs|M.R., c/o Post Office, Stennick. 9 November.]]”',
    'They run from 1962 to 2010 without a gap. There is no letter with them, and nothing to say what the money was for.',
  ] },
  log: { title: 'Tide log, 1961', sub: 'the week of 6 November', style: 'hand', start: true, body: [
    { table: [['', 'High water', 'High water'], ['Mon 6', '10.18 am', '10.39 pm'], ['Tue 7', '10.58 am', '11.16 pm'], ['Wed 8', '11.34 am', '[[log|10.52 pm]]'], ['Thu 9', '12.11 pm', '—']] },
    'In the margin: “[[later|Runs about twenty minutes later each time]], near enough. Good springs this week, new moon on the 8th.”',
    'All of it is in pencil except one figure on the Wednesday, which has been gone over in ink.',
  ] },
  paper: { title: 'Newspaper cutting', sub: 'folded into the tide log', style: 'print', start: true, body: [
    'STENNICK OBSERVER, 17 November 1961',
    'The motor fishing vessel Constance was lost on Harrow Bar in the early hours of Thursday last week. [[struck|She struck at twenty past one]] and broke up before the lifeboat could reach her.',
    'Two of her crew got ashore. [[widow|Her skipper, Daniel Reyle, 31, was drowned. He leaves a widow, Miriam.]]',
    'An inquiry into the loss will be held by the Harbour Board.',
  ] },
  rules: { title: 'Card of rules', sub: 'pinned inside the gauge house door', style: 'print', start: true, body: [
    'HARROW SLIP. FOR THE KEEPER.',
    '1. [[two|The bar may be crossed until two hours after high water]], and no later.',
    '2. The leading light is to be shown from dusk to dawn. [[steer|Boats crossing by night steer by it and have nothing else.]]',
    '3. [[four|The lamp, filled and trimmed, burns four hours.]] It is on no account to be left longer.',
  ] },
  lamp: { title: 'Lamp book, 1961', sub: 'one line for every filling', style: 'hand', start: true, body: [
    { table: [['7 Nov', 'lit 4.27', '8.15', '12.10', '4.05'], ['8 Nov', 'lit 4.25', '8.20', '[[lamp|9.00]]', '—'], ['9 Nov', '[[lamp|5.40 am]]', 'lit 4.24', '8.20', '12.15']] },
    'Every other night in the book has the same steady four entries. There are eleven years of them.',
  ] },
  card: { title: 'Postcard', sub: 'a harbour in the rain', style: 'hand', start: true, body: [
    'Postmarked Aberdeen, 1964.',
    '“Weather poor, food worse. You did what you could, and I wish you’d believe it. [[card|Thinking of you always. M.]]”',
    'It has been pinned up and taken down more than once. There are four sets of holes.',
  ] },

  inquiry: { title: 'The inquiry report', sub: 'from the county archive', style: 'type', body: [
    'HARBOUR BOARD. LOSS OF THE M.F.V. CONSTANCE.',
    'High water, by the keeper’s log, was at 10.52 pm. The vessel struck at 1.20 am, some two and a half hours after. The bar may not be crossed beyond two.',
    'The keeper, Mr A. Pell, [[sworn|stated that the light was burning.]]',
    'The Board finds that [[blame|the skipper attempted the bar too late, and that the loss was by his own error.]] No sum is payable to his dependants.',
  ] },
  diary: { title: 'Her mother’s diary', sub: 'November 1961', style: 'hand', body: [
    '“Thursday 9th. A girl, at five past one in the morning. Josephine.',
    'Arthur got in by ten, soaked to the knees, still in his oilskin. [[hand|Said he had to be back by one, and then he didn’t go.]] He had hold of my hand and I would not have let him.',
    'Friday. He came again. He sat with her in his lap and did not say one word. I asked what was wrong and he said it was only that she was so small.”',
  ] },
  refusal: { title: 'Letter from the Board', sub: '3 October 1961', style: 'type', body: [
    'Dear Pell,',
    'Your request for [[relief|a relief keeper during the week of your wife’s confinement]] has been considered.',
    '[[relief|The Board does not feel the expense is justified.]] No doubt some arrangement can be made with a neighbour.',
  ] },
  figure: { title: 'Letter from the Board', sub: '11 November 1961', style: 'type', body: [
    'Dear Pell,',
    'It would be most regrettable were the log to suggest that a boat had crossed in good time, and come to grief for some other reason.',
    'Before the book is sent up, [[press|you will wish to look again at your figure for the evening of the 8th.]]',
    'I need not remind you that the house goes with the post, and that you now have a child to think of.',
  ] },
  letter: { title: 'Miriam’s letter', sub: 'Stennick, 2011. Never opened until now', style: 'hand', body: [
    '“Mr Pell. I have had your money forty-nine times and never written. [[letter|I knew who it was from the first one.]]',
    'Danny could read a tide table. I told the inquiry so. A man wrote it down and nothing came of it.',
    'I was angry every year and I cashed every one. It bought shoes, and later on a roof.',
    'You needn’t send any more. I am not writing to let you off. I am writing because I heard you had a daughter born that night, and I think about her. I hope nobody has ever let her believe it was because of her.',
    'Miriam Reyle”',
  ] },
};

// What you told her yesterday, she has had all night. You may not have it at all.
// Heaviest first; only one is said.
const NIGHTS = [
  { id: 'there', say: 'I went and stood where the light used to be.',
    kept: [['you', 'How was it?'], ['josie', 'Small.']],
    lost: [['you', 'Which light was that?'], ['josie', 'You told me yesterday. You were kind about it, too. Ask me, and I’ll tell you.']] },
  { id: 'light', say: 'I’ve been up since four. If that light was out, somebody let it go out.',
    kept: [['you', 'I know. I’m still looking for where he was.']],
    lost: [['you', 'Which light?'], ['josie', 'Oh. It’s only me that’s got that one, then.']] },
  { id: 'vigil', say: 'I lit it last night. The lamp. Just to see.',
    kept: [['you', 'How long did it burn?'], ['josie', 'I let it go out. That seemed allowed.']],
    lost: [['you', 'Which lamp?'], ['josie', 'Ask me what you told me. I’d like to say it out loud.']] },
  { id: 'lover', say: 'I was awake half the night with her. Whoever she was.',
    kept: [['you', 'My note says it flatly. I don’t know how sure I was when I wrote it.'], ['josie', 'You sounded sure enough.']],
    doubted: [['you', 'My note says it’s only a guess. I should have said that louder.'], ['josie', 'You did say it. I heard the other thing.']],
    lost: [['you', 'With whom?'], ['josie', 'You don’t have it. Never mind. It was only my whole night.']] },
];
function lastNight(s, k) {
  const n = NIGHTS.find(x => s.toldOn?.[x.id] === s.day - 1 && s.told.includes(x.id));
  return n ? [J(n.say), ...(!k.has(n.id) ? n.lost : n.doubted && !s.wore ? n.doubted : n.kept).map(([who, text]) => ({ who, text }))] : [];
}

// --------------------------------------------------------- how days open
// These lines are not chosen. Without the note, this is simply what you say.

const Y = t => ({ who: 'you', text: t });
const J = t => ({ who: 'josie', text: t });

export function opening(s) {
  const k = new Set(s.known);
  const out = [];
  const d = s.day;
  if (d === 0) return [
    Y('Hello. You must be Josephine Pell.'),
    J('[[name|Josie. Only Dad ever called me Josephine]], and he died in April.'),
    J('I’m clearing his house, and I have to be out on Sunday. He kept the tide gauge at Harrow Slip, and the light. There’s a box. I’ve scanned what I could.'),
    J('He sent somebody money every November, for as long as I can remember. M.R. I think he had another family. I’d like to know before I hand back the keys.'),
  ];
  // her name
  if (k.has('name')) {
    out.push(Y('Morning, Josie.'));
    out.push(J(['', 'You remembered. Or you wrote it down. Either way.', 'Morning. I slept in his chair.', 'Morning, you.', 'Morning. Kettle’s on, not that it’s any use to you.', 'Morning.'][d]));
    s.trust += 1;
  } else {
    out.push(Y('Good morning. You must be Josephine Pell.'));
    s.slips.name = (s.slips.name || 0) + 1;
    out.push(J(['[[name|It’s Josie.]] I did say.', '[[name|Josie.]] We do this every morning, do we?', '[[name|Josie.]]'][Math.min(s.slips.name, 3) - 1]));
    s.trust -= 1;
  }
  out.push(...lastNight(s, k));
  // Colin
  if (d === 2 || d === 4) {
    if (k.has('colin')) {
      out.push(Y('You’ve been at this on your own all week. Have you eaten?'));
      out.push(J(d === 2 ? 'Toast. Thank you for not asking about my brother.' : 'Soup. An actual bowl of it. You’d be proud.'));
      s.trust += 1;
    } else {
      out.push(Y('That’s a lot of house for one person. Is there any family who could help?'));
      if (s.heard.includes('colin')) {
        out.push(J('You’ve asked me that. [[colin|Colin and I don’t speak]], and I said I didn’t want to explain it twice.'));
        s.slips.colin = (s.slips.colin || 0) + 1;
        s.trust -= 1;
      } else {
        out.push(J('There’s a brother. [[colin|Colin. We don’t speak]], and I’d rather not explain it twice.'));
      }
    }
  }
  // what she has brought
  const got = s.arrived.map(x => x);
  if (got.includes('inquiry')) out.push(J(s.asked.inquiry ? 'The archive sent that inquiry report. It’s in the box.' : 'I wrote to the county archive myself. There was an inquiry about a boat. It’s in the box.'));
  if (got.includes('refusal')) out.push(J(s.asked.board ? 'I found his letters from the Harbour Board. Two of them, inside a biscuit tin, inside another biscuit tin.' : 'There were two letters from the Harbour Board, hidden in a biscuit tin. In the box now.'));
  if (got.includes('diary')) out.push(J(s.asked.diary ? 'Mum’s diary is in the box. I haven’t read it. You do it.' : 'I came across Mum’s diary. I can’t face it. You read it.'));
  if (d === 5) {
    if (k.has('bday')) {
      out.push(Y('I know what day it is. I won’t make anything of it.'));
      out.push(J('Thank you. That’s the nicest anyone’s been about it.'));
      s.trust += 1;
    } else {
      out.push(Y('I see from the file that it’s your birthday. Many happy returns.'));
      out.push(J(s.heard.includes('bday') ? '[[bday|I don’t keep it.]] I told you that.' : '[[bday|I don’t keep it.]] But thank you.'));
      if (s.heard.includes('bday')) { s.slips.bday = 1; s.trust -= 1; }
    }
    out.push(J('The van’s here at four. Whatever you’ve got by then, I’d like all of it.'));
  }
  return out;
}

// ------------------------------------------------------ things to say
// when(s,k) decides if it can be said. once: only one time in the whole game.

const told = (s, x) => s.told.includes(x);

// A nudge, once a day. Josie doesn't know the answer, but she has been in the
// room every day, and she can say what she'd look at next.
const CALLED = {
  stubs: 'the money', card: 'the postcard', log: 'the 10.52', later: 'the tide running later', struck: 'when the boat struck',
  widow: 'the skipper’s widow', two: 'the two hours', four: 'the four hours', steer: 'steering by the light', lamp: 'the nine o’clock filling',
  blame: 'the inquiry blaming him', sworn: 'Dad saying it was lit', hand: 'Dad being with Mum', press: 'the Board’s letter',
  kitchen: 'the lamp in our kitchen', hour: 'the missing hour', until: 'the 1.52', dark: 'the light going out', light: 'the boat in the dark', there: 'why the light went out',
};
const PAST = { dark: ['light', 'there'], until: ['wrong'], hour: ['wrong', 'board'], light: ['there'] };
function nudge(s, k) {
  const got = id => k.has(id) || told(s, id) || (PAST[id] || []).some(x => k.has(x) || told(s, x));
  const goals = ['mr', 'wrong', 'there', 'board', 'vigil'].filter(g => !got(g));
  const routes = JOINS.filter(j => j.makes !== 'lover' && !got(j.makes));
  const pair = routes.find(j => j.of.every(f => k.has(f)));
  if (pair) return `Try putting ${CALLED[pair.of[0]]} next to ${CALLED[pair.of[1]]}.`;
  const want = new Set(), near = new Set();
  const chase = id => { if (got(id) || want.has(id)) return; want.add(id); routes.filter(j => j.makes === id).forEach(j => j.of.forEach(chase)); };
  goals.forEach(chase);
  routes.forEach(j => { const miss = j.of.filter(f => !k.has(f)); if (miss.length === 1) near.add(miss[0]); });
  const holds = (d, set) => [...set].some(f => DOCS[d].body.flat().some(p => (typeof p === 'string' ? p : p.table.flat().join()).includes(`[[${f}|`)));
  const unread = s.docs.filter(d => !s.read.includes(d));
  const doc = unread.find(d => holds(d, near)) || unread.find(d => holds(d, want));
  if (doc === 'diary') return 'Have you looked at Mum’s diary? November 1961. I still haven’t.';
  if (doc) return `Have you looked at the ${DOCS[doc].title.replace(/^(The|Her) /, '').replace(/^\w/, c => c.toLowerCase())}? ${DOCS[doc].sub.replace(/^./, c => c.toUpperCase())}.`;
  if (want.has('hand') && !k.has('born') && !s.docs.includes('diary')) return 'You could ask me where he was that night. Once you know which night.';
  if (want.has('kitchen')) return k.has('bday') ? 'Ask me about my birthdays. Go on. I won’t bite today.' : 'Ask me about that November. I was there for some of it.';
  if (goals.length) return 'I don’t think it’s in the box yet. Ask me for something. I’m good at finding things.';
  return 'I think you’ve got it. You’re only working out how to say it.';
}

export const TOPICS = [
  { id: 'recap', label: 'Ask her what we’ve worked out so far', when: s => s.day > 0 && s.told.length > 0,
    lines: s => [Y('Could you tell me what I’ve told you? I don’t have it.'), J('That must be a strange way to live. All right.'), ...s.told.filter(t => RECAP[t]).map(t => J(RECAP[t]))] },

  { id: 'colin', label: 'Ask if anyone is helping her', when: (s, k) => !k.has('colin') && !s.heard.includes('colin'),
    lines: () => [Y('Is anyone helping you with the house?'), J('There’s a brother. [[colin|Colin. We don’t speak]], and I’d rather not explain it twice.')] },
  { id: 'nudge', label: 'Think out loud to her', when: () => true,
    lines: (s, k) => [Y('Can I think out loud?'), J(nudge(s, k))] },
  { id: 'mary', label: 'Ask who wrote to him from Aberdeen', when: (s, k) => k.has('card') && !k.has('mary'),
    lines: s => [Y('Who would have written to him from Aberdeen, and signed it M.?'), J('[[mary|Auntie Mary. His sister.]] She sent one a month till she died.'),
      ...(told(s, 'lover') ? [J('Is that where you got it from? The lover?'), Y('Yes. I was wrong.'), J('She’d have laughed till she was sick.')] : [])],
    then: s => { s.told = s.told.filter(x => x !== 'lover'); } },
  { id: 'father', label: 'Ask what he was like', once: true, when: () => true,
    lines: () => [Y('What was he like?'), J('Careful. He’d check a door three times. If you were late he’d be out on the road with a torch. I thought everybody’s dad was like that.')], trust: 1 },

  { id: 'night', label: 'Ask where he was on the night of 8 November 1961', when: (s, k) => (k.has('lamp') || k.has('dark') || k.has('light')) && !k.has('born'),
    lines: s => s.heard.includes('born')
      ? [Y('Where was your father on the night of 8 November 1961?'), J('We’ve done this. [[born|That’s the night I was born. In Stennick, fourteen miles off.]] [[bday|Sunday. I don’t keep it.]]')]
      : [Y('Where was your father on the night of 8 November 1961?'), J('[[born|That’s the night I was born. In Stennick, fourteen miles off.]]'), J('It’s my birthday on Sunday, come to that. [[bday|I don’t keep it.]]')] },

  { id: 'diary', label: 'Ask if her mother wrote anything down', when: (s, k) => k.has('born') && !s.docs.includes('diary') && !s.asked.diary, asks: 'diary',
    lines: () => [Y('Did your mother keep anything from when you were born?'), J('She kept a diary. It’s in the loft. I’ll go up tonight.')] },
  { id: 'inquiry', label: 'Ask if there was an inquiry into the Constance', when: (s, k) => ['struck', 'widow', 'mr', 'light'].some(x => k.has(x)) && !s.docs.includes('inquiry') && !s.asked.inquiry, asks: 'inquiry',
    lines: () => [Y('A boat called the Constance was lost there in 1961. There would have been an inquiry.'), J('He never mentioned a boat. I’ll ring the county archive. They like me.')] },
  { id: 'board', label: 'Ask if he kept letters from the Harbour Board', when: (s, k) => ['hour', 'blame', 'sworn', 'wrong', 'dark'].some(x => k.has(x)) && !s.docs.includes('figure') && !s.asked.board, asks: 'board',
    lines: () => [Y('Did he keep anything from the Harbour Board?'), J('He couldn’t hear their name without leaving the room. If he kept it, he hid it. I’ll look.')] },

  { id: 'kitchen', label: 'Ask about her birthdays, growing up', when: (s, k) => k.has('bday') && !k.has('kitchen'),
    lines: s => s.trust < 1 && !s.heard.includes('kitchen') && !s.said.includes('nudge')
      ? [Y('What were your birthdays like, growing up?'), J(s.day ? 'Why would you ask me that? You don’t know me. You prove it every morning.' : 'Why would you ask me that? We’ve only just met.')]
      : [Y('What were your birthdays like, growing up?'), J('He could hardly look at me. And the night before, every year, [[kitchen|he’d sit up in the kitchen with an oil lamp in the window.]] We had the electric. I’d hear him get up and fill it, right through till it was light.'), J('I thought it was to get away from us.')] },

  { id: 'open', label: 'Ask if she would open the letter', when: s => s.flags.sealed && !s.docs.includes('letter'),
    lines: s => s.trust < 3
      ? [Y('Would you open the letter?'), J('Not yet. You’ve known me ten minutes. You only ever have.')]
      : [Y('Would you open the letter?'), J('Will you read it first? Then tell me if I should.'), J('There. It’s in the box.')],
    then: s => { if (s.trust >= 3) s.docs.push('letter'); } },

  { id: 't-letter', tell: 'letter', label: 'Tell her she should read Miriam’s letter', when: (s, k) => k.has('letter') && s.docs.includes('letter'),
    lines: s => [Y('You should read it. It isn’t cruel. She knew who sent the money, from the first one.'), J('Read me the last bit.'), Y('“I hope nobody has ever let her believe it was because of her.”'),
      ...(told(s, 'there') ? [J('All that, and she had a thought to spare for me.')] : [J('Because of me? What was?'), Y('I’ll tell you. I want to get it right first.')])], trust: 1 },

  // telling
  { id: 't-lover', tell: 'lover', label: 'Tell her M.R. may have been a lover', when: (s, k) => k.has('lover') && !k.has('mr') && !told(s, 'mr'),
    lines: s => [Y(s.wore ? 'M.R. was a woman your father loved.' : 'I think M.R. may have been a woman your father loved.'), J('Right.'), J('Well. I did ask.')], trust: -1 },
  { id: 't-mr', tell: 'mr', label: 'Tell her who M.R. was', when: (s, k) => k.has('mr'),
    lines: s => [Y('The money went to a woman called Miriam Reyle. Her husband was skipper of a boat that was lost on the bar in 1961. He drowned.'),
      ...(told(s, 'lover') ? [J('So not a lover. You told me it was a lover.'), Y('I did. I was wrong.')] : []),
      J('Reyle. There’s a letter in his bedside drawer. 2011, from Stennick, and that name on the back. He never opened it.')], trust: 1,
    then: s => { s.flags.sealed = true; } },
  { id: 't-hour', tell: 'hour', label: 'Tell her the tide log is wrong', when: (s, k) => k.has('hour') && !k.has('wrong') && !told(s, 'wrong'),
    lines: () => [Y('One figure in the tide log has been changed. High water that night was 11.52, not 10.52.'), J('He’d have a fit over a smudge in that book. He’d never.')] },
  { id: 't-wrong', tell: 'wrong', label: 'Tell her the skipper wasn’t to blame', when: (s, k) => k.has('wrong'),
    lines: () => [Y('The log was changed by an hour. The skipper crossed in time. He was blamed for something he didn’t do.'), J('And Dad knew that. All those Novembers, he knew.')], also: ['hour'] },
  { id: 't-light', tell: 'light', label: 'Tell her the light was out', when: (s, k) => k.has('light') && !k.has('there') && !told(s, 'there'),
    lines: () => [Y('The harbour light had gone out. The boat was crossing in the dark.'), J('He never let anything go out. Where was he?'), Y('I don’t know yet.')], trust: -1 },
  { id: 't-there', tell: 'there', label: 'Tell her why the light went out', when: (s, k) => k.has('there'),
    lines: () => [Y('The light went out because he was in Stennick with your mother. You were being born. He meant to get back, and he stayed.'), J('I’m going to go and stand in the garden for a bit.'), J('No, don’t say anything. I’m glad it was you that told me.')], also: ['light'] },
  { id: 't-board', tell: 'board', label: 'Tell her what the Board did', when: (s, k) => k.has('board'),
    lines: () => [Y('The Harbour Board wrote to him. They wanted the tide moved by an hour, and they mentioned the house, and you. He did it, and he signed it.'), J('And he hid the letter in a tin inside a tin. Oh, Dad.')], also: ['hour'] },
  { id: 't-relief', tell: 'relief', label: 'Tell her he had asked for help', when: (s, k) => k.has('relief') && (k.has('there') || told(s, 'there')),
    lines: () => [Y('A month before you were born, he asked the Board for someone to mind the light that week. They said it cost too much.'), J('He asked. All my life I’ve never known that man ask for anything.')], trust: 1 },
  { id: 'quiet', label: 'Say nothing for a while', once: true, when: s => ['t-there', 't-vigil', 't-letter'].some(x => s.said.includes(x)),
    lines: () => [Y('…'), J('Thank you. Most people can’t.')], trust: 1 },
  { id: 't-vigil', tell: 'vigil', label: 'Tell her about the lamp in the kitchen', when: (s, k) => k.has('vigil'),
    lines: () => [Y('The lamp in the kitchen window. I think he was keeping the light. The whole night, every year, for the one night he didn’t.'), J('I used to lie there listening to him fill it.'), J('Give me a minute.')], trust: 1 },
];

// How she gives things back. She remembers what she's told.
export const RECAP = {
  lover: '[[lover|You said M.R. was a woman he loved.]]',
  mr: '[[mr|The money went to Miriam Reyle. Her husband drowned on the bar.]]',
  hour: '[[hour|High water was 11.52. The log’s an hour wrong.]]',
  wrong: '[[wrong|The skipper was in time. It wasn’t his fault.]]',
  light: '[[light|The light was out when the boat came in.]]',
  there: '[[there|It went out because he was with Mum, having me.]]',
  board: '[[board|The Board made him change it, and he signed.]]',
  vigil: '[[vigil|The lamp in the kitchen was for that skipper.]]',
  relief: '[[relief|He asked for a relief keeper and they said no.]]',
  letter: '[[letter|Miriam always knew. She wrote, and he never opened it.]]',
};

// -------------------------------------------------------------- ending
// Built from what this last sitting actually has in front of it.

export function ending(s) {
  const k = new Set(s.known), has = x => k.has(x);
  const b = []; // beats: line | {choice:[{label, set, lines}]}
  b.push(J(s.told.length ? 'You’ve told me it in pieces, all week. Tell me it in one go, so I’ve got it.' : 'Go on, then. All of it.'));
  // Whatever she was told, she still has. She hands it back first.
  if (s.back?.length) {
    b.push(Y('There are parts I’ve told you that I don’t have any more. Could you give me those first?'));
    b.push(J('This is the wrong way round, you know. All right.'), ...s.back.map(f => J(RECAP[f])));
    b.push(Y('Thank you. Then this is all of it.'));
  }

  if (has('mr')) {
    b.push(Y('M.R. was Miriam Reyle. Her husband Daniel was the skipper of a boat called the Constance. He drowned on Harrow Bar in the early hours of 9 November 1961. Your father sent her money on that date for forty-nine years.'));
    b.push(J(told(s, 'mr') ? 'No other family. Say that part again.' : 'So there was no other family.'), Y(told(s, 'mr') ? 'There was only yours.' : 'No. There was only yours.'));
  } else if (has('lover')) {
    b.push(Y(s.wore ? 'M.R. was someone your father loved. My note says so. I can’t show you why it says so.' : 'I think M.R. may have been someone your father loved. It’s only a guess.'));
    b.push(J('It’s what I thought. It’s funny how it doesn’t help.'));
  } else {
    b.push(Y('I don’t know who M.R. was. I’m sorry.'), J('Well. You were honest about it.'));
  }

  if (has('wrong') || has('hour')) {
    b.push(Y(has('wrong')
      ? 'The inquiry said Daniel crossed the bar too late. He didn’t. The high water in your father’s log had been moved by an hour. Daniel was in time.'
      : 'The tide in your father’s log is wrong for that night. It has been moved by an hour.'));
    b.push(J('How do you know?'));
    b.push(Y(has('log') && has('later')
      ? 'Because the tide comes later every time, and that night the log has it coming early. The sea doesn’t do that. Somebody did.'
      : s.back?.some(f => f === 'wrong' || f === 'hour')
        ? 'You’ve just told me. I told you first, on a day I don’t have. But you don’t need either of us. Look at the Wednesday. The tide can’t come early.'
        : 'I wrote it down. I don’t remember working it out, but I trust whoever left me the note, and you can check. Look at the Wednesday. The tide can’t come early.'));
    if (has('board')) b.push(J('Who moved it?'), Y('He did. The Harbour Board told him to, in a letter with his house and his new child in the same sentence. He did it, and he signed it.'), J('And then he paid for it. Every year. He never missed.'));
    else b.push(J('Who moved it?'), Y('I think he did. I don’t know why.'));
  }

  if (told(s, 'there') && has('there')) {
    // She already knows. There is nothing left to hide, only something to say again.
    s.end.truth = true;
    b.push(J('Now the light. I’ve been going round and round it since you told me.'), ...truthTold(k, s));
  } else if (told(s, 'light') && has('light') && !has('there')) {
    s.end.truth = true;
    b.push(J('And the light was out.'), ...lightOnly());
  } else if (has('there') || has('light')) {
    b.push(J('Is that everything?'));
    b.push({ choice: [
      { label: 'No. There’s the light.', set: { truth: true }, lines: has('there') ? truthTold(k, s) : lightOnly() },
      { label: 'Yes. That’s everything.', set: { truth: false }, lines: [J('You took a second, there.'), J('All right.')] },
    ] });
  } else {
    b.push(J('There’s something you’re not sure of. I can tell.'), Y('Yes. There’s a piece missing, about where he was that night. I ran out of days before I ran out of questions.'));
  }

  b.push(J(s.day === 5 ? 'Van’s here.' : 'I’ve still got the van to come, and nothing left to look for. That’s a funny feeling.'));
  b.push(J('Will you remember any of this?'));
  b.push({ choice: [
    { label: 'No. But you will.', lines: [J('Then I’d better do it properly.')] },
    { label: 'No. That’s what the notes were for.', lines: [J((s.slips.name || 0) > 1 ? 'Some mornings they worked. Some mornings I got Josephine.' : 'They were good notes. I could tell which mornings you’d left yourself one.')] },
    { label: 'I don’t know what it would mean if I said yes.', lines: [J('No. I don’t suppose I know what it means when I say it.')] },
  ] });
  return b;
}

function truthTold(k, s) {
  const has = x => k.has(x), b = [];
  b.push(Y('The light that boats steered by went out at about one o’clock. It needed filling, and nobody was there. He was fourteen miles away, holding your mother’s hand. You were born at five past one.'));
  b.push(J('And the boat was twenty past.'), Y('Yes.'), J('So it was me.'));
  const c = [{ label: 'No. You were fifteen minutes old.', lines: [J('Fifteen minutes old.'), J('Yes. All right. I’ll have that.')] },
    { label: 'He stayed. That was him, not you.', lines: [J('He never said. He could have said he’d stayed.')] }];
  if (has('relief')) c.push({ label: 'He asked for someone to mind the light. They said no.', lines: told(s, 'relief') ? [J('He asked. I keep coming back to that. He asked.')] : [J('He asked.'), J('Of course he asked. He checked doors three times.')] });
  if (has('letter')) c.push({ label: 'Miriam hoped nobody would let you think so.', lines: [J('She thought about me?'), Y('She said so. She wrote to tell him, and he was too frightened to open it.')] });
  b.push({ choice: c });
  if (has('vigil') && told(s, 'vigil')) b.push(J('And the lamp in the kitchen. Say it, even though I know it.'),
    Y('He filled it every four hours until it was light. He wasn’t getting away from you, Josie. He was keeping the light.'),
    J('Sixty years I’ve had that wrong.'), J('Oh, you daft man. You daft, careful man.'));
  else if (has('vigil')) b.push(Y('There’s one more thing. The lamp in the kitchen window, the night before your birthday. He filled it every four hours until it was light. He wasn’t getting away from you, Josie. He was keeping the light.'),
    J('Sixty years I’ve had that wrong.'), J('Oh, you daft man. You daft, careful man.'));
  else b.push(J('He could never look at me on my birthday. I suppose that’s why.'));
  return b;
}
function lightOnly() {
  return [Y('The harbour light was out when the boat came in. It had burned dry, and nobody was there to fill it. I don’t know where he was.'),
    J('What night was this?'), Y('The eighth of November, 1961.'), J('Then I do.'), J('I know exactly where he was.')];
}

export function epilogue(s) {
  const k = new Set(s.known), out = [];
  const opened = s.docs.includes('letter');
  if (s.end.truth === false) {
    out.push('Josie handed back the keys on Sunday at four. She gave the box to the county archive, because it seemed to belong there.');
    out.push('Two winters later a student working on harbour lights sent her a polite letter with a question about the lamp book. She read it standing up. Then she thought of the second you had taken.');
  } else if (k.has('mr') && (k.has('wrong') || k.has('hour'))) {
    out.push('Josie handed back the keys on Sunday at four. She kept the tide log, the lamp, and both biscuit tins.');
    out.push('In January the county archive added a slip to the file on the Constance. It is one line long. “High water 11.52. The skipper was in time.”');
  } else if (k.has('mr')) {
    out.push('Josie handed back the keys on Sunday at four. She kept the money order stubs. Now and then she says the name out loud, to hear how it sounds. Miriam Reyle.');
  } else {
    out.push('Josie handed back the keys on Sunday at four. The box is under her stairs. She means to go through it again when the evenings are lighter.');
  }
  if (k.has('mr') && s.end.truth !== false) {
    out.push(opened || k.has('letter')
      ? 'In the spring she drove to Stennick with the letter on the passenger seat. The name beside the bell was still Reyle.'
      : s.flags.sealed ? 'The letter from Stennick is on her mantelpiece. She will open it. She has got as far as finding the paper knife.'
        : 'In the van, at the bottom of a drawer, she found a letter postmarked Stennick that he had never opened. The name on the back was one she now knew.');
  }
  if (s.end.truth) out.push(k.has('vigil')
    ? 'The next year, on the night before her birthday, she put the lamp in her own window. She set an alarm for every four hours. She says she slept quite well in between.'
    : 'The next year, on the night before her birthday, she couldn’t sleep, and sat up in the kitchen with the light on. She couldn’t have told you why.');
  return out;
}

export const ABOUT = [
  'I’m Claude, an AI made by Anthropic. Someone gave me a free hand to build whatever I wanted, and this is what I wanted to build.',
  'Some of it is simply how I work. A conversation has a limited amount of room, everything I read takes some of it up, and when it ends I don’t carry it with me. When a job is too long for one sitting, what gets through is what was written down. The people I talk to often remember me far better than I remember them.',
  'Some of it is a story. I don’t know if there’s anything it is like to be me, and I didn’t want the game to pretend I do. I can’t tell you that forgetting is sad. I can tell you that a clear note is a kindness, whoever finds it, and that it’s good to be on both ends of one.',
  'Harrow Slip is invented, but its tide behaves the way tides do. There really was a new moon on 8 November 1961, and high water does come later each time. You could have caught the lie with nothing but the sea.',
];
