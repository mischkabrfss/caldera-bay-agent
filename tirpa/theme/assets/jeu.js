/* Les 12 coups de Tirpa : douze secondes, une pluie de friandises, trois récompenses. Chargé sur la page du jeu seulement.
   Rien n'est truqué : la même pluie pour tous, seul le score décide. Distances en largeurs de terrain, durées en secondes. */
window.TirpaJeu = (() => {
  const T = window.Tirpa, Chien = window.Chien, d = document.getElementById('jeu'), page = document.querySelector('[data-jeu-page]'), R = document.getElementById('lots').dataset;
  const $ = (s) => d.querySelector(s), $$ = (s) => [...d.querySelectorAll(s)];
  const terrain = $('[data-terrain]'), chien = $('.jeu__chien'), coups = $$('[data-horloge] rect'), total = $('[data-score]'), compte = $('[data-compte-a-rebours]');
  const DUREE = 12, VITE = 1, RAYON = .078, GX = .2, GY = .34, ESSAIS = +R.essais || 3;
  const FRIANDISES = [
    ['0 0 60 44', '#FFF1D6', 'M14 4a9 9 0 0 1 9 9v2h14v-2a9 9 0 1 1 14 7.5a9 9 0 1 1-14 10.5v-2H23v2a9 9 0 1 1-14-10.5A9 9 0 0 1 14 4Z', ''],
    ['0 0 60 60', '#E9A45A', 'M30 4 37 14 49 11 48 23 58 30 48 37 49 49 37 46 30 56 23 46 11 49 12 37 2 30 12 23 11 11 23 14Z', '<circle cx="30" cy="30" r="9" fill="#14171A" opacity=".22"/>'],
    ['0 0 60 60', '#FFD23F', 'M30 54C14 42 5 33 5 21A13 13 0 0 1 30 15 13 13 0 0 1 55 21C55 33 46 42 30 54Z', '<path d="M17 21a7 7 0 0 1 6-5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'],
  ];
  const borne = (v, a, b) => Math.min(b, Math.max(a, v)), pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
  const lot = (n) => T.lots.filter((l) => l.n <= n).at(-1);
  const nom = () => T.etat.prenom.trim() || 'NALA';

  /* Essais du jour et meilleur score, gardés dans le navigateur */
  const lis = () => { const e = T.range.lit('tirpa-jeu', 'localStorage'), ici = e?.du === R.debut, jour = T.jourParis(); return { du: R.debut, jour, mieux: ici ? e.mieux : 0, essais: ici && e.jour === jour ? e.essais : 0 }; };
  const ecris = (e) => T.range.ecrit('tirpa-jeu', e, 'localStorage');

  /* Sons fabriqués sur place : la cloche des douze coups, la friandise croquée, les gerbes */
  let son = T.range.lit('tirpa-jeu-son', 'localStorage') !== false, audio;
  const note = (f, l, volume, type = 'sine', quand = 0, vers = f) => {
    if (!son || !audio) return;
    const t = audio.currentTime + quand, o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(vers, t + l);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(volume, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + l);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + l + .02);
  };
  const cloche = (f, v) => [1, 2, 2.76, 5.4].forEach((r, i) => note(f * r, 1.3 / (i + 1), v / (i + 1)));
  const gerbe = (quand) => {
    if (!son || !audio) return;
    const n = audio.sampleRate * .7, b = audio.createBuffer(1, n, audio.sampleRate), c = b.getChannelData(0); for (let i = 0; i < n; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
    const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(), t = audio.currentTime + quand;
    s.buffer = b; f.type = 'lowpass'; f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(180, t + .6); g.gain.value = .3; s.connect(f).connect(g).connect(audio.destination); s.start(t);
  };

  let phase = 'repos', L = [], W, H, ySol, yBouche, large, temps, avant, coup, score, pos, vise, touche, sens, croque, minuteurs = [];
  const mesure = () => { W = terrain.clientWidth; H = terrain.clientHeight; large = chien.offsetWidth; const h = chien.offsetHeight; yBouche = chien.offsetTop + h * GY; ySol = chien.offsetTop + h * .95; };
  const place = () => { chien.style.transform = `translate3d(${(pos * W - large * (.5 + sens * GX)).toFixed(1)}px,0,0)`; };
  const tourne = (s) => { if (s !== sens) { sens = s; chien.dataset.dir = s; chien.dessine(); } };
  const montre = (ecran) => { $$('[data-ecran]').forEach((x) => (x.hidden = x.dataset.ecran !== ecran)); d.dataset.phase = ecran || 'jeu'; Chien.seul = chien; Chien.reprend(); };
  const crie = (texte, ms = 900) => { compte.textContent = T.insecable(`${texte}`); compte.animate({ opacity: [0, 1, 1, 0], transform: ['scale(.5)', 'scale(1.08)', 'scale(1)', 'scale(1.02)'], offset: [0, .18, .8, 1] }, { duration: ms, easing: 'cubic-bezier(.16,1,.3,1)' }); };

  /* La pluie : dix-huit ou dix-neuf friandises, l'une après l'autre, de plus en plus vite */
  const pluie = () => {
    const P = []; let x = .5, a = 1.5;
    while (a < DUREE - .12) {
      const pas = (.2 + Math.random() * .45) * (Math.random() < .5 ? -1 : 1);
      x = borne(x + pas < .1 || x + pas > .9 ? x - pas : x + pas, .1, .9);
      P.push({ x, a, duree: 2 - .6 * a / DUREE, forme: FRIANDISES[Math.floor(Math.random() * 3)], tour: (Math.random() - .5) * 260 }); a += .65 - .15 * a / DUREE;
    }
    return P;
  };
  const vide = () => { minuteurs.forEach(clearTimeout); minuteurs = []; L.forEach((f) => f.el?.remove()); L = []; };
  const image = (x) => {
    if (phase !== 'jeu') return;
    const dt = Math.min(.05, (x - avant) / 1000); avant = x; temps += dt;
    if (touche) vise = borne(vise + touche * 1.5 * dt, .05, .95);
    const v = borne((vise - pos) * 14, -VITE, VITE); pos += v * dt; croque = Math.max(0, croque - dt * 4.5);
    if (Math.abs(vise - pos) > .035) tourne(v > 0 ? 1 : -1);
    chien.jeu = { v: Math.abs(v) / VITE, croque }; place();
    for (const f of L) {
      const p = 1 + (temps - f.a) / f.duree; if (f.fini || p < 0) continue;
      if (!f.el) { f.el = document.createElement('i'); f.el.className = 'friandise'; f.el.innerHTML = `<svg viewBox="${f.forme[0]}"><path d="${f.forme[2]}" fill="${f.forme[1]}"/>${f.forme[3]}</svg>`; terrain.append(f.el); }
      const y = -.08 * H + (yBouche + .08 * H) * p;
      if (p > .95 && p < 1.08 && Math.abs(f.x - pos) < RAYON) { f.fini = true; f.el.remove(); attrape(f.x * W, y); } else if (y > ySol) { f.fini = true; f.el.animate({ opacity: [1, 0] }, { duration: 260 }).onfinish = () => f.el.remove(); }
      f.el.style.transform = `translate3d(${(f.x * W).toFixed(1)}px,${Math.min(y, ySol).toFixed(1)}px,0) rotate(${(f.tour * p).toFixed(0)}deg)`;
    }
    if (temps >= coup + 1) { coup++; coups[coup % 12]?.classList.add('sonne'); cloche(coup === 12 ? 294 : 440, coup === 12 ? .2 : .1); }
    if (temps >= DUREE) fin(); else requestAnimationFrame(image);
  };
  const attrape = (x, y) => {
    score++; croque = 1; total.textContent = score;
    note(520 + score * 34, .09, .07, 'square', 0, 240); note(620 + score * 44, .16, .12, 'triangle', .05);
    const l = T.lots.find((q) => q.n === score); if (l) { crie(l.gain, 1100); [0, 4, 7, 12].forEach((n, i) => note(523 * 2 ** (n / 12), .3, .12, 'triangle', .1 + i * .07)); }
    if (T.immobile()) return;
    total.animate({ transform: ['scale(1.45)', 'none'] }, { duration: 260 });
    for (let i = 0; i < 6; i++) { const m = document.createElement('i'), a = i * 1.05 + Math.random(); m.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:9px;height:9px;border-radius:3px;background:${['#FFF1D6', '#E9A45A', '#FFD23F'][i % 3]}`; terrain.append(m); m.animate({ transform: ['none', `translate(${Math.cos(a) * W * .11}px,${Math.sin(a) * W * .11 - 20}px) rotate(200deg)`], opacity: [1, 0] }, { duration: 420, easing: 'ease-out' }).onfinish = () => m.remove(); }
  };

  /* Le bouquet final */
  const bouquet = (n) => {
    if (T.immobile()) return;
    const toile = $('canvas'), q = Math.min(devicePixelRatio, 1.5), l = toile.width = d.clientWidth * q, h = toile.height = d.clientHeight * q, c = toile.getContext('2d'), B = [], C = ['#FF6A1A', '#D9F24A', '#EB2D83', '#FFD23F', '#8ED6F5', '#FFF1D6'], t0 = performance.now(); let hier = t0, tirs = 0;
    c.lineCap = 'round'; c.lineWidth = 4.5 * q;
    const peint = (x) => {
      const dt = Math.min(.05, (x - hier) / 1000); hier = x; c.clearRect(0, 0, l, h); if (!d.open || phase !== 'fin') return;
      while (tirs < n && x - t0 > tirs * 430) { const bx = l * (.12 + Math.random() * .76), by = h * (.1 + Math.random() * .42), f = Math.min(l, h) * (.5 + Math.random() * .45); for (let i = 0; i < 30; i++) { const a = i * Math.PI / 15, r = f * (i % 2 ? .62 : 1); B.push({ x: bx, y: by, vx: Math.cos(a) * r, vy: Math.sin(a) * r, v: 1, c: C[(tirs + i % 2 * 2) % 6] }); } tirs++; }
      for (const p of B) { if (p.v <= 0) continue; p.v -= dt * .85; p.vx *= 1 - 1.9 * dt; p.vy = p.vy * (1 - 1.9 * dt) + 190 * q * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = borne(p.v * 1.6, 0, 1); c.strokeStyle = p.c; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .07, p.y - p.vy * .07); c.stroke(); }
      if (tirs < n || B.some((p) => p.v > 0)) requestAnimationFrame(peint);
    };
    requestAnimationFrame(peint); for (let i = 0; i < n; i++) gerbe(i * .43);
  };

  /* Le départ est sur la page : essais du jour, meilleur score */
  const peint = () => {
    const P = (s) => page.querySelector(s), e = lis(), reste = ESSAIS - e.essais, gagne = lot(e.mieux), m = gagne || T.lots[0], p = P('[data-jeu-prend]');
    P('[data-ouvre-jeu]').disabled = reste < 1; P('[data-jeu-dit]').textContent = reste < 1 ? 'À demain pour rejouer' : e.essais ? 'Rejouer' : 'Jouer';
    P('[data-jeu-note]').textContent = T.insecable(e.mieux ? `Meilleur score : ${pluriel(e.mieux, 'friandise')}. ${reste > 0 ? pluriel(reste, 'essai') + ' aujourd’hui.' : ''}` : `${pluriel(reste, 'essai')} par jour.`);
    p.className = gagne ? 'bouton bouton--clair' : 'lien'; p.textContent = T.insecable(gagne ? `Prendre mes ${m.p} %` : `Prendre ${m.p} % sans jouer`); p.dataset.jeuPrend = m.n;
  };
  const joue = () => {
    const e = lis(); if (e.essais >= ESSAIS) { d.close(); return peint(); }
    if (!d.open) { document.documentElement.dataset.jeu = ''; T.ouvre('jeu'); }
    ecris({ ...e, essais: e.essais + 1 }); vide(); montre(); phase = 'compte'; score = coup = 0; croque = touche = 0; temps = 0; pos = vise = .5; total.textContent = 0; coups.forEach((c) => c.classList.remove('sonne'));
    try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {}
    mesure(); sens = 0; tourne(1); chien.jeu = {}; place(); terrain.focus({ preventScroll: true }); T.trace('tirpa_jeu');
    [3, 2, 1].forEach((n, i) => minuteurs.push(setTimeout(() => { crie(n, 620); note(330, .16, .12, 'triangle'); }, 80 + i * 620)));
    minuteurs.push(setTimeout(() => { L = pluie(); phase = 'jeu'; avant = performance.now(); requestAnimationFrame(image); }, 1960));
  };
  const fin = () => {
    phase = 'fin'; const e = lis(), gagne = lot(score), avantage = e.mieux > score, mieux = Math.max(score, e.mieux), m = lot(mieux), suivant = T.lots.find((l) => l.n > score), reste = ESSAIS - e.essais, prend = $('[data-ecran=fin] [data-jeu-prend]'), encore = $('[data-jeu-encore]');
    ecris({ ...e, mieux }); L.forEach((f) => f.el?.remove()); chien.jeu = { joie: 1 };
    const h = $('[data-jeu-bilan]'), n = document.createElement('span'); n.className = 'nom'; n.textContent = nom(); h.replaceChildren(gagne ? 'Bien joué, ' : 'Presque, ', n, '\u00a0!');
    $('[data-jeu-gain]').textContent = gagne?.gain || ''; $('[data-jeu-gain]').hidden = !gagne;
    $('[data-jeu-phrase]').textContent = T.insecable(`${pluriel(score, 'friandise')} en douze coups. ${suivant ? `Encore ${suivant.n - score} et c’était ${suivant.p} %.` : 'C’est le maximum.'}`);
    const l = m || (reste < 1 ? T.lots[0] : null); prend.hidden = !l; if (l) { prend.dataset.jeuPrend = l.n; prend.textContent = T.insecable(m ? `Prendre mes ${l.p} %` : `Prendre ${l.p} % quand même`); }
    encore.hidden = reste < 1 || !suivant; encore.textContent = T.insecable(`Rejouer (${pluriel(reste, 'essai')})`);
    $('[data-jeu-rappel]').textContent = T.insecable(`${avantage && m ? `Votre meilleur score reste ${pluriel(e.mieux, 'friandise')} : ${m.gain}. ` : ''}Dès ${R.des} € d’achat. Le Pack Balade suffit.`);
    montre('fin'); sens = 0; pos = vise = .5; tourne(1); place(); h.focus({ preventScroll: true }); bouquet(gagne ? 5 + T.lots.indexOf(gagne) * 3 : 3); T.trace('tirpa_jeu_fini', { friandises: score });
  };
  const prend = async (b) => {
    const l = T.lots.find((x) => x.n === +b.dataset.jeuPrend); if (!l || b.getAttribute('aria-busy')) return;
    b.setAttribute('aria-busy', 'true'); const applique = await T.poseCode(l.code).catch(() => false); b.removeAttribute('aria-busy'); d.close();
    if (applique || +document.querySelector('t-panier [data-panier-corps]')?.dataset.nombre) T.ouvre('panier'); else location.assign(`${R.fiche}?formule=pack`);
  };

  d.addEventListener('click', (e) => {
    const p = e.target.closest('[data-jeu-prend]'), s = e.target.closest('[data-jeu-son]');
    if (e.target.closest('[data-jeu-encore]')) joue(); else if (p) prend(p); else if (s) { son = !son; s.setAttribute('aria-pressed', son); T.range.ecrit('tirpa-jeu-son', son, 'localStorage'); if (audio) audio[son ? 'resume' : 'suspend'](); }
  });
  page.addEventListener('click', (e) => { const p = e.target.closest('[data-jeu-prend]'); if (p) prend(p); });
  page.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('[data-champ=prenom]')) { e.preventDefault(); joue(); } });
  const suit = (e) => { if (phase === 'jeu' || phase === 'compte') { const r = terrain.getBoundingClientRect(); touche = 0; vise = borne((e.clientX - r.left) / r.width, .05, .95); } };
  d.addEventListener('pointerdown', suit); d.addEventListener('pointermove', suit);
  d.addEventListener('keydown', (e) => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s && phase === 'jeu') { e.preventDefault(); touche = s; } });
  d.addEventListener('keyup', (e) => { if (/Arrow(Left|Right)/.test(e.key)) touche = 0; });
  d.addEventListener('close', () => { delete document.documentElement.dataset.jeu; vide(); phase = 'repos'; Chien.seul = null; Chien.reprend(); audio?.suspend(); peint(); });
  addEventListener('resize', () => { if (d.open) { mesure(); place(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) audio?.suspend(); else { avant = performance.now(); if (d.open && son) audio?.resume(); } });
  $('[data-jeu-son]').setAttribute('aria-pressed', son);
  peint(); return joue;
})();
