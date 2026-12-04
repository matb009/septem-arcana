'use strict';
/* Septem Arcana — lógica del portal. Los textos están en missions.js. */
const KEY = 'septem-arcana:v1', PIN = String(ORGANIZER_PIN);
const NAMES = ['La sensibilidad','La percepción','La curiosidad','La sabiduría','El ingenio','La fe','La familia'];
const ROMANS = ['I','II','III','IV','V','VI','VII'];
const GENERIC_WRONG = 'El Consejo aún no puede aceptar su respuesta. Revise sus deducciones.';
const PLACEHOLDERS = { 'IV.3': 'Nombre del culpable' };

/* ---------- emblem rays ---------- */
(function(){
  const g = document.getElementById('rays');
  for (let i = 0; i < 7; i++) {
    const p = document.createElementNS('http://www.w3.org/2000/svg','path');
    p.setAttribute('d','M60 9 L55.5 30 L64.5 30Z');
    p.setAttribute('transform','rotate(' + (i * 360 / 7) + ' 60 60)');
    p.style.animationDelay = (0.55 + i * 0.09) + 's';
    g.appendChild(p);
  }
})();

/* ---------- state ----------
   Saved in localStorage as {version, screen, seals, hints, drafts, sound, completed}.
   "screen" is the screen id (not a position), so adding a screen in missions.js
   does not shift a saved game. In memory we also keep state.index. */
const BY_ID = new Map(SCREENS.map((s,i) => [s.id, i]));
const fresh = () => ({version:1,index:0,seals:[],hints:{},drafts:{},sound:false,completed:false});
const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
const FIELDS = ['version','screen','seals','hints','drafts','sound','completed'];
function sealsBefore(index){ return SCREENS.slice(0, index).filter(s => s.seal).map(s => s.seal); }
function fieldCount(s){ return s.kind === 'text' ? 1 : (s.length || 0); }
function fieldMax(s){ return s.kind === 'text' ? 60 : (s.kind === 'numbers' ? 2 : 1); }
/* Returns a Spanish reason when the backup is not acceptable, or '' when it is. */
function problem(s){
  if (!isObj(s)) return 'no es un objeto de progreso.';
  const extra = Object.keys(s).filter(k => !FIELDS.includes(k));
  if (extra.length) return 'campos desconocidos: ' + extra.join(', ') + '.';
  if (s.version !== 1) return 'versión desconocida.';
  if (typeof s.screen !== 'string' || !BY_ID.has(s.screen)) return 'la pantalla guardada no existe.';
  if (!Array.isArray(s.seals) || !s.seals.every(n => Number.isInteger(n) && n >= 1 && n <= 7)) return 'lista de sellos incorrecta.';
  if (new Set(s.seals).size !== s.seals.length) return 'hay sellos repetidos.';
  if (!isObj(s.hints)) return 'pistas incorrectas.';
  for (const [id, n] of Object.entries(s.hints)) {
    const sc = SCREENS[BY_ID.get(id)];
    if (!sc || !Number.isInteger(n) || n < 0 || n > ((sc.hints || []).length)) return 'pistas incorrectas en ' + id + '.';
  }
  if (!isObj(s.drafts)) return 'borradores incorrectos.';
  for (const [id, a] of Object.entries(s.drafts)) {
    const sc = SCREENS[BY_ID.get(id)];
    if (!sc || !sc.kind || !Array.isArray(a) || a.length > fieldCount(sc) ||
        !a.every(v => typeof v === 'string' && v.length <= fieldMax(sc))) return 'borradores incorrectos en ' + id + '.';
  }
  if (typeof s.sound !== 'boolean' || typeof s.completed !== 'boolean') return 'opciones incorrectas.';
  return '';
}
function fromSaved(s){
  return {version:1,index:BY_ID.get(s.screen),seals:[...s.seals].sort((a,z) => a - z),hints:s.hints,drafts:s.drafts,
          sound:s.sound,completed:!!SCREENS[BY_ID.get(s.screen)].end};
}
function toSaved(){
  return {version:1,screen:SCREENS[state.index].id,seals:state.seals,hints:state.hints,drafts:state.drafts,sound:state.sound,completed:state.completed};
}
let state = fresh(), hadSave = false, saveFailed = false;
try {
  const raw = localStorage.getItem(KEY);
  if (raw) { const s = JSON.parse(raw); if (!problem(s)) { state = fromSaved(s); hadSave = true; } }
} catch (e) {}
let justEarned = 0, unrollKey = '', busy = false;
const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const wait = ms => new Promise(r => setTimeout(r, ms));
function replay(node, cls){ node.classList.remove(cls); void node.getBoundingClientRect(); node.classList.add(cls); }

const $ = id => document.getElementById(id);
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
function save(){
  try { localStorage.setItem(KEY, JSON.stringify(toSaved())); saveFailed = false; }
  catch (e) { saveFailed = true; $('status').textContent = 'No se pudo guardar. Avise al Consejo.'; }
}
function button(text, fn, cls){ const b = el('button', text, cls); b.type = 'button'; b.onclick = fn; return b; }

/* answers: ignore case, accents, punctuation and spaces */
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
function correct(s, values){
  if (s.kind === 'numbers') return values.length === 7 && values.every((v,i) => /^\d{1,2}$/.test(v) && Number(v) === s.answers[i]);
  const given = norm(values.join(''));
  return given !== '' && s.answers.some(a => norm(a) === given);
}

