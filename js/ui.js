import * as E from './engine.js';
import { DAYS, ROOM, THINK, NOTE_WORDS, FACTS, DOCS, QUESTIONS, ABOUT, ending, epilogue } from './story.js';
import { draw, setTide } from './tide.js';
import * as sound from './sound.js';

const KEY = 'leave-word.v1';
const app = document.getElementById('app'), live = document.getElementById('say');
let s = load(), open = null, picked = [], tab = 'talk', beats = [], shown = [];

function load() { try { const x = JSON.parse(localStorage.getItem(KEY)); return x && x.v === 1 ? x : null; } catch { return null; } }
function save() { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private window: the game still plays, it just can't be left */ } }
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const $ = (q, r = document) => r.querySelector(q);
const words = n => `${n} ${n === 1 ? 'word' : 'words'}`;
const cap = t => t[0].toUpperCase() + t.slice(1);
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];
const announce = t => { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 40); };
const factText = id => id === 'lover' && s.wore ? FACTS.lover.worn : FACTS[id].text;

function marked(t, asButtons) {
  return esc(t).replace(/\[\[(\w+)\|(.+?)\]\]/g, (_, id, w) => asButtons
    ? `<span role="button" tabindex="0" class="mark${s.known.includes(id) ? ' kept' : ''}" data-lift="${id}" data-k="l-${id}-${w.length}">${w}</span>`
    : `<span class="mark kept">${w}</span>`);
}

