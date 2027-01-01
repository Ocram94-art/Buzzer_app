// Suoni ed effetti per Buzzer a squadre (nessun file audio o libreria esterna)
(() => {
const $ = id => document.getElementById(id);
const btn = $('buzz'), list = $('list');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const css = document.createElement('style');
css.textContent = `
body{overflow-x:hidden;background:radial-gradient(circle at 50% 35%,#3148c9,#17257a 55%,#0a1149) fixed}
#buzz{position:relative;text-shadow:0 3px 8px #0008}
#buzz:enabled{animation:glow 1.8s ease-in-out infinite}
@keyframes glow{50%{box-shadow:0 14px 0 #0b1450,0 0 55px 14px #ffd23f88}}
.fx{position:fixed;pointer-events:none;z-index:20;border-radius:50%}
.flash{inset:0;border-radius:0;background:radial-gradient(circle,#fff9,#ffd23f33 45%,transparent 75%)}
.banner{left:16px;right:16px;top:12%;margin:auto;max-width:420px;border-radius:18px;padding:16px;
 text-align:center;font-size:1.7rem;font-weight:800;color:#111a52;overflow-wrap:anywhere;
 background:linear-gradient(110deg,#ffd23f 35%,#fff6c9 50%,#ffd23f 65%);box-shadow:0 12px 40px #0008}
#sound{position:fixed;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:30}`;
document.head.append(css);

let ctx, muted = false;
function unlock(){
  ctx ||= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state !== 'running') ctx.resume();
}
addEventListener('pointerdown', unlock, true);
addEventListener('keydown', unlock, true);

function tone(freq, start, length, type = 'square', volume = .2, end = freq){
  if (muted || !ctx) return;
  const t = ctx.currentTime + start, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(end, t + length);
  g.gain.setValueAtTime(volume, t);
  g.gain.exponentialRampToValueAtTime(.001, t + length);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + length);
}

const toggle = document.createElement('button');
toggle.id = 'sound'; toggle.className = 'small'; toggle.textContent = '🔊 Audio';
toggle.onclick = () => { muted = !muted; toggle.textContent = muted ? '🔇 Muto' : '🔊 Audio'; };
document.body.append(toggle);

function spawn(cls, style, frames, ms){
  const el = document.createElement('div');
  el.className = 'fx ' + cls;
  el.style.cssText = style;
  document.body.append(el);
  el.animate(frames, {duration: ms, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards'})
    .onfinish = () => el.remove();
  return el;
}

function burst(){
  tone(220, 0, .35, 'sawtooth', .3, 70);
  tone(880, 0, .18, 'square', .15, 440);
  if (calm) return;
  const r = btn.getBoundingClientRect(), x = r.left + r.width/2, y = r.top + r.height/2;
  for (let i = 0; i < 3; i++)
    spawn('', `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border:4px solid #ffd23f`,
      [{transform:'scale(1)',opacity:1},{transform:`scale(${1.5 + i*.35})`,opacity:0}], 500 + i*180);
  for (let i = 0; i < 36; i++) {
    const a = Math.random()*Math.PI*2, d = 120 + Math.random()*180, s = 6 + Math.random()*9;
    spawn('', `left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:${['#ffd23f','#fff','#ff6b5e','#5ee6ff'][i%4]}`,
      [{transform:'translate(0,0)',opacity:1},
       {transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d + 80}px) scale(.2)`,opacity:0}], 900);
  }
  spawn('flash', '', [{opacity:1},{opacity:0}], 350);
  document.querySelector('main').animate(
    [0,-9,8,-5,3,0].map(v => ({transform:`translateX(${v}px)`})), 350);
}

// Scatta prima del gestore principale, che disattiva il pulsante
const press = () => { if (!btn.disabled) { unlock(); burst(); } };
document.addEventListener('pointerdown', e => { if (e.target === btn) press(); }, true);
document.addEventListener('click', e => { if (e.target === btn && e.detail === 0) press(); }, true);
addEventListener('keydown', e => {
  if (e.code === 'Space' && !$('room').hidden && e.target.tagName !== 'BUTTON') press();
}, true);

// Effetti visibili a tutti quando cambia la classifica
let previous = 0;
new MutationObserver(() => {
  const rows = [...list.children];
  rows.slice(previous).forEach((li, i) => {
    if (!calm) li.animate([{transform:'translateX(60px)',opacity:0},{transform:'none',opacity:1}],
      {duration: 350, delay: i*70, fill: 'backwards'});
  });
  if (!previous && rows.length) {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, .25 + i*.09, .3, 'triangle', .3));
    const b = spawn('banner', '', [
      {transform:'scale(.5)',opacity:0},{transform:'scale(1)',opacity:1,offset:.15},
      {opacity:1,offset:.85},{transform:'translateY(-20px)',opacity:0}], 2200);
    b.textContent = '🏆 ' + rows[0].querySelector('strong').textContent + ' è primo!';
  } else if (rows.length > previous) tone(600, 0, .12, 'triangle');
  else if (previous && !rows.length) tone(300, 0, .4, 'sine', .3, 900);
  previous = rows.length;
}).observe(list, {childList: true});
$('leave').addEventListener('click', () => { previous = 0; list.replaceChildren(); });
})();