/* ---------- sound ---------- */
function tone(){
  if (!state.sound || SCREENS[state.index].id.startsWith('V.')) return;
  try {
    const c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.value = 523.25;
    g.gain.setValueAtTime(.055, c.currentTime); g.gain.exponentialRampToValueAtTime(.001, c.currentTime + .35);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + .36); o.onended = () => c.close();
  } catch (e) {}
}

/* which entrance a screen gets, based on where the player comes from */
const MISSION_STARTS = ['I.1','II.1','III.1','IV.1','V.1','VI.1'];
const DESTINATIONS = ['I.2','II.2','III.2'];
const PAUSES = ['II.8','V.5'];
function enterMode(prev, next){
  if (next.end) return 'final';
  if (next.seal) return 'note';
  if (next.id === 'III.10') return 'sealed';
  if (MISSION_STARTS.includes(next.id)) return 'mission';
  if (DESTINATIONS.includes(next.id)) return 'destination';
  if (next.id.startsWith('V.') || PAUSES.includes(next.id) || PAUSES.includes(prev.id)) return 'slow';
  return 'default';
}
function advance(){
  const s = SCREENS[state.index];
  if (s.seal && !state.seals.includes(s.seal)) { state.seals.push(s.seal); justEarned = s.seal; }
  if (state.index < SCREENS.length - 1) state.index++;
  state.completed = !!SCREENS[state.index].end;
  save(); tone(); window.scrollTo(0,0); render(enterMode(s, SCREENS[state.index]));
}

/* folded letter closed with red wax, used for the surprise before seal IV */
function letterEl(root){
  const stage = el('div','','letter-stage'), rays = el('span','','rays'), l = el('div','','letter paper');
  rays.setAttribute('aria-hidden','true');
  l.setAttribute('role','button'); l.tabIndex = 0; l.setAttribute('aria-label','Abrir la carta');
  l.append(el('span','','flap'));
  const wax = el('span','','wax');
  ['wax-half l','wax-half r'].forEach(c => { const h = el('span','',c); h.append(el('span','','wax-ring')); wax.append(h); });
  wax.append(el('span','','crack'));
  l.append(wax); stage.append(rays, l);
  $('dim').classList.add('soft');
  let opened = false;
  const open = () => {
    if (opened) return; opened = true; tone();
    root.classList.add('opening');
    setTimeout(() => $('dim').classList.remove('soft'), 1400);
    setTimeout(() => stage.remove(), 2500);
  };
  l.addEventListener('click', open);
  l.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  return stage;
}

/* ragged edge for old paper */
function deckle(n){
  const r = () => (Math.random() * 3.2).toFixed(1), pc = i => (i / n * 100).toFixed(1) + '%', pts = [];
  for (let i = 0; i <= n; i++) pts.push(pc(i) + ' ' + r() + 'px');
  for (let i = 1; i < n; i++) pts.push('calc(100% - ' + r() + 'px) ' + pc(i));
  for (let i = n; i >= 0; i--) pts.push(pc(i) + ' calc(100% - ' + r() + 'px)');
  for (let i = n - 1; i > 0; i--) pts.push(r() + 'px ' + pc(i));
  return 'polygon(' + pts.join(',') + ')';
}

