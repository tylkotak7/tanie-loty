// Dźwięki i muzyka: pliki z folderu audio (wzięte z Demolki, Disc Golfa i Kanapowej Bitwy).
// Domyślnie cisza. Muzyka zmienia się z miejscem na stronie, a w pokoju gra przytłumiona, jak z głośników.
window.Dzwiek = (() => {
  // [plik, długość pętli w sekundach, początek pętli, głośność]
  const UTWORY = {pokoj: ['muzyka-menu', 2116647 / 44100, .1, .5], noc: ['muzyka-spokojna', 39.9, .05, .8], demolka: ['muzyka-rozgrywka', 1984446 / 44100, .1, .42], trigger: ['muzyka-kosmici', 2469182 / 44100, .1, .42], kanapowa: ['muzyka-kanapa', 7.27273, .25, .5], discgolf: ['muzyka-spokojna', 39.9, .05, .9], wieza: ['muzyka-grunwald', 2371247 / 44100, .1, .42], apki: ['muzyka-sklep', 1881841 / 44100, .1, .42]};
  let ac = null, szyna, filtr, efekty, wl = false, chce = '', gra = null, glos = null; const buf = {};
  const plik = n => buf[n] || (buf[n] = fetch('audio/' + n + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, zle) => ac.decodeAudioData(b, ok, zle))).catch(() => { delete buf[n]; return null; }));
  const start = () => { if (ac) return; ac = new (window.AudioContext || window.webkitAudioContext)(); szyna = ac.createGain(); filtr = ac.createBiquadFilter(); filtr.type = 'lowpass'; filtr.frequency.value = 18000; efekty = ac.createGain(); szyna.gain.value = .55; efekty.gain.value = .7; filtr.connect(szyna); szyna.connect(ac.destination); efekty.connect(ac.destination); };
  const cisza = (s, t = .5) => { try { s.g.gain.setTargetAtTime(0, ac.currentTime, t / 3); s.q.stop(ac.currentTime + t * 2); } catch (e) {} };
  const muzyka = async id => { chce = id; if (!wl) return; const u = UTWORY[id]; if (gra && u && gra.plik === u[0]) { gra.g.gain.setTargetAtTime(u[3], ac.currentTime, .3); return; }
    if (!u) { if (gra) cisza(gra); gra = null; return; } const b = await plik(u[0]); if (!wl || chce !== id || !b || gra && gra.plik === u[0]) return;
    if (gra) cisza(gra); const q = ac.createBufferSource(), g = ac.createGain(); q.buffer = b; q.loop = true; q.loopStart = u[2]; q.loopEnd = Math.min(b.duration, u[2] + u[1]); g.gain.value = 0; g.gain.setTargetAtTime(u[3], ac.currentTime, .35); q.connect(g); g.connect(filtr); q.start(ac.currentTime + .02, u[2]); gra = {q, g, plik: u[0]}; };
  const efekt = async (n, {v = 1, po = 0, tempo = 1, dl = 0} = {}) => { if (!wl) return; const t = ac.currentTime + po, b = await plik(n); if (!b || !wl) return; const q = ac.createBufferSource(), g = ac.createGain(), s = Math.max(t, ac.currentTime); q.buffer = b; q.playbackRate.value = tempo; g.gain.value = v; if (dl) { g.gain.setValueAtTime(v, s + dl * .6); g.gain.linearRampToValueAtTime(0, s + dl); } q.connect(g); g.connect(efekty); q.start(s); if (dl) q.stop(s + dl); return q; };
  const mow = async n => { if (glos) try { glos.stop(); } catch (e) {} glos = null; if (!wl) return; const q = await efekt(n, {v: 1.35}); glos = q; if (!q) return; szyna.gain.setTargetAtTime(.2, ac.currentTime, .08); q.onended = () => { if (glos === q) { glos = null; szyna.gain.setTargetAtTime(.55, ac.currentTime, .3); } }; };
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (wl) ac.resume(); });
  return {muzyka, efekt, mow, get wl() { return wl; }, get chce() { return chce; },
    tlum: x => { if (ac) filtr.frequency.setTargetAtTime(700 * Math.pow(26, 1 - x), ac.currentTime, .1); },
    przelacz: tak => { wl = tak; if (wl) { start(); ac.resume(); muzyka(chce); } else if (gra) { cisza(gra, .3); gra = null; } }};
})();
