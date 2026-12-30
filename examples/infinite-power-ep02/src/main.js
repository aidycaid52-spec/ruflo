// Entry. ?render=1 exposes window.frame(t) for the headless renderer; otherwise an interactive preview.
import { Stage2 as Stage } from './ep2/stage2.js';
const q = new URLSearchParams(location.search), render = q.has('render'), k = +q.get('scale') || (render ? 1 : 0.5);
const T = await (await fetch('timeline.json')).json(); await Promise.all(['400 40px Anton', '800 40px Orbitron', '900 40px Orbitron'].map(f => document.fonts.load(f)));
const st = new Stage({ w: Math.round(1080 * k), h: Math.round(1920 * k), T, samples: +(q.get('ms') || 4) }); document.getElementById('v').append(st.r.domElement); window.stage = st;
if (render) { document.body.classList.add('r'); const u = q.get('post');
  window.frame = async (t, name) => { st.render(t); const b = await new Promise(o => st.r.domElement.toBlob(o, 'image/jpeg', 0.96)); await fetch(name, { method: 'POST', body: b }); }; window.ready = true;
} else { const s = document.getElementById('s'), tt = document.getElementById('tt'), au = new Audio('assets/audio/final_mix.wav'); let play = false; const draw = t => { st.render(t); s.value = t; tt.textContent = t.toFixed(2) + 's'; }; s.oninput = () => { au.currentTime = +s.value; draw(+s.value); }; document.getElementById('play').onclick = () => { play = !play; play ? au.play() : au.pause(); }; const loop = () => { if (play) draw(Math.min(58.96, au.currentTime)); requestAnimationFrame(loop); }; draw(0); loop(); }