/* Recibir el sello: the note burns from the edges inward (ash in Mission V), then the seal flies to its slot */
async function receiveSeal(s, btn){
  if (busy) return;
  const note = document.querySelector('#screen .note'), medal = note && note.querySelector('.medal');
  if (reduced() || !note || !medal) { advance(); return; }
  busy = true; btn.disabled = true;
  const quick = s.id === 'III.9', gentle = s.id.startsWith('V.');
  let skipped = false; const anims = [];
  const onSkip = () => { skipped = true; anims.forEach(a => { try { a.finish(); } catch (e) {} }); };
  setTimeout(() => document.addEventListener('pointerdown', onSkip, true), 0);

  const r = medal.getBoundingClientRect(), size = r.width;
  const fly = medal.cloneNode(true);
  fly.removeAttribute('role'); fly.setAttribute('aria-hidden','true');
  fly.classList.remove('medal'); fly.classList.add('flyer');
  Object.assign(fly.style, {left: r.left + 'px', top: r.top + 'px', width: size + 'px', height: size + 'px'});
  document.body.append(fly); medal.style.visibility = 'hidden';
  const cx = innerWidth / 2 - size / 2, cy = Math.max(24, innerHeight * .36 - size / 2);
  const lift = fly.animate([{left: r.left + 'px', top: r.top + 'px'}, {left: cx + 'px', top: cy + 'px'}],
    {duration: quick ? 350 : 650, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards'});
  anims.push(lift);

  note.style.animation = 'none'; void note.offsetWidth;
  note.classList.add(gentle ? 'ashing' : 'burning');
  const dur = quick ? 850 : (gentle ? 1600 : 1500);
  await new Promise(res => {
    const t0 = performance.now(); let last = 0;
    const step = t => {
      const k = Math.min(1, (t - t0) / dur);
      if (gentle && t - last > 55 && k < .8) {
        last = t;
        const nr = note.getBoundingClientRect();
        for (let j = 0; j < 3; j++) {
          const x = nr.left + Math.random() * nr.width, y = nr.top + Math.random() * Math.min(nr.height, innerHeight - nr.top);
          if (y < 0 || y > innerHeight) continue;
          const a = el('span','','ash'); a.style.left = x + 'px'; a.style.top = y + 'px';
          a.style.setProperty('--dx', ((Math.random() - .5) * 40).toFixed(0) + 'px');
          a.addEventListener('animationend', () => a.remove()); document.body.append(a);
        }
      }
      if (!gentle) {
        const pct = 104 - 110 * k;
        note.style.setProperty('--r', pct.toFixed(2));
        if (t - last > 40 && pct > 4) {
          last = t;
          const nr = note.getBoundingClientRect(), a = .771 * nr.width * pct / 100, b = .709 * nr.height * pct / 100;
          for (let j = 0; j < 2; j++) {
            const th = Math.random() * Math.PI * 2;
            const x = nr.left + nr.width / 2 + Math.cos(th) * a, y = nr.top + nr.height * .46 + Math.sin(th) * b;
            if (x < nr.left || x > nr.right || y < nr.top || y > nr.bottom) continue;
            const e = el('span','','ember'); e.style.left = x + 'px'; e.style.top = y + 'px';
            e.style.setProperty('--dx', ((Math.random() - .5) * 30).toFixed(0) + 'px');
            e.addEventListener('animationend', () => e.remove()); document.body.append(e);
          }
        }
      }
      if (k < 1 && !skipped) requestAnimationFrame(step); else res();
    };
    requestAnimationFrame(step);
  });
  note.style.visibility = 'hidden';
  await lift.finished.catch(() => {});

  const row = $('seals'); row.scrollIntoView({block: 'center'});
  const slot = row.children[s.seal - 1], sr = slot.getBoundingClientRect(), end = sr.width / .98;
  fly.classList.add('landing');
  const land = fly.animate([
      {left: cx + 'px', top: cy + 'px', width: size + 'px', height: size + 'px'},
      {left: (sr.left + sr.width / 2 - end / 2) + 'px', top: (sr.top + sr.height / 2 - end / 2) + 'px', width: end + 'px', height: end + 'px'}],
    {duration: quick ? 450 : (gentle ? 1000 : 750), easing: 'cubic-bezier(.5,0,.25,1)', fill: 'forwards'});
  anims.push(land); if (skipped) land.finish();
  await land.finished.catch(() => {});
  fly.remove();
  if (!state.seals.includes(s.seal)) { state.seals.push(s.seal); justEarned = s.seal; save(); }
  renderSeals('none'); tone();
  if (!skipped) await wait(quick ? 250 : 600);
  document.removeEventListener('pointerdown', onSkip, true);
  busy = false;
  advance();
}

/* ---------- graphics ---------- */
const SVGNS = 'http://www.w3.org/2000/svg';
function svg(tag, attrs, parent){ const n = document.createElementNS(SVGNS, tag); for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
function ruleEl(){
  const d = el('div','','rule'); d.setAttribute('aria-hidden','true');
  const s = svg('svg',{viewBox:'0 0 12 12'}); svg('path',{d:'M6 0 L12 6 L6 12 L0 6Z',fill:'#c7ad77'},s); d.append(s); return d;
}
/* ---------- the seven seals: textured gold discs with dark-green line icons ---------- */
const SEAL_INK = '#17261b';
const SEAL_WORDS = ['SENSIBILIDAD','PERCEPCIÓN','CURIOSIDAD','SABIDURÍA','INGENIO','FE','FAMILIA'];
function rays(cx, cy, r1, r2, angles){
  return angles.map(a => { const t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
    return 'M' + (cx + c*r1).toFixed(1) + ' ' + (cy + s*r1).toFixed(1) + 'L' + (cx + c*r2).toFixed(1) + ' ' + (cy + s*r2).toFixed(1); }).join('');
}
/* each icon is drawn in a 200×200 box, centred near (100,92) */
const SEAL_ICONS = [
  /* I Sensibilidad: beamed eighth notes */
  g => { const f = {fill:SEAL_INK}; g = svg('g',{transform:'translate(-6 0)'},g);
    svg('ellipse',Object.assign({cx:79,cy:121,rx:13.5,ry:10,transform:'rotate(-22 79 121)'},f),g);
    svg('ellipse',Object.assign({cx:125,cy:111,rx:13.5,ry:10,transform:'rotate(-22 125 111)'},f),g);
    svg('path',Object.assign({d:'M86.5 119V64L138 52V109h-7V61.5L93.5 70V119Z'},f),g);
    svg('path',Object.assign({d:'M86.5 64L138 52V66L86.5 78Z'},f),g); },
  /* II Percepción: radiant eye */
  g => { const st = {fill:'none',stroke:SEAL_INK,'stroke-width':5,'stroke-linecap':'round','stroke-linejoin':'round'};
    svg('path',Object.assign({d:'M56 90Q100 50 144 90Q100 130 56 90Z'},st),g);
    svg('circle',Object.assign({cx:100,cy:90,r:15},st),g);
    svg('circle',{cx:100,cy:90,r:7.5,fill:SEAL_INK},g);
    svg('path',Object.assign({d:rays(100,90,48,60,[-90,-60,-120,-33,-147]) + rays(100,90,38,47,[90,62,118])},st),g); },
  /* III Curiosidad: open book */
  g => { const st = {fill:'none',stroke:SEAL_INK,'stroke-width':4.6,'stroke-linecap':'round','stroke-linejoin':'round'};
    svg('path',Object.assign({d:'M100 70C88 60 72 59 60 62V115C72 112 88 113 100 121C112 113 128 112 140 115V62C128 59 112 60 100 70Z'},st),g);
    svg('path',Object.assign({d:'M100 70V121'},st),g);
    svg('path',Object.assign({d:'M60 70H52V123C70 120 88 121 100 128C112 121 130 120 148 123V70H140'},st),g); },
  /* IV Sabiduría: lightbulb with rays */
  g => { const st = {fill:'none',stroke:SEAL_INK,'stroke-width':4.6,'stroke-linecap':'round','stroke-linejoin':'round'};
    g = svg('g',{transform:'translate(100 90) scale(1.1) translate(-100 -90)'},g);
    svg('path',Object.assign({d:'M89 107C89 98 80 94 80 81A20 20 0 1 1 120 81C120 94 111 98 111 107Z'},st),g);
    svg('path',Object.assign({d:'M95 107V91M105 107V91M95 91Q100 84 105 91'},Object.assign({},st,{'stroke-width':3.4})),g);
    svg('path',Object.assign({d:'M89 114H111M90 121H110M95 127H105'},st),g);
    svg('path',Object.assign({d:rays(100,82,31,43,[-90,-135,-45,180,0,145,35])},st),g); },
  /* V Ingenio: old key, bit down-left, ornate bow up-right */
  g => { const k = svg('g',{transform:'translate(100 92) scale(1.16) rotate(-45) translate(-100 -94)'},g), f = {fill:SEAL_INK};
    svg('rect',Object.assign({x:46,y:90,width:72,height:8.5,rx:1.5},f),k);
    svg('path',Object.assign({d:'M46 98h8v16h-8zM60 98h7v11h-7zM72 98h5v7h-5z'},f),k);
    svg('rect',Object.assign({x:113,y:85,width:6,height:18.5,rx:1.5},f),k);
    const st = {fill:'none',stroke:SEAL_INK,'stroke-width':5.5};
    svg('circle',Object.assign({cx:133,cy:94.25,r:11},st),k);
    svg('circle',Object.assign({cx:139,cy:79,r:7},st),k);
    svg('circle',Object.assign({cx:139,cy:109.5,r:7},st),k);
    svg('circle',Object.assign({cx:151,cy:94.25,r:7},st),k);
    svg('circle',{cx:133,cy:94.25,r:4,fill:SEAL_INK},k); },
  /* VI Fe: cross with rays */
  g => { svg('path',{d:'M95 54h10v20h21v10h-21v56h-10v-56h-21v-10h21z',fill:SEAL_INK},g);
    svg('path',{d:rays(100,84,36,48,[180,0,-45,-135,45,135]),fill:'none',stroke:SEAL_INK,'stroke-width':4.6,'stroke-linecap':'round'},g); },
  /* VII Familia: heart with rays */
  g => { const st = {fill:'none',stroke:SEAL_INK,'stroke-width':5,'stroke-linecap':'round','stroke-linejoin':'round'};
    svg('path',Object.assign({d:'M100 114C80 100 72 91 72 80C72 70 79 64 87 64C93 64 98 67 100 72C102 67 107 64 113 64C121 64 128 70 128 80C128 91 120 100 100 114Z'},st),g);
    svg('path',Object.assign({d:rays(100,88,38,50,[-90,-45,-135,0,180,45,135])},st),g); }
];
/* shared paint (one copy per page, so cloned seals keep working) */
(function sealDefs(){
  const s = svg('svg',{width:0,height:0,'aria-hidden':'true',style:'position:absolute;width:0;height:0;overflow:hidden'});
  const d = svg('defs',{},s);
  const gr = svg('radialGradient',{id:'sa-gold',cx:'42%',cy:'36%',r:'70%'},d);
  [['0','#ddbe6a'],['.6','#c9a24b'],['1','#a9853a']].forEach(([o,c]) => svg('stop',{offset:o,'stop-color':c},gr));
  const blot = svg('filter',{id:'sa-blot',x:'0',y:'0',width:'100%',height:'100%'},d);
  svg('feTurbulence',{type:'fractalNoise',baseFrequency:'.028',numOctaves:'3',seed:'4'},blot);
  svg('feColorMatrix',{values:'0 0 0 0 .98  0 0 0 0 .86  0 0 0 0 .55  0 0 0 1.4 -.62'},blot);
  svg('feComposite',{in2:'SourceGraphic',operator:'in'},blot);
  const grain = svg('filter',{id:'sa-grain',x:'0',y:'0',width:'100%',height:'100%'},d);
  svg('feTurbulence',{type:'fractalNoise',baseFrequency:'.9',numOctaves:'2',seed:'11'},grain);
  svg('feColorMatrix',{values:'0 0 0 0 .32  0 0 0 0 .23  0 0 0 0 .06  0 0 0 1.1 -.48'},grain);
  svg('feComposite',{in2:'SourceGraphic',operator:'in'},grain);
  document.body.append(s);
})();
/* sealArt(n, small): the full seal, or (small) a bolder icon-only version that stays legible at 32px */
function sealArt(n, small, attrs){
  const s = svg('svg',Object.assign({viewBox:'0 0 200 200'},attrs || {}));
  svg('circle',{cx:100,cy:100,r:98,fill:'url(#sa-gold)'},s);
  svg('circle',{cx:100,cy:100,r:98,fill:'#fff',filter:'url(#sa-blot)',opacity:'.45'},s);
  svg('circle',{cx:100,cy:100,r:98,fill:'#fff',filter:'url(#sa-grain)',opacity:'.6'},s);
  svg('circle',{cx:100,cy:100,r:97.5,fill:'none',stroke:'#8a6a2c','stroke-width':'1.2',opacity:'.7'},s);
  svg('circle',{cx:100,cy:100,r:small ? 86 : 88,fill:'none',stroke:SEAL_INK,'stroke-width':small ? 5 : 2.6},s);
  const g = svg('g',{class:'icon'},s);
  if (small) g.setAttribute('transform','translate(100 100) scale(1.02) translate(-100 -91)');
  SEAL_ICONS[n-1](g);
  if (small) g.querySelectorAll('[stroke-width]').forEach(p => p.setAttribute('stroke-width', +p.getAttribute('stroke-width') * 1.3));
  if (!small) {
    const r = ROMANS[n-1], t = svg('text',{x:100,y:165,'text-anchor':'middle','font-family':'Cinzel, Georgia, serif','font-weight':'600','font-size':21,fill:SEAL_INK},s);
    t.textContent = r;
    const w = 6.2 * r.length + 5;
    svg('path',{d:'M' + (100-w-15) + ' 158H' + (100-w) + 'M' + (100+w) + ' 158H' + (100+w+15),stroke:SEAL_INK,'stroke-width':2,fill:'none'},s);
  }
  return s;
}
function medalEl(n){
  const s = sealArt(n, false, {class:'medal',role:'img','aria-label':'Sello ' + ROMANS[n-1] + ': ' + SEAL_WORDS[n-1].toLowerCase()});
  return s;
}

/* ---------- render ---------- */
function eyebrowFor(s){
  const m = s.id.split('.')[0];
  if (m === '00') return s.id === '00.1' ? 'PORTAL PRIVADO · ACCESO 00' : 'PROTOCOLO DEL CANDIDATO';
  if (s.seal) return 'RECONOCIMIENTO DEL CONSEJO · SELLO ' + ROMANS[s.seal-1];
  if (s.end) return 'EL CONSEJO DE LOS SIETE';
  return 'MISIÓN ' + m;
}
function textEl(t, s){
  const cls = s.poem ? 'poem' : (t.length > 320 ? 'prose' : 'center');
  return el('p', t, 'text ' + cls);
}

function renderSeals(mode){
  const row = $('seals'); row.replaceChildren();
  ROMANS.forEach((r,i) => {
    const has = state.seals.includes(i+1);
    const d = el('span', '', 'seal' + (has ? ' earned' : '') + (justEarned === i+1 ? ' new' : '') + (has && mode === 'final' ? ' lit' : ''));
    if (has) d.append(sealArt(i+1, true, {'aria-hidden':'true'}));
    if (has && mode === 'final') d.style.animationDelay = (900 + i * 230) + 'ms';
    d.setAttribute('aria-label', has ? 'Sello ' + r + ' recuperado' : 'Sello oculto');
    row.append(d);
  });
  $('count').textContent = state.seals.length + ' DE 7 SELLOS RECUPERADOS';
  justEarned = 0;
}

function render(mode){
  mode = reduced() ? 'none' : (mode || 'none');
  const s = SCREENS[state.index], root = $('screen');
  root.replaceChildren();
  root.dataset.enter = 'none'; void root.offsetWidth; root.dataset.enter = mode;
  $('sound').textContent = 'Sonido: ' + (state.sound ? 'sí' : 'no');
  $('sound').setAttribute('aria-pressed', String(state.sound));

  const emblem = $('emblem');
  if (mode === 'intro') replay(emblem, 'draw');
  if (mode === 'mission') replay(emblem, 'blink');
  if (mode === 'final') setTimeout(() => replay(emblem, 'glow'), 900 + 7 * 230);
  if (mode === 'surprise') { replay($('dim'), 'on'); replay(emblem, 'watch'); } else { $('dim').classList.remove('on'); emblem.classList.remove('watch'); }
  $('dim').classList.remove('soft');

  let host = root;
  const asNote = !!s.seal || s.id === 'III.10';
  if (asNote) { host = el('div','','note paper'); host.style.clipPath = deckle(18); root.append(host); }
  root.classList.remove('opening');
  if (mode === 'sealed') root.append(letterEl(root));
  host.append(el('p', eyebrowFor(s), 'eyebrow'));
  if (s.seal) host.append(medalEl(s.seal));
  const h = el('h1', s.title); h.id = 'heading'; host.append(h, ruleEl());

  if (s.equations) {
    const parts = s.text.split('\n');
    root.append(textEl(parts[0], s));
    root.append(el('div', s.equations, 'equations'));
    root.append(textEl(parts.slice(1).join('\n'), s));
    const a = el('a','Abrir Google Maps','link-action'); a.href = 'https://maps.google.com/'; a.target = '_blank'; a.rel = 'noopener noreferrer';
    root.append(a);
  } else host.append(textEl(s.text, s));

  if (s.kind) root.append(buildForm(s));

  if (s.hints && s.hints.length) {
    const n = Math.min(s.hints.length, Number(state.hints[s.id]) || 0);
    if (n) {
      const area = el('div','','hints');
      s.hints.slice(0,n).forEach((t,i) => {
        const slot = el('div','','hint-slot'), wrap = el('div','','hint-wrap'), p = el('p','','hint paper');
        p.style.clipPath = deckle(12);
        p.append(el('b','Pista ' + (i+1)), document.createTextNode(t)); wrap.append(p); slot.append(wrap);
        if (unrollKey === s.id + ':' + (i+1) && !reduced()) {
          wrap.classList.add('unroll');
          const roll = el('span','','roll'); roll.setAttribute('aria-hidden','true');
          roll.addEventListener('animationend', () => roll.remove()); slot.append(roll);
        }
        area.append(slot);
      });
      root.append(area);
    }
    unrollKey = '';
    if (n < s.hints.length) root.append(button('Solicitar pista (' + n + '/' + s.hints.length + ')', () => {
      state.hints[s.id] = n + 1; unrollKey = s.id + ':' + (n + 1); save(); const y = window.scrollY; render('none'); window.scrollTo(0,y);
    }, 'secondary'));
  }
  if (!s.kind && s.button) {
    if (s.seal) { const b = button(s.button, () => receiveSeal(s, b), 'primary'); host.append(b); }
    else host.append(button(s.button, advance, 'primary'));
  }
  [...root.children].forEach((c,i) => c.style.setProperty('--i', i));
  if (asNote) [...host.children].forEach((c,i) => c.style.setProperty('--i', i));
  renderSeals(mode);
}

function buildForm(s){
  const form = el('form'); form.noValidate = true;
  const count = s.kind === 'text' ? 1 : s.length;
  const fields = [];
  const draft = state.drafts[s.id] || [];
  const feedback = el('p','','feedback'); feedback.setAttribute('role','alert');
  const store = () => { state.drafts[s.id] = fields.map(f => f.value); save(); feedback.textContent = ''; };
  const clean = v => {
    if (s.kind === 'digits' || s.kind === 'numbers') return v.replace(/\D/g,'');
    if (s.kind === 'letters') return v.normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/[^A-Z]/g,'');
    return v;
  };
  let group;
  if (s.kind === 'text') group = el('div');
  else if (s.kind === 'numbers') group = el('div','','herbs');
  else group = el('div','','boxes' + (count >= 7 ? ' seven' : ''));

  for (let i = 0; i < count; i++) {
    const f = el('input'); f.type = 'text'; f.id = 'f-' + s.id.replace('.','-') + '-' + i;
    f.autocomplete = 'off'; f.spellcheck = false; f.setAttribute('autocapitalize', s.kind === 'letters' ? 'characters' : 'off');
    f.className = s.kind === 'text' ? 'answer' : 'box';
    if (s.kind === 'text') { f.placeholder = PLACEHOLDERS[s.id] || 'Introduzca su respuesta'; f.setAttribute('aria-label','Respuesta'); f.maxLength = 60; }
    else {
      f.maxLength = s.kind === 'numbers' ? 2 : 1;
      f.setAttribute('aria-label', (s.kind === 'numbers' ? 'Guardián ' + ROMANS[i] : 'Casilla ' + (i+1)));
      if (s.kind !== 'letters') { f.inputMode = 'numeric'; f.pattern = '[0-9]*'; }
    }
    f.value = String(draft[i] || '');
    if (s.kind !== 'text' && f.value) f.classList.add('filled');
    fields.push(f);
    if (s.kind === 'numbers') { const l = el('label', ROMANS[i]); l.htmlFor = f.id; l.append(f); group.append(l); }
    else group.append(f);

    f.addEventListener('input', () => {
      if (s.kind !== 'text') { f.value = clean(f.value).slice(0, f.maxLength); f.classList.toggle('filled', !!f.value); }
      store();
      // fixed codes auto-advance; botanical boxes never auto-advance (12 and 15 are valid)
      if ((s.kind === 'digits' || s.kind === 'letters') && f.value.length === 1 && fields[i+1]) fields[i+1].focus();
    });
    f.addEventListener('keydown', e => {
      if (s.kind === 'text') return;
      if (e.key === 'Backspace' && !f.value && i > 0) { e.preventDefault(); fields[i-1].focus(); fields[i-1].select(); }
      else if (e.key === 'ArrowLeft' && f.selectionStart === 0 && i > 0) { e.preventDefault(); fields[i-1].focus(); }
      else if (e.key === 'ArrowRight' && f.selectionStart === f.value.length && fields[i+1]) { e.preventDefault(); fields[i+1].focus(); }
    });
    f.addEventListener('focus', () => { if (s.kind !== 'text') setTimeout(() => { if (document.activeElement === f) f.select(); }, 0); }); // select() alone would steal focus back
    if (s.kind !== 'text') f.addEventListener('paste', e => {
      const raw = (e.clipboardData || window.clipboardData).getData('text') || '';
      let parts;
      if (s.kind === 'numbers') {
        parts = raw.split(/[^0-9]+/).filter(Boolean);
        if (parts.length === 1 && parts[0].length > 2 && parts[0].length % 2 === 0) parts = parts[0].match(/\d\d/g); // "01030507091215"
        if (parts.length <= 1 && (parts[0] || '').length <= 2) return; // a single group: let the box take it normally
        parts = parts.map(p => p.length > 2 ? p.slice(-2) : p);
      } else {
        parts = clean(raw).split('');
        if (parts.length <= 1) return;
      }
      e.preventDefault();
      const list = parts.slice(0, count - i), gap = reduced() ? 0 : 85;
      list.forEach((v,j) => {
        const box = fields[i+j];
        const put = () => { box.value = v; box.classList.add('filled'); if (gap) replay(box, 'pop'); };
        gap ? setTimeout(put, j * gap) : put();
      });
      setTimeout(() => { store(); fields[Math.min(i + list.length, count - 1)].focus(); }, list.length * gap);
    });
  }
  form.append(group, feedback);
  const submit = el('button', s.button, 'primary'); submit.type = 'submit'; form.append(submit);
  form.onsubmit = e => {
    e.preventDefault();
    if (submit.disabled) return;
    const target = s.kind === 'text' ? fields[0] : group;
    if (correct(s, fields.map(x => x.value.trim()))) {
      if (reduced()) { advance(); return; }
      submit.disabled = true; target.classList.add('unlocked'); feedback.textContent = '';
      setTimeout(advance, 800);
    } else {
      feedback.textContent = s.wrong || GENERIC_WRONG;
      replay(group, 'shake'); replay(target, 'wrong');
    }
  };
  return form;
}

/* ---------- dialogs ---------- */
function modal(title, drawer){
  const m = $('modal'), b = $('modalbody'); const h = el('h2', title); h.id = 'modaltitle'; b.replaceChildren(h);
  m.classList.remove('closing'); m.classList.toggle('drawer', !!drawer);
  if (!m.open) m.showModal();
  return b;
}
function closeModal(){
  const m = $('modal'); if (!m.open) return;
  if (m.classList.contains('drawer') && !reduced()) {
    m.classList.add('closing');
    const done = e => { if (e.animationName !== 'drawerout') return; m.removeEventListener('animationend', done); m.classList.remove('closing','drawer'); m.close(); };
    m.addEventListener('animationend', done);
  } else { m.classList.remove('drawer'); m.close(); }
}
$('modal').addEventListener('cancel', e => { if ($('modal').classList.contains('drawer')) { e.preventDefault(); closeModal(); } });
$('modal').addEventListener('click', e => {
  const m = $('modal'); if (!m.classList.contains('drawer') || e.target !== m) return;
  const r = m.getBoundingClientRect(); if (e.clientY < r.top) closeModal();
});

$('inventory').onclick = () => {
  const b = modal('Inventario del candidato', true), ul = el('ul','','inv');
  ROMANS.forEach((r,i) => {
    const has = state.seals.includes(i+1), li = el('li','', has ? '' : 'hidden-seal');
    const dot = el('span', '', 'seal' + (has ? ' earned' : '')); dot.setAttribute('aria-hidden','true');
    if (has) dot.append(sealArt(i+1, true));
    li.style.setProperty('--i', i);
    const tx = el('span', '', 'inv-text');
    tx.append(el('b', has ? SEAL_WORDS[i] : r), document.createTextNode(has ? r + ' — ' + NAMES[i] : 'Sello oculto'));
    li.append(dot, tx);
    ul.append(li);
  });
  b.append(ul, button('Volver a la investigación', closeModal, 'primary dialog-close'));
};
$('sound').onclick = () => {
  state.sound = !state.sound; save();
  $('sound').textContent = 'Sonido: ' + (state.sound ? 'sí' : 'no');
  $('sound').setAttribute('aria-pressed', String(state.sound)); tone();
};
$('council').onclick = () => {
  const b = modal('Acceso restringido'), form = el('form'), f = el('input'), msg = el('p','','msg');
  f.type = 'password'; f.inputMode = 'numeric'; f.id = 'pin'; f.className = 'field'; f.placeholder = 'PIN del Consejo'; f.setAttribute('aria-label','PIN del Consejo'); f.autocomplete = 'off';
  const go = el('button','Acceder','primary'); go.type = 'submit';
  form.append(f, msg, go);
  form.onsubmit = e => { e.preventDefault(); if (f.value === PIN) admin(); else { msg.textContent = 'PIN incorrecto'; replay(f, 'shake-x'); f.select(); } };
  b.append(form, button('Cerrar', closeModal, 'secondary'));
  setTimeout(() => f.focus(), 30);
};

function admin(){
  const b = modal('Panel del Consejo');

  b.append(el('h3','Seleccionar pantalla'));
  const select = el('select','','field'); select.id = 'jump'; select.setAttribute('aria-label','Seleccionar pantalla');
  SCREENS.forEach((s,i) => { const o = el('option', s.id + ' · ' + s.title); o.value = i; select.append(o); });
  select.value = state.index;
  b.append(select, el('div','','row'));
  const r1 = b.lastChild;
  r1.append(
    button('Ir a la pantalla', () => {
      state.index = Number(select.value);
      state.seals = sealsBefore(state.index);            // keep inventory consistent with the chosen stage
      state.completed = !!SCREENS[state.index].end; save(); closeModal(); render(); window.scrollTo(0,0);
    }, 'tool'),
    button('Omitir etapa actual', () => { closeModal(); advance(); }, 'tool')
  );
  r1.style.marginTop = '8px';

  b.append(el('h3','Etapa actual'));
  const r2 = el('div','','row'); b.append(r2);
  const sol = el('div','','solutions');
  r2.append(
    button('Mostrar soluciones', () => {
      sol.replaceChildren();
      SCREENS.filter(s => s.answers).forEach(s => sol.append(el('p', s.id + ': ' + s.answers.join(' / '))));
      SCREENS.filter(s => s.organizerNote).forEach(s => sol.append(el('p', s.id + ': ' + s.organizerNote)));
    }, 'tool'),
    button('Revelar todas las pistas de esta etapa', () => {
      const s = SCREENS[state.index]; state.hints[s.id] = s.hints ? s.hints.length : 0; save(); closeModal(); render();
    }, 'tool')
  );
  b.append(sol);

  b.append(el('h3','Corregir inventario'));
  const checks = el('div','','checks'); b.append(checks);
  ROMANS.forEach((r,i) => {
    const l = el('label'), c = el('input'); c.type = 'checkbox'; c.id = 'seal-' + (i+1); c.checked = state.seals.includes(i+1);
    c.onchange = () => {
      state.seals = c.checked ? [...new Set([...state.seals, i+1])].sort((a,z) => a - z) : state.seals.filter(n => n !== i+1);
      save(); render();
    };
    l.append(c, document.createTextNode(r + ' ' + NAMES[i])); checks.append(l);
  });

  b.append(el('h3','Copia de progreso'));
  const t = el('textarea','','field'); t.id = 'backup'; t.setAttribute('aria-label','Copia de progreso');
  const ioMsg = el('p','','msg');
  const r3 = el('div','','row');
  r3.append(
    button('Exportar progreso', () => {
      t.value = JSON.stringify(toSaved()); t.select(); ioMsg.className = 'msg ok'; ioMsg.textContent = 'Copia lista. Guárdela en un lugar privado.';
      try { navigator.clipboard.writeText(t.value).catch(() => {}); } catch (e) {}
    }, 'tool'),
    button('Importar progreso', () => {
      ioMsg.className = 'msg'; importBox.replaceChildren();
      let s;
      if (t.value.length > 20000) { ioMsg.textContent = 'Copia no válida: el texto es demasiado largo.'; return; }
      try { s = JSON.parse(t.value); } catch (e) { ioMsg.textContent = 'Copia no válida: el texto está incompleto o dañado.'; return; }
      const why = problem(s);
      if (why) { ioMsg.textContent = 'Copia no válida: ' + why; return; }
      const sc = SCREENS[BY_ID.get(s.screen)];
      ioMsg.className = 'msg ok';
      ioMsg.textContent = 'Copia válida: pantalla ' + sc.id + ' · ' + sc.title + ', ' + s.seals.length + ' de 7 sellos. ¿Sustituir el progreso actual?';
      const r = el('div','','row');
      r.append(
        button('Sí, importar', () => { state = fromSaved(s); save(); closeModal(); render(); window.scrollTo(0,0); }, 'tool danger solid'),
        button('Cancelar', () => { importBox.replaceChildren(); ioMsg.textContent = ''; }, 'tool')
      );
      importBox.append(r);
    }, 'tool')
  );
  const importBox = el('div');
  b.append(r3, t, ioMsg, importBox);

  b.append(el('h3','Reiniciar'));
  const resetBox = el('div');
  const showAsk = () => {
    resetBox.replaceChildren(button('Reiniciar aventura', () => {
      const r = el('div','','row');
      r.append(
        button('Sí, borrar todo', () => { state = fresh(); save(); closeModal(); render(); window.scrollTo(0,0); }, 'tool danger solid'),
        button('Cancelar', showAsk, 'tool')
      );
      resetBox.replaceChildren(el('p','¿Borrar todo el progreso?','msg'), r);
    }, 'tool danger'));
  };
  showAsk(); b.append(resetBox);

  b.append(button('Cerrar', closeModal, 'secondary'));
}

/* ---------- offline mode ----------
   The message "Portal preparado…" appears only after the service worker is active
   AND it has confirmed that every essential file is in its cache. */
function setStatus(text){ if (!saveFailed) $('status').textContent = text; }
function askWorker(worker){
  return new Promise((res, rej) => {
    const ch = new MessageChannel(), timer = setTimeout(() => rej(Error('timeout')), 15000);
    ch.port1.onmessage = e => { clearTimeout(timer); res(e.data); };
    worker.postMessage({type:'verify'}, [ch.port2]);
  });
}
async function offline(){
  if (!('serviceWorker' in navigator) || !window.caches || !window.MessageChannel) { setStatus('Modo sin conexión no disponible en este navegador.'); return; }
  setStatus('Preparando el portal…');
  try {
    const reg = await navigator.serviceWorker.register('./sw.js');
    if (!reg.active) {
      /* first visit: wait until the new worker is active, or fails (a file could not be cached) */
      const w = reg.installing || reg.waiting;
      if (w) await new Promise((res, rej) => {
        const check = () => { if (w.state === 'activated') res(); else if (w.state === 'redundant') rej(Error('install failed')); };
        w.addEventListener('statechange', check); check();
      });
    }
    const worker = reg.active;
    if (!worker) throw Error('no active worker');
    const r = await askWorker(worker);
    if (!r || !r.ok) throw Error('missing: ' + ((r && r.missing) || []).join(', '));
    setStatus('Portal preparado para funcionar sin conexión.');
  } catch (e) {
    setStatus('Modo sin conexión no disponible. Avise al Consejo.');
  }
  /* ask the browser not to clear our saved progress when space runs low (best effort) */
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch (e) {}
}
window.addEventListener('load', offline);

render(hadSave ? 'none' : 'intro');