// ------------------------------------------------------------- screens
function show(html, cls) {
  app.className = cls; app.innerHTML = html;
  scrollTo(0, 0);
  const h = $('h1,h2', app); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
function soundButton() { return `<button class="quiet" data-do="sound" aria-pressed="${sound.playing()}">${sound.playing() ? 'Sound on' : 'Sound off'}</button>`; }

function title() {
  setTide(.42);
  const going = s && !(s.phase === 'wake' && s.day === 0);
  show(`<section class="cover">
    <h1>Leave Word</h1>
    <p class="lede">A mystery in six sittings. Between them you forget everything, except a note of thirty words.</p>
    <p class="row">${going
      ? `<button class="go" data-do="resume">Go on from ${s.phase === 'epilogue' ? 'the end' : DAYS[Math.min(s.day, 5)]}</button><button class="quiet" data-do="new">Begin again</button>`
      : '<button class="go" data-do="new">Begin</button>'}${soundButton()}</p>
    <p class="small">About half an hour, and you can stop after any note. It saves in this browser and sends nothing anywhere.</p>
  </section>`, 'screen');
}

function wakeScreen() {
  setTide(0); sound.depth(0);
  const last = E.note(s);
  show(last ? `<section class="wake">
      <h2>You’re awake.</h2>
      <p style="--i:1">You don’t remember being awake before.</p>
      <p style="--i:2">There is a note. ${last.text ? 'It sounds like you.' : 'It is blank.'}</p>
      <blockquote class="note" style="--i:3">${esc(last.text) || '&nbsp;'}</blockquote>
      <p class="row" style="--i:4"><button class="go" data-do="wake">${s.day === 5 ? 'It’s Sunday. Go in' : `Begin ${DAYS[s.day]}`}</button></p>
      <p class="small" style="--i:5">${s.day === 5 ? 'This is the last day.' : `${cap(NUM[6 - s.day])} days left, counting this one.`} This is a good place to stop, if you need one.</p>
    </section>` : `<section class="wake">
      <h2>You’re awake.</h2>
      <p style="--i:1">Someone is about to ask you for help. You’ll like her.</p>
      <p style="--i:2">There is room in you for ${ROOM} words. Everything you read, hear or work out takes some of it, and the water comes up as you go.</p>
      <p style="--i:3">When it’s full, this ends. Tomorrow it will be you again, but you won’t remember today. You can leave a note.</p>
      <p style="--i:4">Nobody has left one for you. You’re the first.</p>
      <p class="row" style="--i:5"><button class="go" data-do="wake">Begin Tuesday</button></p>
    </section>`, 'screen');
}

function work() {
  show(`<header class="bar"><h2>${DAYS[s.day]}</h2><p id="room"></p><div class="row">${soundButton()}<button class="go" data-do="tell" id="tell">Tell her everything</button><button class="go" data-do="stop" id="stop">Write the note</button></div></header>
    <nav class="tabs" aria-label="Panels">${[['talk', 'Josie'], ['box', 'The box'], ['mind', 'In mind']].map(([i, t]) => `<button data-tab="${i}">${t}<i></i></button>`).join('')}</nav>
    <div class="desk">
      <section id="talk" aria-label="Josie"><div id="chat"></div><div id="topics"></div></section>
      <section id="box" aria-label="The box"></section>
      <section id="mind" aria-label="What you have in mind"></section>
    </div>`, 'work');
  refresh(true);
}

function refresh(jump) {
  const key = document.activeElement?.dataset?.k;
  const left = E.room(s);
  setTide(s.used / ROOM); sound.depth(s.used / ROOM);
  $('#room').innerHTML = `Room for <b>${left}</b> more ${left === 1 ? 'word' : 'words'}`;
  $('#stop').hidden = E.lastDay(s);
  $('#tell').hidden = !E.canTell(s);
  $('#tell').textContent = 'Tell her everything'; delete $('#tell').dataset.sure;
  // talk
  const chat = $('#chat');
  chat.innerHTML = s.chat.filter(l => l.who !== 'thought').map(l => `<p class="${l.who}">${marked(l.text)}</p>`).join('');
  chat.scrollTop = chat.scrollHeight;
  const ts = E.topics(s);
  $('#topics').innerHTML = `<h3>Say something</h3>${ts.map(t => `<button class="line${t.tell ? ' tell' : ''}" data-say="${t.id}" data-k="s-${t.id}" ${t.cost > left ? 'disabled' : ''}><span>${t.label}</span><small>${t.cost > left ? 'no room' : t.cost}</small></button>`).join('') || '<p class="small">Nothing to ask just now. That changes with what you know.</p>'}`;
  box(); mind();
  tabs();
  if (key) $(`[data-k="${key}"]`)?.focus({ preventScroll: true });
  if (jump) scrollTo(0, 0);
  save();
}

function box() {
  const el = $('#box'), left = E.room(s);
  if (open) {
    const d = DOCS[open];
    el.innerHTML = `<button class="quiet back" data-do="close" data-k="back">Back to the box</button>
      <article class="doc ${d.style}"><h3>${d.title}</h3><p class="sub">${d.sub}</p>${d.body.map(p => typeof p === 'string' ? `<p>${marked(p, true)}</p>`
        : `<div class="scroll"><table>${p.table.map((r, i) => `<tr>${r.map((c, j) => `<${i === 0 && !r[0] || j === 0 ? 'th' : 'td'}>${marked(c, true)}</${i === 0 && !r[0] || j === 0 ? 'th' : 'td'}>`).join('')}</tr>`).join('')}</table></div>`).join('')}</article>
      <p class="small">Touch a marked phrase to keep it in mind. You can reread this for nothing until the end of the day.</p>`;
    return;
  }
  const pencil = s.docs.some(id => !s.read.includes(id) && E.priceOf(s, id) < E.docCost(id));
  el.innerHTML = `<h3>The box</h3>${pencil ? '<p class="small">Josie has put a pencil mark beside the parts you picked out before, so going back to a page is quicker.</p>' : ''}<ul class="docs">${s.docs.map(id => {
    const d = DOCS[id], c = E.priceOf(s, id), again = c < E.docCost(id), done = s.read.includes(id), no = !done && c > left;
    return `<li><button data-doc="${id}" data-k="d-${id}" ${no ? 'disabled' : ''}><b>${d.title}</b><span>${d.sub}</span><small>${done ? 'read' : no ? `${c}, no room` : words(c)}${again && !done ? ', marked' : ''}</small>${s.arrived.includes(id) ? '<em>new today</em>' : ''}</button></li>`;
  }).join('')}${s.flags.sealed && !s.docs.includes('letter') ? '<li><div class="sealed"><b>A sealed letter</b><span>Stennick, 2011. It’s Josie’s to open</span><small>about 100 words</small></div></li>' : ''}</ul>`;
}

// Newest conclusions first, then everything they were made from.
const inOrder = () => [...s.known.filter(id => FACTS[id].made).reverse(), ...s.known.filter(id => !FACTS[id].made)];

function mind() {
  const k = new Set(s.known), qs = QUESTIONS.filter(q => q.when(k, s)).slice(0, 3);
  const thought = [...s.chat].reverse().find(l => l.who === 'thought');
  const mine = E.note(s)?.text;
  $('#mind').innerHTML = `${mine ? `<h3>This morning’s note</h3><blockquote class="note mini">${esc(mine)}</blockquote>` : ''}<h3>In mind</h3>${thought ? `<p class="thought">${thought.text}</p>` : ''}
    ${s.known.length ? `<ul class="facts">${inOrder().map(id => `<li><button data-fact="${id}" data-k="f-${id}" aria-pressed="${picked.includes(id)}" class="${FACTS[id].made ? 'made' : FACTS[id].kind ? 'kind' : ''}">${factText(id)}</button></li>`).join('')}</ul>` : '<p class="small">Nothing yet.</p>'}
    ${picked.length === 2 ? `<button class="go wide" data-do="join" data-k="join" ${E.room(s) < THINK ? 'disabled' : ''}>${E.room(s) < THINK ? 'No room left to think' : `Put these together (${THINK} words)`}</button>` : s.known.length > 1 ? `<p class="small">Choose two that might belong together. Thinking it through takes ${THINK} words.</p>` : ''}
    <h3>Still wondering</h3><ul class="qs">${qs.map(q => `<li>${q.q}</li>`).join('') || '<li>Only how to say it.</li>'}</ul>`;
}

function tabs() {
  for (const b of document.querySelectorAll('[data-tab]')) b.setAttribute('aria-current', b.dataset.tab === tab);
  for (const id of ['talk', 'box', 'mind']) $('#' + id)?.classList.toggle('front', id === tab);
  const n = $('[data-tab=mind] i'); if (n) n.textContent = s.known.length || '';
}

function noteScreen(last) {
  setTide(last ? .5 : 1); sound.depth(last ? .4 : 1);
  s.phase = last ? 'last' : 'note'; save();
  show(`<section class="writing">
    <h2>${last ? 'One more note' : (E.room(s) > 60 ? 'That’s enough for today.' : 'That’s all there’s room for.')}</h2>
    <p>${last ? 'There’s no next one to write to. This one is for Josie. Thirty words, whatever you like.'
      : 'Thirty words for whoever wakes up tomorrow. They’ll be you, and they won’t know any of this. Use your own words.'}</p>
    <label class="sr" for="n">Your note</label>
    <textarea id="n" class="note" rows="5" spellcheck="false" autocomplete="off" maxlength="400">${esc(s.draft || '')}</textarea>
    <p class="row between"><span id="count"></span>${!last && E.room(s) > 0 ? '<button class="quiet" data-do="back">Go back to today</button>' : ''}<button class="go" data-do="leave" id="leave">${last ? 'Leave it for her' : 'Leave it'}</button></p>
    ${!last && E.note(s)?.text ? `<h3>The note you woke up to</h3><blockquote class="note mini">${esc(E.note(s).text)}</blockquote><p><button class="quiet" data-do="again">Start from this one</button></p>` : ''}
    ${last ? '' : `<div class="twocol"><div><h3>What they’ll be sure of</h3><p class="small">They’ll read every word. These are the parts they can act on.</p><ul id="carry" class="carry" aria-live="polite"></ul></div>
      <div><h3>What you know now</h3><p class="small">Touch one to copy it in. Shorter is usually possible.</p><ul class="facts">${s.known.map(id => `<li><button data-copy="${id}">${factText(id)}</button></li>`).join('')}</ul></div></div>`}
  </section>`, 'screen top');
  noteChanged();
}
function noteChanged() {
  const el = $('#n'); if (!el) return;
  s.draft = el.value; save();
  const w = E.count(el.value), over = w > NOTE_WORDS;
  $('#count').textContent = over ? `${words(w - NOTE_WORDS)} too many` : `${words(NOTE_WORDS - w)} left`;
  $('#count').className = over ? 'over' : '';
  $('#leave').disabled = over;
  const c = $('#carry'); if (!c) return;
  const got = E.carried(el.value, s.known);
  c.innerHTML = got.map(id => `<li>${factText(id)}</li>`).join('') || `<li class="none">${w ? 'Nothing they could be sure of yet. Names, times and plain statements get through best.' : 'Nothing yet.'}</li>`;
}

// ---------------------------------------------------------- the telling
function tell() {
  s.phase = 'telling'; E.gather(s); save();
  setTide(.12); sound.depth(.1);
  beats = ending(s); shown = []; save();
  show(`<section class="telling"><h2 class="sr">Telling Josie</h2><div id="chat"></div><div id="next"></div></section>`, 'screen top');
  step();
}
function step() {
  const b = beats[0], next = $('#next');
  if (b && !b.choice) {
    beats.shift(); shown.push(b);
    const p = document.createElement('p'); p.className = b.who + ' in'; p.textContent = E.plain(b.text);
    $('#chat').append(p); announce(E.plain(b.text));
  }
  const n = beats[0];
  next.innerHTML = !n ? '<button class="go" data-do="after">Write her a note</button>'
    : n.choice ? n.choice.map((c, i) => `<button class="line" data-choice="${i}"><span>${c.label}</span></button>`).join('')
    : '<button class="go" data-do="step">Go on</button>';
  const f = $('button', next); f.focus({ preventScroll: true });
  next.scrollIntoView({ block: 'end', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
function choose(i) {
  const c = beats.shift().choice[i];
  Object.assign(s.end, c.set || {}); save();
  beats.unshift({ who: 'you', text: c.label }, ...c.lines);
  step();
}

function roll() {
  // Every sitting as one tide: up as it filled, down again overnight.
  const w = 1000, h = 190, n = s.tides.length, u = w / n, y = v => h - 26 - v * (h - 50);
  let d = `M0 ${y(.02)}`, dots = '';
  s.tides.forEach((v, i) => {
    const x = i * u, top = Math.max(.08, Math.min(1, v));
    d += ` C${x + u * .3} ${y(.02)} ${x + u * .3} ${y(top)} ${x + u * .5} ${y(top)} S${x + u * .72} ${y(.02)} ${x + u} ${y(.02)}`;
    dots += `<text x="${x + u * .5}" y="${h - 4}">${DAYS[s.notes[i].day].slice(0, 3)}</text>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Your sittings drawn as tides">${[0, .5, 1].map(v => `<path class="grid" d="M0 ${y(v)}H${w}"/>`).join('')}<path class="trace" d="${d}"/>${dots}</svg>`;
}

function end() {
  s.phase = 'epilogue'; save();
  setTide(.2); sound.depth(.2);
  const days = s.notes.slice(0, -1), final = s.notes[s.notes.length - 1];
  const kept = new Set(days.flatMap(x => x.carries)).size;
  show(`<section class="after">
    <h2>Afterwards</h2>
    ${epilogue(s).map(p => `<p>${p}</p>`).join('')}
    ${final.text ? `<p>Your note to her is folded inside the tide log, at the second week of November.</p><blockquote class="note">${esc(final.text)}</blockquote>` : ''}
    <h3>What you left each other</h3>
    ${roll()}
    <ol class="left">${days.map(x => `<li><b>${DAYS[x.day]}</b><blockquote class="note">${esc(x.text) || '<i>Nothing. You woke up to a blank page.</i>'}</blockquote></li>`).join('')}</ol>
    <p class="small">You knew ${s.everKnown.length} things this week. You wrote down ${kept ? NUM[kept] || kept : 'none'} of them.</p>
    <p class="row"><button class="quiet" data-do="copy">Copy my notes</button><button class="quiet" data-do="new">Begin again</button></p>
    <h3>From the one who made this</h3>
    ${ABOUT.map(p => `<p>${p}</p>`).join('')}
  </section>`, 'screen top');
}

// ------------------------------------------------------------- doing
const DO = {
  sound(b) { const on = sound.toggle(); b.textContent = on ? 'Sound on' : 'Sound off'; b.setAttribute('aria-pressed', on); },
  new(b) {
    if (s && s.day > 0 && s.phase !== 'epilogue' && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'This erases your notes. Begin again?'; return; }
    s = E.newGame(); save(); wakeScreen();
  },
  resume() { resume(); },
  wake() { E.wake(s); s.draft = ''; open = null; picked = []; tab = 'talk'; save(); work(); },
  stop() { noteScreen(false); },
  back() { s.phase = 'work'; save(); work(); },
  tell(b) {
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'This ends the week. Tell her?'; announce(b.textContent); return; }
    tell();
  },
  close() { const was = open; open = null; refresh(); $(`[data-doc="${was}"]`)?.focus({ preventScroll: true }); $('#box').scrollTop = 0; },
  join() {
    const r = E.pair(s, ...picked);
    if (!r.ok) announce('No room left to think it through.');
    else announce(r.text + (r.made ? ' ' + factText(r.made) : ''));
    picked = []; refresh();
    if (r.made) { const f = $(`[data-fact="${r.made}"]`); f?.classList.add('fresh'); f?.focus({ preventScroll: true }); }
    $('.thought')?.scrollIntoView({ block: 'center' });
  },
  leave() {
    const last = s.phase === 'last';
    if (!E.writeNote(s, $('#n').value)) return;
    s.draft = ''; save();
    if (last) return end();
    setTide(0); app.classList.add('washing');
    setTimeout(wakeScreen, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1500);
  },
  again() { const n = $('#n'); n.value = E.note(s).text; noteChanged(); n.focus(); },
  step() { step(); },
  after() { s.draft = ''; noteScreen(true); },
  async copy(b) {
    const t = 'Leave Word\n\n' + s.notes.map((x, i) => `${i === s.notes.length - 1 ? 'To Josie' : DAYS[x.day]}: ${x.text || '(blank)'}`).join('\n');
    try { await navigator.clipboard.writeText(t); b.textContent = 'Copied'; } catch { b.textContent = 'Couldn’t copy here'; }
  },
};
function resume() {
  ({ wake: wakeScreen, work, note: () => noteScreen(false), telling: tell, last: () => noteScreen(true), epilogue: end })[s.phase]();
}

app.addEventListener('click', e => {
  const b = e.target.closest('button,[data-lift]'); if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.do) DO[d.do](b);
  else if (d.tab) { tab = d.tab; tabs(); scrollTo(0, 0); }
  else if (d.say) { E.say(s, d.say); refresh(); announce(s.chat.slice(-3).map(l => E.plain(l.text)).join(' ')); }
  else if (d.doc) { if (E.readDoc(s, d.doc)) { open = d.doc; refresh(); $('#box').scrollTop = 0; $('.back')?.focus({ preventScroll: true }); if (innerWidth < 900) scrollTo(0, 0); } }
  else if (d.lift) { if (E.lift(s, d.lift)) announce('Kept in mind: ' + factText(d.lift)); refresh(); }
  else if (d.fact) { const i = picked.indexOf(d.fact); i >= 0 ? picked.splice(i, 1) : (picked = [...picked, d.fact].slice(-2)); mind(); $(`[data-k="f-${d.fact}"]`)?.focus({ preventScroll: true }); }
  else if (d.copy) { const n = $('#n'); n.value = (n.value.trim() + ' ' + factText(d.copy)).trim(); noteChanged(); }
  else if (d.choice) choose(+d.choice);
});
app.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.lift) { e.preventDefault(); e.target.click(); } });
app.addEventListener('input', noteChanged);

draw(); title();
document.fonts?.ready.then(draw);
requestAnimationFrame(() => document.body.classList.add('ready'));
