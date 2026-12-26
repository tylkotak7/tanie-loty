// Pokój 3D: klocki z wypalonym światłem (pokoj.json: x,y,z,kierunek, trzy kolory: dzień, noc, noc przy lampie).
// Osie: x wzdłuż ściany z biurkiem, y w głąb pokoju, z w górę.
window.Pokoj = function ({sekcja, plotno, miejsce, kropki, rzeczy, klik, spokojnie, baza}) {
  const T = THREE, r = new T.WebGLRenderer({canvas: plotno, antialias: true, alpha: true});
  r.setPixelRatio(Math.min(2, devicePixelRatio)); r.setClearColor(0, 0);
  const scena = new T.Scene(), kam = new T.PerspectiveCamera(20, 1, 1, 2000); kam.up.set(0, 0, 1);
  const dzien = {value: 1}, swieci = {value: 0}, barwa = {value: new T.Color(1, 1, 1)};
  const mat = new T.ShaderMaterial({uniforms: {dzien, swieci, barwa}, vertexShader: 'attribute vec3 a;attribute vec3 b;attribute vec3 l;uniform float dzien;uniform float swieci;uniform vec3 barwa;varying vec3 c;void main(){c=mix(b,a*barwa,dzien)+max(l-b,0.)*swieci*mix(1.,.3,dzien);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}'});

  // --- klocki ---
  const NAZWY = ['stale', 'dev', 'ramie', 'kot', 'dzik', 'robot', 'cel', 'pizza', 'puchar'];
  const OS = {stale: [0, 0, 0], dev: [52.5, 41, 3], ramie: [43, 39, 36], kot: [12, 38, 17], dzik: [68, 66, 4], robot: [78, 12.5, 28], cel: [90, 36, 3], pizza: [26, 60, 3], puchar: [55, 6, 61]};
  const ROG = [[[1,0,0],[1,1,0],[1,1,1],[1,0,1]], [[0,1,0],[0,0,0],[0,0,1],[0,1,1]], [[1,1,0],[0,1,0],[0,1,1],[1,1,1]], [[0,0,0],[1,0,0],[1,0,1],[0,0,1]], [[0,0,1],[1,0,1],[1,1,1],[0,1,1]], [[0,1,0],[1,1,0],[1,0,0],[0,0,0]]];
  const G = {};
  const zbuduj = d => {
    const bin = atob(d.dane), n = bin.length, u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
    let f = 0;
    d.grupy.forEach((ile, g) => {
      const o = OS[NAZWY[g]], P = new Float32Array(ile * 12), A = new Uint8Array(ile * 12), B = new Uint8Array(ile * 12), C = new Uint8Array(ile * 12), I = new Uint32Array(ile * 6);
      for (let i = 0; i < ile; i++, f++) {
        const k = f * 13, rog = ROG[u[k + 3]];
        for (let v = 0; v < 4; v++) for (let c = 0; c < 3; c++) { const j = i * 12 + v * 3 + c; P[j] = u[k + c] + rog[v][c] - o[c]; A[j] = u[k + 4 + c]; B[j] = u[k + 7 + c]; C[j] = u[k + 10 + c]; }
        I.set([0, 1, 2, 0, 2, 3].map(x => x + i * 4), i * 6);
      }
      const ge = new T.BufferGeometry();
      ge.setAttribute('position', new T.BufferAttribute(P, 3)); ge.setAttribute('a', new T.BufferAttribute(A, 3, true)); ge.setAttribute('b', new T.BufferAttribute(B, 3, true)); ge.setAttribute('l', new T.BufferAttribute(C, 3, true)); ge.setIndex(new T.BufferAttribute(I, 1));
      const m = new T.Mesh(ge, mat); m.position.set(...o); G[NAZWY[g]] = m; scena.add(m);
    });
    G.dev.add(G.ramie); G.ramie.position.sub(G.dev.position);
  };

  // --- obrazki na ścianach i monitorach: [plik, ściana, x, y, z, szer, wys, jasność nocą] ---
  const plansze = [];
  const plansza = (tx, sc, x, y, z, w, h, n) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({map: tx, transparent: true})); tx.minFilter = T.LinearFilter; tx.generateMipmaps = false;
    m.up.set(0, 0, 1);
    if (sc === 'y') { m.position.set(x + w / 2, y + .06, z + h / 2); m.rotation.set(Math.PI / 2, Math.PI, 0); } else { m.position.set(x + .06, y + w / 2, z + h / 2); m.rotation.set(Math.PI / 2, Math.PI / 2, 0); }
    m.userData.n = n; plansze.push(m); scena.add(m); return m; };
  const L = new T.TextureLoader();
  const film = document.createElement('video'); Object.assign(film, {muted: true, loop: true, playsInline: true, src: baza + 'monitor.mp4', preload: 'auto'}); film.setAttribute('playsinline', '');
  const ekran = plansza(L.load(baza + 'monitor.webp'), 'y', 33, 10, 32, 36, 21, 1);
  const naFilm = () => { if (ekran.userData.film) return; ekran.userData.film = 1; const t = new T.VideoTexture(film); t.minFilter = T.LinearFilter; ekran.material.map = t; ekran.material.needsUpdate = true; };
  film.addEventListener('playing', naFilm);
  plansza(L.load(baza + 'wieza.webp'), 'y', 14, 10, 32, 16, 24, 1);
  const okno = document.createElement('canvas'); okno.width = 224; okno.height = 192; const oc = okno.getContext('2d'), ot = new T.CanvasTexture(okno); ot.magFilter = T.NearestFilter;
  plansza(ot, 'x', 5, 14, 34, 28, 24, 1).userData.stale = 1;
  plansza(L.load(baza + 'tarcza.webp'), 'x', 5, 52, 33, 22, 22, .5);
  plansza(L.load(baza + 'kolaz.webp'), 'y', 81, 4, 34, 15, 15, .5);

  // --- małe modele: samolot, dysk, lotka ---
  const cegla = (w, d, h, kolor) => { const k = new T.Color(kolor); return new T.Mesh(new T.BoxGeometry(w, d, h), [.86, .62, .78, .62, 1, .5].map(s => new T.MeshBasicMaterial({color: k.clone().multiplyScalar(s)}))); };
  const zloz = cz => { const g = new T.Group(); cz.forEach(([w, d, h, x, y, z, k]) => { const m = cegla(w, d, h, k); m.position.set(x, y, z); g.add(m); }); scena.add(g); return g; };
  const samolot = zloz([[16, 4, 4, 0, 0, 0, '#ffffff'], [3, 3, 3, 9, 0, -.3, '#e9eef8'], [5, 22, 1, 1, 0, -.6, '#d8371f'], [3, 9, 1, -7, 0, 1, '#d8371f'], [3, 1, 5, -7, 0, 4, '#d8371f'], [2, 4.2, 1.4, 6, 0, 1, '#1b2a4a'], [2, 2, 2, 2.5, 6, -2, '#9fb0c8'], [2, 2, 2, 2.5, -6, -2, '#9fb0c8']]);
  const dysk = zloz([[7, 7, 1, 0, 0, 0, '#5bff6e'], [5, 9, 1, 0, 0, 0, '#5bff6e'], [9, 5, 1, 0, 0, 0, '#5bff6e'], [4, 4, .6, 0, 0, .7, '#ffffff']]); dysk.visible = false;
  const lotka = zloz([[6, .8, .8, 0, 0, 0, '#cfd6e6'], [3, 2.6, .5, 4, 0, 0, '#ffab1a'], [3, .5, 2.6, 4, 0, 0, '#ffab1a']]); lotka.visible = false;

  // --- konfetti po znalezieniu wszystkiego ---
  const KN = 160, konf = new T.InstancedMesh(new T.BoxGeometry(1.6, 1.6, 1.6), new T.MeshBasicMaterial(), KN), kd = []; konf.visible = false; konf.frustumCulled = false; scena.add(konf);
  ['#ffab1a', '#ff4f9a', '#35c8ff', '#5bff6e', '#ffffff'].forEach((k, j, t) => { for (let i = j; i < KN; i += t.length) konf.setColorAt(i, new T.Color(k)); });

  // --- widok za oknem: godzina i pogoda ---
  let godz = 12, wschod = 8, zachod = 15.7, pogoda = null, jasno = 1, zlota = 0, lampa = false, oknoT = 0;
  const los = (() => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; })();
  const gwiazdy = Array.from({length: 40}, () => [los() * 224 | 0, los() * 110 | 0, los()]), domy = [[0, 62], [30, 40], [54, 84], [88, 52], [122, 36], [146, 72], [182, 48], [204, 80]].map(([x, h]) => ({x, h, o: Array.from({length: 40}, los)})), krople = Array.from({length: 70}, () => [los() * 224, los() * 192, .6 + los() * .8]);
  const kol = (a, b, t) => { const f = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), x = f(a), y = f(b); return 'rgb(' + x.map((v, i) => Math.round(v + (y[i] - v) * t)).join() + ')'; };
  const rysujOkno = t => {
    const chm = pogoda ? pogoda.chmury : 0, g = oc.createLinearGradient(0, 0, 0, 170);
    const gora = kol('#140f3a', chm > .7 ? '#8fa3b8' : '#3f9be8', jasno), dol = kol('#4a3a8f', chm > .7 ? '#cdd6df' : '#bfe6ff', jasno);
    g.addColorStop(0, gora); g.addColorStop(1, zlota > 0 ? kol('#4a3a8f', '#ff8a4a', zlota) : dol); if (zlota > 0) g.addColorStop(.55, kol('#4a3a8f', '#ff6f91', zlota * .8)); oc.fillStyle = g; oc.fillRect(0, 0, 224, 192);
    if (jasno < .5 && chm < .8) gwiazdy.forEach(([x, y, f]) => { oc.fillStyle = `rgba(255,255,255,${(1 - jasno * 2) * (.5 + .5 * Math.sin(t * .002 + f * 9))})`; oc.fillRect(x, y, 3, 3); });
    // słońce i księżyc idą łukiem
    const dl = zachod - wschod, ds = (godz - wschod) / dl, nm = ((godz - zachod + 24) % 24) / (24 - dl);
    if (ds > -.04 && ds < 1.04) { oc.fillStyle = zlota > .3 ? '#ffb347' : '#ffe45c'; oc.globalAlpha = chm > .8 ? .25 : 1; const x = 20 + ds * 184, y = 112 - Math.sin(Math.max(0, Math.min(1, ds)) * Math.PI) * 84; for (const q of [15, 11]) oc.fillRect(x - q, y - 26 + q, q * 2, 52 - q * 2); oc.globalAlpha = 1; }
    else { const x = 20 + nm * 184, y = 100 - Math.sin(nm * Math.PI) * 66; oc.globalAlpha = chm > .8 ? .3 : 1; oc.fillStyle = '#fff3c4'; for (const q of [15, 11]) oc.fillRect(x - q, y - 26 + q, q * 2, 52 - q * 2); oc.fillStyle = '#ecd99a'; oc.fillRect(x - 8, y - 6, 6, 6); oc.fillRect(x + 4, y + 4, 5, 5); oc.globalAlpha = 1; }
    if (chm > .15) { oc.fillStyle = kol('#4b4670', chm > .7 ? '#e3e8ee' : '#ffffff', Math.max(.15, jasno)); const ile = Math.ceil(chm * 6); for (let i = 0; i < ile; i++) { const x = ((i * 61 + t * .006) % 300) - 60, y = 14 + (i * 37 % 60); oc.fillRect(x, y + 8, 58, 14); oc.fillRect(x + 10, y, 32, 24); } }
    domy.forEach(d => { oc.fillStyle = kol('#1a1236', '#5c6f94', jasno * .8); oc.fillRect(d.x, 192 - d.h, 27, d.h); d.o.forEach((q, i) => { const x = d.x + 5 + (i % 2) * 11, y = 192 - d.h + 8 + (i >> 1) * 13; if (y > 184) return; const pal = q < (godz > 23 || godz < 5 ? .16 : .55) * (1 - jasno); oc.fillStyle = pal ? '#ffc861' : kol('#251b4a', '#8ea2c8', jasno); oc.fillRect(x, y, 5, 7); }); });
    if (pogoda && pogoda.opad) { const sn = pogoda.opad === 'snieg'; oc.fillStyle = sn ? '#ffffff' : 'rgba(170,205,255,.75)'; krople.forEach(k => { const y = (k[1] + t * (sn ? .02 : .2) * k[2]) % 192, x = (k[0] + (sn ? Math.sin(t * .001 + k[1]) * 8 : 0) + 224) % 224; oc.fillRect(x, y, sn ? 4 : 2, sn ? 4 : 11); }); if (sn) { oc.fillRect(0, 186, 224, 6); domy.forEach(d => oc.fillRect(d.x, 190 - d.h, 27, 4)); } }
    if (pogoda && pogoda.mgla) { oc.fillStyle = 'rgba(215,222,232,.55)'; oc.fillRect(0, 60, 224, 132); }
    ot.needsUpdate = true; };
  const pora = (h, w = wschod, z = zachod) => { godz = h; wschod = w; zachod = z; const s = Math.min(h - w, z - h); jasnoCel = Math.max(0, Math.min(1, (s + .5) / 1.3)); zlotaCel = Math.max(0, 1 - Math.abs(s - .15) / 1.1); };
  let jasnoCel = 1, zlotaCel = 0;

  // --- kot śpi w nocy ---
  const zzz = [0, 1, 2].map(i => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.font = '900 58px Archivo,sans-serif'; x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText('z', 32, 48); const s = new T.Sprite(new T.SpriteMaterial({map: new T.CanvasTexture(c), transparent: true, depthTest: false})); s.visible = false; scena.add(s); return s; });
  let obudzony = -1e9;

  // --- animacje ---
  let ruchy = [], teraz = 0;
  const ruch = (czas, fn, koniec) => ruchy.push({t: teraz, czas, fn, koniec});
  const gladko = x => x * x * (3 - 2 * x), skok = x => Math.sin(Math.PI * x), S = 1000;
  const zajete = {};
  const raz = (k, czas, fn) => { if (zajete[k]) return; zajete[k] = 1; ruch(czas, fn, () => { zajete[k] = 0; }); };
  const podskok = (n, h, obrot = 0) => raz(n, .9 * S, x => { const g = G[n]; g.position.z = OS[n][2] + Math.abs(Math.sin(x * Math.PI * 2)) * h * (1 - x * .5); g.rotation.z = obrot * gladko(x); if (x === 1) g.rotation.z = 0; });
  const AKCJE = {
    demolka: () => raz('dzik', 1.5 * S, x => { const g = G.dzik; g.position.z = OS.dzik[2] + Math.abs(Math.sin(x * Math.PI * 3)) * 9 * (1 - x * .6); g.rotation.z = Math.PI * 2 * gladko(x); if (x === 1) g.rotation.z = 0; }),
    kanapowa: () => { obudzony = teraz; podskok('kot', 12, Math.PI * 2); },
    trigger: () => raz('cel', 1 * S, x => { G.cel.rotation.x = -1.35 * (x < .15 ? x / .15 : x < .55 ? 1 : 1 - gladko((x - .55) / .45)); }),
    jedzonko: () => podskok('pizza', 14, Math.PI * 2),
    turnieje: () => podskok('puchar', 8, Math.PI * 2),
    wagrowiec: () => {}, wieza: () => {}, kolaz: () => {},
    loty: () => raz('samolot', 1.2 * S, x => { samolot.userData.beczka = Math.PI * 2 * gladko(x); }),
    discgolf: () => { dysk.visible = true; raz('dysk', 1.3 * S, x => { const k = Math.min(1, x / .72), y = gladko(k); dysk.position.set(105 + (17 - 105) * k, 118 + (76 - 118) * k, 30 + 26 * skok(k * .92) + (24 - 30) * k); dysk.rotation.z = x * 26; if (x > .72) { dysk.position.z = 24; dysk.rotation.z = 0; } }); },
    darts: () => { lotka.visible = true; raz('lotka', .5 * S, x => { lotka.position.set(95 + (8 - 95) * x, 63 + (Math.random() < 0 ? 1 : 0), 44 + 9 * skok(x)); lotka.rotation.y = .25 * (1 - x) - .1; }); },
    robot: () => raz('robot', 1.8 * S, x => { G.robot.position.z = OS.robot[2] + 13 * skok(x); G.robot.rotation.z = Math.PI * 4 * gladko(x); if (x === 1) G.robot.rotation.z = 0; }),
    dev: () => raz('dev', 3.6 * S, x => { const g = G.dev, k = x < .2 ? gladko(x / .2) : x > .8 ? gladko((1 - x) / .2) : 1; g.rotation.z = 2.55 * k; g.position.y = OS.dev[1] + 7 * k; g.position.x = OS.dev[0] + 2 * k; G.ramie.rotation.x = -2.5 * k; G.ramie.rotation.y = k * .28 * Math.sin(x * 34); })
  };
  const swiatlo = n => { lampa = n; };
  const swieto = () => { konf.visible = true; for (let i = 0; i < KN; i++) kd[i] = [Math.random() * 90, Math.random() * 85, 85 + Math.random() * 70, Math.random() * 6, Math.random() * 6, 26 + Math.random() * 26];
    ruch(4.5 * S, (x) => { const m = new T.Object3D(); for (let i = 0; i < KN; i++) { const k = kd[i]; m.position.set(k[0] + Math.sin(x * 9 + k[3]) * 3, k[1], Math.max(4, k[2] - k[5] * x * 4.5)); m.rotation.set(k[3] + x * 9, k[4] + x * 7, 0); m.scale.setScalar(x > .85 ? (1 - x) / .15 + .001 : 1); m.updateMatrix(); konf.setMatrixAt(i, m.matrix); } konf.instanceMatrix.needsUpdate = true; }, () => { konf.visible = false; });
    ['dzik', 'kot', 'robot', 'puchar'].forEach(n => podskok(n, 12)); };

  // --- kamera: od monitora do całego pokoju ---
  let p = 0, obrot = 0, pred = 0, W = 1, H = 1, pole = null;
  const V = (x, y, z) => new T.Vector3(x, y, z), mix = (a, b, t) => a + (b - a) * t;
  const ustaw = () => { const b = plotno.getBoundingClientRect(), m = miejsce.getBoundingClientRect(); W = b.width; H = b.height; r.setSize(W, H, false); pole = {x: m.left - b.left + m.width / 2 - W / 2, y: m.top - b.top + m.height / 2 - H / 2, w: m.width, h: m.height}; };
  const kamera = () => {
    const pp = wjazdP === null ? p : wjazdP, as = W / H, e = gladko(pp), az = Math.PI / 4 + obrot * e, el = .505;
    // punkt startowy: monitor wypełnia cały ekran
    const f0 = 46, d0 = Math.min(10.2 / Math.tan(f0 * Math.PI / 360), 17.5 / (Math.tan(f0 * Math.PI / 360) * as)), f1 = 20, tg = Math.tan(f1 * Math.PI / 360);
    const d1 = Math.max(70 * H / pole.h, 71 * H / pole.w) / tg;
    const A = V(51, 10 + Math.min(d0, 21), 42.5), C = V(50 + Math.cos(az) * Math.cos(el) * d1, 46 + Math.sin(az) * Math.cos(el) * d1, 34 + Math.sin(el) * d1), M = V(51, 34, 130);
    const q = 1 - e; kam.position.set(q * q * A.x + 2 * q * e * M.x + e * e * C.x, q * q * A.y + 2 * q * e * M.y + e * e * C.y, q * q * A.z + 2 * q * e * M.z + e * e * C.z);
    kam.fov = mix(f0, f1, e); kam.aspect = as; const u = gladko(Math.min(1, pp * 1.25));
    kam.lookAt(mix(51, 50, u), mix(10, 46, u), mix(42.5, 34, u)); kam.setViewOffset(W, H, -pole.x * e, -pole.y * e, W, H); };

  // --- wjazd w grę: na monitorze pojawia się wybrana gra, a kamera wlatuje w ekran ---
  let wjazdP = null, dawna = null;
  const obetnij = (t, w, h) => { const a = 36 / 21, b = w / h; if (b > a) { t.repeat.set(a / b, 1); t.offset.set((1 - a / b) / 2, 0); } else { t.repeat.set(1, b / a); t.offset.set(0, (1 - b / a) * .55); } };
  const wjazd = (x) => new Promise(ok => {
    dawna = ekran.material.map; let f2 = null;
    const rusz = t => { if (t) { t.minFilter = T.LinearFilter; t.generateMipmaps = false; ekran.material.map = t; ekran.material.needsUpdate = true; }
      ruch(1500, k => { wjazdP = 1 - k * k * (3 - 2 * k); }, () => ok()); };
    if (x.id === 'demolka') return rusz(null);
    if (x.film) { f2 = document.createElement('video'); Object.assign(f2, {muted: true, loop: true, playsInline: true, src: 'img/' + x.id + '.mp4'}); let raz1 = 0; const go = () => { if (raz1++) return; if (!f2.videoWidth) return rusz(null); const t = new T.VideoTexture(f2); obetnij(t, f2.videoWidth, f2.videoHeight); rusz(t); }; f2.addEventListener('playing', go); f2.play().catch(go); setTimeout(go, 1200); wyjscie.f = f2; }
    else L.load('img/' + x.id + '-1.webp', t => { obetnij(t, t.image.width, t.image.height); rusz(t); }, undefined, () => rusz(null)); });
  const wyjscie = () => { if (wyjscie.f) { wyjscie.f.pause(); wyjscie.f = null; } if (dawna) { ekran.material.map = dawna; ekran.material.needsUpdate = true; } wjazdP = null; };

  // --- dotyk: przeciąganie w bok obraca, stuknięcie działa na rzecz ---
  const pudla = rzeczy.map(x => ({id: x.id, b: new T.Box3(V(...x.b.slice(0, 3)), V(...x.b.slice(3)))}));
  let dot = null; const prom = new T.Raycaster();
  plotno.addEventListener('pointerdown', e => { dot = {x: e.clientX, y: e.clientY, o: obrot, r: 0}; });
  addEventListener('pointermove', e => { if (!dot || p < .9) return; const dx = e.clientX - dot.x; if (Math.abs(dx) > 6 || Math.abs(e.clientY - dot.y) > 6) dot.r = 1; const n = Math.max(-.68, Math.min(.68, dot.o - dx * .0065)); pred = n - obrot; obrot = n; obudz(); });
  const pusc = e => { if (!dot) return; const d = dot; dot = null; if (d.r || p < .9 || e.type === 'pointercancel') return;
    const b = plotno.getBoundingClientRect(); prom.setFromCamera({x: (e.clientX - b.left) / W * 2 - 1, y: 1 - (e.clientY - b.top) / H * 2}, kam);
    let naj = null, dm = 1e9; const h = V(0, 0, 0); pudla.forEach(q => { const t = prom.ray.intersectBox(q.b, h); if (t) { const o = t.distanceTo(prom.ray.origin); if (o < dm) { dm = o; naj = q.id; } } }); if (naj) klik(naj); };
  plotno.addEventListener('pointerup', pusc); addEventListener('pointercancel', pusc);

  // --- pętla ---
  let gra = false, ost = 0, gotowe = false; const rz = V(0, 0, 0);
  const klatka = t => {
    if (!gra) return; requestAnimationFrame(klatka); const dt = Math.min(50, t - ost || 16); ost = t; teraz += dt;
    if (!dot) { obrot = Math.max(-.68, Math.min(.68, obrot + pred)); pred *= .92; }
    const kr = Math.min(1, dt * .006); jasno += (jasnoCel - jasno) * kr; zlota += (zlotaCel - zlota) * kr; dzien.value = jasno; swieci.value += ((lampa ? 1 : 0) - swieci.value) * Math.min(1, dt * .014);
    barwa.value.setRGB(1 + .1 * zlota, 1 - .13 * zlota, 1 - .3 * zlota);
    if (teraz - oknoT > 80) { oknoT = teraz; rysujOkno(teraz); }
    const spi = jasno < .35 && (godz >= 22 || godz < 6) && teraz - obudzony > 9000;
    zzz.forEach((s, i) => { s.visible = spi && p > .9; if (!s.visible) return; const q = (teraz * .00035 + i / 3) % 1; s.position.set(14 + q * 6, 40 + Math.sin(q * 7) * 2, 38 + q * 18); s.scale.setScalar(3 + q * 5); s.material.opacity = Math.sin(q * Math.PI); });
    plansze.forEach(m => m.material.color.setScalar(mix(m.userData.n + (1 - m.userData.n) * .4 * swieci.value, 1, jasno)));
    ruchy = ruchy.filter(m => { const x = Math.min(1, (teraz - m.t) / m.czas); m.fn(x); if (x === 1 && m.koniec) m.koniec(); return x < 1; });
    const a = spokojnie ? 2.2 : teraz * .00042; samolot.position.set(40 + Math.cos(a) * 34, 38 + Math.sin(a) * 34, 80 + Math.sin(a * 3) * 2); samolot.rotation.set(0, 0, a + Math.PI / 2); samolot.rotateX(.22 + (samolot.userData.beczka || 0));
    if (!spokojnie && !zajete.robot) G.robot.position.z = OS.robot[2] + .8 + Math.sin(teraz * .002) * .8;
    if (!spokojnie && !zajete.dev) G.ramie.rotation.x = Math.sin(teraz * .013) * .035;
    if (!spokojnie && !zajete.kot) G.kot.rotation.z = Math.sin(teraz * .0009) * .05;
    kamera(); r.render(scena, kam);
    const kr1 = p > .93 && wjazdP === null; kropki.style.opacity = kr1 ? 1 : 0; kropki.style.visibility = kr1 ? 'visible' : 'hidden';
    if (p > .93) rzeczy.forEach(x => { if (!x.el) return; if (x.id === 'loty') rz.copy(samolot.position); else rz.set(...x.k); rz.project(kam); x.el.style.transform = `translate(${(rz.x + 1) / 2 * W}px,${(1 - rz.y) / 2 * H}px)`; });
  };
  const obudz = () => {};
  const widac = tak => { if (!gotowe) return; if (tak && !gra) { gra = true; ost = 0; if (!spokojnie) film.play().catch(() => {}); requestAnimationFrame(klatka); } else if (!tak && gra) { gra = false; film.pause(); } };
  addEventListener('resize', () => { if (gotowe) ustaw(); });
  return fetch(baza + 'pokoj.json').then(x => x.json()).then(d => { zbuduj(d); ustaw(); gotowe = true; return {postep: x => { p = x; }, widac, akcja: id => AKCJE[id] && AKCJE[id](), swiatlo, swieto, ustaw, pora, wjazd, wyjscie, pogoda: x => { pogoda = x; }, odrazu: () => { jasno = jasnoCel; zlota = zlotaCel; }}; });
};
