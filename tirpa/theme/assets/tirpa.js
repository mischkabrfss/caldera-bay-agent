/* Tirpa. Un seul script : prénom en direct, couleurs, laisse, carrousels, tailles, offres, fiche produit, panier. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const COULEURS = ['orange', 'noir', 'rouge', 'rose', 'turquoise', 'kaki'];
  const page = document.documentElement, calme = matchMedia('(prefers-reduced-motion: reduce)');
  const Chien = window.Chien || { actualise() {}, reprend() {} };
  const immobile = () => calme.matches || 'fige' in page.dataset;
  const attends = (ms) => new Promise((r) => setTimeout(r, ms));
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const pente = (t, a, b) => { const x = borne((t - a) / (b - a)); return x * x * (3 - 2 * x); };
  const racine = (window.Shopify?.routes?.root || '/');
  const VISUELS = JSON.parse($('#visuels')?.textContent || '{}');
  const range = { lit: (c, ou = 'sessionStorage') => { try { return JSON.parse(window[ou].getItem(c)); } catch { return null; } }, ecrit: (c, v, ou = 'sessionStorage') => { try { window[ou].setItem(c, JSON.stringify(v)); } catch {} } };
  const trace = (nom, donnees = {}) => { try { window.Shopify?.analytics?.publish?.(nom, donnees); } catch {} };
  const prix = (c) => (c / 100).toLocaleString('fr-FR', { style: 'currency', currency: window.Shopify?.currency?.active || 'EUR', minimumFractionDigits: c % 100 ? 2 : 0 });
  const insecable = (t) => t.replace(/ (?=[:;?!€%»])/g, '\u00a0');
  const jourParis = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(new Date());

  /* Messages : lus par les lecteurs d'écran, et affichés quand ils comptent pour tous */
  const annonce = (texte, visible) => {
    texte = insecable(texte);
    const hote = $$('dialog[open]').at(-1) || document.body;
    let s = $(':scope > [role=status]', hote);
    if (!s) { s = document.createElement('div'); s.className = 'cache'; s.setAttribute('role', 'status'); hote.append(s); }
    s.textContent = ''; setTimeout(() => (s.textContent = texte), 60);
    if (!visible) return;
    $$('.mot').forEach((x) => x.remove());
    const m = document.createElement('p'); m.className = 'mot'; m.setAttribute('aria-hidden', 'true'); m.textContent = texte; hote.append(m); setTimeout(() => m.remove(), 5200);
  };
  const fete = () => {
    if (immobile()) return;
    const z = document.createElement('div'), C = ['var(--harnais)', 'var(--monde)', 'var(--encre)', 'var(--creme)'], a = (min, max) => min + Math.random() * (max - min);
    z.className = 'fete'; z.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 44; i++) { const e = document.createElement('i'); e.style.cssText = `--x:${a(0, 100)}%;--c:${C[i % 4]};--d:${a(-120, 120)}px;--t:${a(1.5, 2.8)}s;--r:${a(-700, 700)}deg;animation-delay:${a(0, .4)}s`; z.append(e); }
    ($$('dialog[open]').at(-1) || document.body).append(z); setTimeout(() => z.remove(), 3400);
  };

  /* Ce que le client a choisi : gardé 30 jours dans son navigateur, sauf le numéro, oublié à la fin de la visite */
  const nettoie = (t) => t.normalize('NFC').replace(/[’‘`´]/g, "'").replace(/[‐‑–—]/g, '-').replace(/[^\p{Script=Latin}0-9 '\-]/gu, '').replace(/^[\s'\-]+/, '').replace(/\s{2,}/g, ' ').toLocaleUpperCase('fr').slice(0, 12);
  const nettoieTel = (t) => t.replace(/[^\d+ .]/g, '').slice(0, 17);
  const telBon = (t) => { const n = t.replace(/\D/g, ''); return /^\s*0[1-9]/.test(t) ? n.length === 10 : n.length > 7 && n.length < 16; };
  const params = new URLSearchParams(location.search);
  const garde30 = range.lit('tirpa', 'localStorage');
  const etat = Object.assign({ prenom: '', couleur: 'orange', formule: '', taille: '', code: '', des: 0, gain: '', au: '' }, Date.now() - (garde30?.quand || 0) < 2592e6 ? garde30 : null, { tel: range.lit('tirpa-tel') || '' });
  if (etat.au && jourParis() > etat.au) Object.assign(etat, { code: '', des: 0, gain: '', au: '' });
  if (params.get('prenom')) etat.prenom = nettoie(params.get('prenom')).trim();
  if (COULEURS.includes((params.get('couleur') || '').toLowerCase())) etat.couleur = params.get('couleur').toLowerCase();
  if (!COULEURS.includes(etat.couleur)) etat.couleur = 'orange';
  if (params.get('formule')) etat.formule = params.get('formule').toLowerCase().includes('pack') ? 'pack' : 'harnais';
  if (params.get('taille')) etat.taille = params.get('taille').toUpperCase().slice(0, 4);
  const garde = () => { const { tel, ...reste } = etat; range.ecrit('tirpa', { ...reste, quand: Date.now() }, 'localStorage'); range.ecrit('tirpa-tel', tel); peintChemin(); };
  /* Le chemin : une étape faite reçoit sa coche */
  const peintChemin = () => $$('.chemin li').forEach((li) => li.classList.toggle('fait', !!{ prenom: etat.prenom.trim(), taille: etat.taille, jeu: lots.some((l) => l.code === etat.code) }[li.dataset.etape]));

  const ajuste = (t) => {
    const base = +t.dataset.base, max = +t.dataset.max;
    t.style.fontSize = base + 'px';
    const l = t.getComputedTextLength();
    if (l > max) t.style.fontSize = Math.floor(base * max / l) + 'px';
  };
  const ecrit = (t, texte) => { if (t.textContent !== texte) t.textContent = texte; ajuste(t); };
  const peintTextes = (zone = document) => {
    const nom = etat.prenom.trim() || 'NALA';
    $$('[data-plaque]', zone).forEach((t) => ecrit(t, t.dataset.plaque === 'prenom' ? nom : t.dataset.plaque === 'tel' ? etat.tel || '06 39 98 12 34' : t.textContent));
    $$('[data-prenom]', zone).forEach((x) => { if (x.textContent !== nom) x.textContent = nom; });
    if (Chien.prenom !== nom) { Chien.prenom = nom; Chien.actualise(); }
    $$('[data-champ=prenom]', zone).forEach((c) => {
      if (c !== document.activeElement && c.value !== etat.prenom) c.value = etat.prenom;
      const n = c.parentNode.querySelector('[data-compte]'); if (n) n.textContent = c.value.length; c.style.setProperty('--n', Math.max(c.value.length, 5));
    });
    $$('[data-champ=tel]', zone).forEach((c) => { if (c !== document.activeElement && c.value !== etat.tel) c.value = etat.tel; });
  };

  /* La couleur du harnais habille toute la page */
  const adresses = (img, c) => {
    const perso = (img.dataset.perso || '').split('|')[COULEURS.indexOf(c)];
    const change = (s) => s.replace(/\S*\/([a-z-]+\d?)-(?:orange|noir|rouge|rose|turquoise|kaki)(-[sm])?\.webp\S*/g, (tout, type, petit = '') => VISUELS[`${type}-${c}${petit}`] || tout);
    return perso ? [perso, ''] : [change(img.dataset.origine ||= img.getAttribute('src')), change(img.dataset.origines ||= img.srcset)];
  };
  const precharge = (img, c) => { const [src, srcset] = adresses(img, c), n = new Image(); n.sizes = img.sizes; n.srcset = srcset; n.src = src; return n.decode().catch(() => {}); };
  const coche = (zone = document) => $$('[data-champ=couleur]', zone).forEach((r) => {
    r.checked = r.value.toLowerCase() === etat.couleur;
    if (r.checked) { const n = r.closest('fieldset')?.querySelector('[data-couleur-nom]'); if (n) n.textContent = r.value; }
  });
  const peintCouleur = (zone = document, direct) => {
    const c = etat.couleur;
    if (zone === document) {
      page.dataset.monde = c; Chien.couleur = c; Chien.actualise();
      $('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(page).getPropertyValue('--monde').trim());
      $$('[data-serie]').forEach((s) => (s.hidden = s.dataset.serie !== c)); $$('t-meute').forEach((m) => m.reprend?.());
    }
    coche(zone);
    $$('img[data-colore]', zone).forEach((img) => {
      const [src, srcset] = adresses(img, c);
      if (img.getAttribute('src') === src) return;
      const pose = () => { if (etat.couleur === c) { img.srcset = srcset; img.src = src; } };
      if (direct || !img.complete || !img.currentSrc) pose(); else precharge(img, c).then(pose);
    });
  };
  const visible = (x) => { const r = x.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth; };
  // Pendant l'animation, la page ne reçoit plus les clics : un appui la coupe et le clic va à l'élément visé
  let passage;
  addEventListener('pointerdown', () => passage?.skipTransition(), true);
  addEventListener('click', (e) => { if (e.target === page) document.elementFromPoint(e.clientX, e.clientY)?.closest('a,button,input,label,summary')?.click(); });
  const changeMonde = async (depuis) => {
    const c = etat.couleur; coche(); garde(); document.dispatchEvent(new Event('tirpa:couleur'));
    if (!document.startViewTransition || immobile()) return peintCouleur();
    const vues = $$('img[data-colore]').filter(visible);
    await Promise.race([Promise.all(vues.map((i) => precharge(i, c))), attends(380)]);
    if (etat.couleur !== c) return;
    const b = (depuis.closest('label') || depuis).getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    passage = document.startViewTransition(() => { peintCouleur(document, true); return Promise.race([Promise.all(vues.map((i) => i.decode().catch(() => {}))), attends(160)]); });
    passage.ready.then(() => page.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 720, easing: 'cubic-bezier(.4,.1,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  };

  document.addEventListener('input', (e) => {
    const c = e.target, type = c.dataset?.champ;
    if (type === 'prenom' && !e.isComposing) {
      const v = nettoie(c.value), p = c.selectionStart;
      if (v !== c.value) { c.value = v; c.setSelectionRange(p, p); }
      if (!etat.prenom && v) trace('tirpa_prenom');
      etat.prenom = v; $('t-hero')?.arrete(); peintTextes(); garde(); efface(c);
    } else if (type === 'tel') { const v = nettoieTel(c.value); if (v !== c.value) c.value = v; etat.tel = v.trim(); peintTextes(); garde(); efface(c); }
    else if (c.matches?.('[data-tour]')) trouve(c);
    else if (c.matches?.('[data-race]')) race(c);
  });
  document.addEventListener('change', (e) => { if (e.target.dataset?.champ === 'couleur') { etat.couleur = e.target.value.toLowerCase(); changeMonde(e.target); } });

  /* Arrêter ou relancer tout ce qui bouge */
  const fige = (oui) => {
    page.toggleAttribute('data-fige', oui); range.ecrit('tirpa-fige', oui);
    const texte = oui ? 'Relancer les animations' : 'Arrêter les animations';
    $$('[data-fige-bouton]').forEach((b) => { ($('.cache', b) || b).textContent = texte; if (b.title) b.title = texte; });
    if (!oui) Chien.reprend();
    document.dispatchEvent(new Event('tirpa:fige'));
  };
  document.addEventListener('click', (e) => { if (e.target.closest('[data-fige-bouton]')) fige(!('fige' in page.dataset)); });

  /* Erreurs de saisie */
  const saisie = (groupe) => $('[data-option]:not([disabled]),[data-champ]:not([disabled])', groupe);
  const erreur = (groupe, texte) => {
    const p = $('[data-erreur]', groupe); if (!p) return;
    p.textContent = insecable(texte); p.hidden = false;
    const champ = saisie(groupe); champ?.setAttribute('aria-invalid', 'true');
  };
  const efface = (c) => { const g = c.closest?.('[data-groupe]'), p = g && $('[data-erreur]', g); if (p) { p.hidden = true; $$('[aria-invalid]', g).forEach((x) => x.removeAttribute('aria-invalid')); } };

  /* Trouver la taille : la race donne un ordre de grandeur, le mètre ruban décide */
  const lesTailles = (aide) => aide.dataset.tailles.split(';').filter(Boolean).map((l) => { const [nom, a, b] = l.split(':'); return { nom, a: +a, b: +b }; });
  const simple = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
  const prendsTaille = (nom) => { const r = $$('input[name=option-taille]').find((x) => x.value === nom && !x.disabled); if (r && !r.checked) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } };
  const conseille = (aide, texte, noms = [], mesure) => {
    const s = $('[data-suite]', aide), n = noms.length === 1 ? noms[0] : '';
    $('[data-reponse]', aide).textContent = insecable(texte);
    $$('[data-taille-de]').forEach((x) => x.classList.toggle('choisi', noms.includes(x.dataset.tailleDe)));
    if (s.dataset.lien) { s.href = s.dataset.lien + (n ? `?taille=${encodeURIComponent(n)}` : ''); s.textContent = n ? `Choisir son harnais en ${n}` : 'Choisir son harnais'; }
    else { s.hidden = !n || mesure; s.textContent = `Prendre le ${n}`; s.dataset.taille = n; }
  };
  const race = (champ) => {
    const aide = champ.closest('[data-aide]'), T = lesTailles(aide), o = $$('option', $('datalist', aide)).find((x) => simple(x.value) === simple(champ.value));
    if (!o) return conseille(aide, '');
    const noms = o.dataset.taille.split(' ou ').map((x) => x.trim()).filter((x) => T.some((t) => t.nom === x));
    if (!noms.length) return conseille(aide, `${o.value} : souvent trop petit pour ce modèle. Mesurez-le, notre ${T[0].nom} commence à ${T[0].a} cm.`);
    conseille(aide, `${o.value} : souvent en ${noms.join(' ou ')}. Son tour de poitrine tranche, mesurez-le.`, noms);
  };
  const trouve = (champ) => {
    const aide = champ.closest('[data-aide]'), n = parseFloat(champ.value.replace(',', '.')), T = lesTailles(aide);
    if (!(n >= 20)) return conseille(aide, '');
    if (n < T[0].a) return conseille(aide, `Trop petit pour ce modèle : notre ${T[0].nom} commence à ${T[0].a} cm.`);
    if (n > T.at(-1).b) return conseille(aide, `Trop grand pour ce modèle : notre ${T.at(-1).nom} s’arrête à ${T.at(-1).b} cm.`);
    const ok = T.filter((t) => n >= t.a && n <= t.b), marge = (t) => Math.min(n - t.a, t.b - n);
    const t = ok.length ? ok.reduce((m, x) => (marge(x) >= marge(m) ? x : m)) : T.find((x) => x.a > n);
    conseille(aide, `Prenez la taille ${t.nom}, de ${t.a} à ${t.b} cm.`, [t.nom], true);
    etat.taille = t.nom; garde(); prendsTaille(t.nom);
  };
  document.addEventListener('click', (e) => { const b = e.target.closest('button[data-suite]'); if (b) prendsTaille(b.dataset.taille); });

  /* Volets, menus, cookies */
  const ouvre = (id) => { const d = document.getElementById(id); if (d && !d.open) { d.showModal(); peintTextes(d); } };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ouvre],[data-ferme],[data-deplie],[data-panier],dialog a[href]');
    if (e.target.matches('dialog:not(.jeu)')) return e.target.close();
    if (!b) return;
    if (b.dataset.ouvre) ouvre(b.dataset.ouvre);
    else if ('ferme' in b.dataset) b.closest('dialog').close();
    else if ('deplie' in b.dataset) {
      const v = document.getElementById(b.getAttribute('aria-controls')), o = v.hidden;
      v.hidden = !o; b.setAttribute('aria-expanded', o); if (o) $('input', v)?.focus({ preventScroll: true });
    } else if ('panier' in b.dataset) { if ($('t-panier') && !document.body.matches('.page-cart') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); ouvre('panier'); } }
    else if (b.closest('#menu')) b.closest('dialog').close();
  });
  const cookies = $('[data-cookies]');
  if (cookies) {
    cookies.addEventListener('click', () => window.privacyBanner?.showPreferences());
    let essais = 0; const guette = setInterval(() => { if (window.privacyBanner) cookies.hidden = false; if (window.privacyBanner || ++essais > 12) clearInterval(guette); }, 700);
  }

  /* Haut de page : la laisse tire le mot, casse, puis pend, détendue, au poitrail */
  customElements.define('t-hero', class extends HTMLElement {
    connectedCallback() {
      this.cadre = $('.hero__cadre', this); this.vue = $('.hero__scene .vue', this); this.mot = $('[data-tire]', this);
      this.tendue = $$('.laisse--tendue path', this); this.souple = $$('.laisse--souple path', this);
      if (!this.vue || !this.cadre) return;
      this.dos = this.repere(42.8, 26.1); this.poitrail = this.repere(74, 48.9);
      this.img = $('img', this.vue);
      this.taille = new ResizeObserver(() => { if (!this.classList.contains('joue')) this.pend(1); });
      const pret = Promise.all([document.fonts.ready, this.img.decode().catch(() => {})]);
      pret.then(() => { this.taille.observe(this.cadre); if (immobile() || scrollY > innerHeight * .6) this.pend(1); else this.joue(); });
    }
    disconnectedCallback() { this.taille?.disconnect(); this.arrete(); }
    repere(x, y) { const i = document.createElement('i'); i.style.cssText = `position:absolute;left:${x}%;top:${y}%`; this.vue.append(i); return i; }
    point(el) { const c = this.cadre.getBoundingClientRect(), r = el.getBoundingClientRect(); return [r.left - c.left, r.top - c.top]; }
    trace(chemins, d) { chemins.forEach((p) => p.setAttribute('d', d)); }
    pend(k) {
      const [x, y] = this.point(this.poitrail), c = this.cadre.getBoundingClientRect(), bord = document.documentElement.clientWidth - c.left + 24, l = bord - x, creux = Math.max(46, l * .34);
      this.trace(this.souple, `M${x} ${y}C${x + l * .12} ${y + creux} ${x + l * .62} ${y + creux * 1.15} ${bord} ${y - l * .1}`);
      const L = this.souple[0].getTotalLength();
      this.souple.forEach((p) => { p.style.strokeDasharray = k < 1 ? `${L} ${L}` : ''; p.style.strokeDashoffset = k < 1 ? -L * (1 - k) : ''; });
    }
    joue() {
      this.classList.add('joue');
      const debut = performance.now(), large = innerWidth >= 990;
      const image = (maintenant) => {
        const t = (maintenant - debut) / 2500;
        const [x, y] = this.point(this.dos);
        let a;
        if (large) { const m = this.mot.getBoundingClientRect(), c = this.cadre.getBoundingClientRect(); a = [m.right - c.left - m.height * .06, m.top - c.top + m.height * .52]; }
        else a = [-40, y - innerWidth * .1];
        if (t < .56) {
          const mou = (1 - pente(t, .02, .16)) * 70, k = pente(t, 0, .1);
          this.trace(this.tendue, `M${x} ${y}Q${(x + a[0]) / 2} ${(y + a[1]) / 2 + mou * 2} ${a[0]} ${a[1]}`);
          const L = this.tendue[0].getTotalLength(); this.tendue.forEach((p) => { p.style.strokeDasharray = `${L} ${L}`; p.style.strokeDashoffset = L * (1 - k); });
        } else if (t < .7) {
          const k = pente(t, .56, .7), bx = x + (a[0] - x) * k, by = y + (a[1] - y) * k + Math.sin(k * 3.14) * 90;
          this.tendue.forEach((p) => { p.style.strokeDasharray = ''; p.style.strokeDashoffset = ''; p.style.opacity = 1 - pente(t, .6, .7); });
          this.trace(this.tendue, `M${bx} ${by}Q${(bx + a[0]) / 2} ${(by + a[1]) / 2 - 80 * (1 - k)} ${a[0]} ${a[1]}`);
        } else this.trace(this.tendue, '');
        if (t > .6) this.pend(pente(t, .62, 1));
        if (t < 1) this.boucle = requestAnimationFrame(image); else { this.classList.remove('joue'); this.pend(1); }
      };
      this.boucle = requestAnimationFrame(image);
      if (!etat.prenom) { const p = $('[data-plaque]', this.vue); this.minuteurs = [['OSLO', 1900], ['RUBY', 3200], ['NALA', 4500]].map(([n, ms]) => setTimeout(() => ecrit(p, n), ms)); }
    }
    arrete() { this.minuteurs?.forEach(clearTimeout); this.minuteurs = null; }
  });

  /* Carrousels : flèches, fil qui avance, et la souris qui attrape la bande */
  const carrousel = (hote, avance) => {
    const fil = $('[data-fil] i', hote), fleches = $$('[data-pas]', hote), piste = () => $('.defile__piste:not([hidden])', hote);
    const dit = () => {
      const p = piste(); if (!p) return;
      const reste = p.scrollWidth - p.clientWidth;
      if (fil) fil.style.transform = `scaleX(${reste > 4 ? borne((p.scrollLeft + p.clientWidth) / p.scrollWidth, .06) : 1})`;
      const bouts = hote.actif ? [hote.actif === hote.clips[0], hote.actif === hote.clips.at(-1)] : [p.scrollLeft < 4, p.scrollLeft > reste - 4];
      fleches.forEach((f) => f.setAttribute('aria-disabled', bouts[+f.dataset.pas < 0 ? 0 : 1]));
    };
    const glisse = (p, left) => p.scrollTo({ left, behavior: immobile() ? 'instant' : 'smooth' });
    hote.addEventListener('click', (e) => {
      const b = e.target.closest('[data-pas]'); if (!b) return;
      if (avance) return avance(+b.dataset.pas);
      const p = piste(), pas = p.children[1] ? p.children[1].offsetLeft - p.children[0].offsetLeft : p.clientWidth;
      glisse(p, p.scrollLeft + b.dataset.pas * pas * Math.max(1, Math.floor(p.clientWidth / pas / 2)));
    });
    $$('.defile__piste', hote).forEach((p) => {
      let x, depart, bouge = false;
      p.addEventListener('scroll', dit, { passive: true });
      p.addEventListener('dragstart', (e) => e.preventDefault());
      p.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && !e.button && !e.target.closest('button')) { x = e.clientX; depart = p.scrollLeft; bouge = false; } });
      p.addEventListener('pointermove', (e) => {
        if (x === undefined) return;
        if (!bouge && Math.abs(e.clientX - x) > 6) { bouge = true; p.classList.add('tire'); p.setPointerCapture(e.pointerId); }
        if (bouge) p.scrollLeft = depart + x - e.clientX;
      });
      const lache = () => {
        x = undefined; if (!bouge) return;
        const marge = parseFloat(getComputedStyle(p).scrollPaddingLeft) || 0, C = [...p.children].map((c) => c.offsetLeft - marge);
        glisse(p, C.reduce((m, c) => (Math.abs(c - p.scrollLeft) < Math.abs(m - p.scrollLeft) ? c : m), C[0])); setTimeout(() => { p.classList.remove('tire'); bouge = false; }, 460);
      };
      p.addEventListener('pointerup', lache); p.addEventListener('pointercancel', lache);
      p.addEventListener('click', (e) => { if (bouge) { e.preventDefault(); e.stopPropagation(); } }, true);
    });
    dit(); return dit;
  };
  customElements.define('t-meute', class extends HTMLElement {
    connectedCallback() { this.dit = carrousel(this); }
    reprend() { $$('.defile__piste', this).forEach((p) => (p.scrollLeft = 0)); this.dit?.(); }
  });

  /* Vidéos : une seule joue à la fois, sans le son tant qu'on ne le demande pas */
  customElements.define('t-videos', class extends HTMLElement {
    connectedCallback() {
      this.piste = $('.defile__piste', this); this.son = false; this.actif = null;
      this.auto = !immobile() && !navigator.connection?.saveData;
      this.dit = carrousel(this, (pas) => this.va(this.clips.indexOf(this.actif || this.clips[0]) + pas));
      this.addEventListener('click', (e) => {
        const clip = e.target.closest('.clip');
        if (e.target.closest('.clip__son')) { this.son = !(this.son && clip === this.actif && !$('video', clip).muted); this.active(clip); return this.lit(clip); }
        if (e.target.closest('.clip__lecture')) {
          if (clip === this.actif && clip.classList.contains('joue')) { this.auto = false; $('video', clip).pause(); } else { this.active(clip); this.lit(clip); }
        }
      });
      this.clips.forEach((clip) => {
        const v = $('video', clip), fil = $('.clip__fil i', clip);
        v.addEventListener('play', () => clip.classList.add('joue')); v.addEventListener('pause', () => clip.classList.remove('joue'));
        v.addEventListener('timeupdate', () => (fil.style.transform = `scaleX(${v.currentTime / (v.duration || 1)})`));
        v.addEventListener('error', () => { if (!v.currentSrc || v.networkState === 3) clip.classList.add('casse'); }, true);
      });
      let attente; this.piste.addEventListener('scroll', () => { clearTimeout(attente); attente = setTimeout(() => this.proche(), 120); }, { passive: true });
      this.guette = new IntersectionObserver(([x]) => { this.visible = x.isIntersecting; if (this.visible) this.proche(); else this.clips.forEach((c) => $('video', c).pause()); }, { threshold: .45 });
      this.guette.observe(this.piste);
      document.addEventListener('tirpa:fige', this.arret = () => { this.auto = !immobile(); if (immobile()) this.clips.forEach((c) => $('video', c).pause()); else if (this.visible) this.proche(); });
    }
    get clips() { return $$('.clip:not([hidden])', this); }
    disconnectedCallback() { this.guette?.disconnect(); document.removeEventListener('tirpa:fige', this.arret); }
    proche() {
      const p = this.piste.getBoundingClientRect(), mobile = innerWidth < 750, repere = mobile ? p.left + p.width / 2 : p.left + parseFloat(getComputedStyle(this.piste).scrollPaddingLeft || 0);
      const fin = this.piste.scrollLeft + p.width >= this.piste.scrollWidth - 4;
      const place = (c) => { const r = c.getBoundingClientRect(); return Math.abs((mobile ? r.left + r.width / 2 : r.left) - repere); };
      const vise = this.vise && Math.abs(this.vise.getBoundingClientRect().right - p.right) < p.width && (fin || place(this.vise) < 8) ? this.vise : null; this.vise = null;
      this.active(vise || this.clips.reduce((m, c) => (place(c) < place(m) ? c : m)));
      if (this.auto && this.visible) this.lit(this.actif);
    }
    va(i) { const c = this.clips[borne(i, 0, this.clips.length - 1)]; this.vise = c; const m = innerWidth < 750 ? (this.piste.clientWidth - c.offsetWidth) / 2 : parseFloat(getComputedStyle(this.piste).scrollPaddingLeft) || 0; this.piste.scrollTo({ left: c.offsetLeft - m, behavior: immobile() ? 'instant' : 'smooth' }); clearTimeout(this.secours); this.secours = setTimeout(() => this.vise && this.proche(), 500); }
    active(clip) { this.actif = clip; this.clips.forEach((c) => { c.classList.toggle('actif', c === clip); if (c !== clip) $('video', c).pause(); }); this.dit?.(); }
    lit(clip) {
      const v = $('video', clip); v.muted = !this.son; $$('.clip.joue video').forEach((x) => x !== v && x.pause());
      $$('.clip__son', this).forEach((b) => b.setAttribute('aria-pressed', this.son && b.closest('.clip') === clip));
      v.play().catch(() => { v.muted = true; this.son = false; $('.clip__son', clip).setAttribute('aria-pressed', false); v.play().catch(() => {}); });
    }
  });

  /* Dos ou poitrail : la démonstration vue de dessus */
  customElements.define('t-attache', class extends HTMLElement {
    connectedCallback() {
      this.g = { chien: $('[data-chien]', this), marcheur: $('[data-marcheur]', this), sol: $('[data-sol]', this), queue: $('[data-queue]', this), laisse: $$('[data-laisse]', this) };
      this.curseur = $('[data-tirer]', this); this.dit = $('[data-dit]', this);
      this.mode = 'dos'; this.cible = 0; this.t = 0; this.m = 0; this.temps = 0;
      this.addEventListener('input', (e) => {
        this.coupe();
        if (e.target.type === 'radio') { this.mode = e.target.value; if (+this.curseur.value < 10) this.curseur.value = 100; }
        this.regle(+this.curseur.value / 100);
      });
      this.pose();
      this.guette = new IntersectionObserver(([x]) => { if (x.isIntersecting && !this.vu) { this.vu = true; if (!immobile()) this.demo(); } }, { threshold: .55 });
      this.guette.observe($('.demo__scene', this));
    }
    disconnectedCallback() { this.guette?.disconnect(); this.coupe(); cancelAnimationFrame(this.boucle); }
    coupe() { this.minuteurs?.forEach(clearTimeout); this.minuteurs = null; this.dit.removeAttribute('aria-live'); }
    choisit(mode, t) { this.mode = mode; $$('input[type=radio]', this).forEach((r) => (r.checked = r.value === mode)); this.curseur.value = t * 100; this.regle(t); }
    demo() { this.dit.setAttribute('aria-live', 'off'); this.minuteurs = [[350, 'dos', 1], [1900, 'dos', 0], [2500, 'poitrail', 0], [2850, 'poitrail', 1]].map(([ms, m, t]) => setTimeout(() => this.choisit(m, t), ms)); this.minuteurs.push(setTimeout(() => this.coupe(), 4600)); }
    regle(t) {
      this.cible = t; this.vise = this.mode === 'poitrail' ? 1 : 0;
      const dit = t < .12 ? 'Laisse détendue : personne ne force.' : this.mode === 'dos' ? 'Il pousse dans le harnais, la laisse se tend et vous suivez.' : 'La laisse se tend sur le côté : il pivote et se retourne vers vous.';
      if (this.dit.textContent !== insecable(dit)) this.dit.textContent = insecable(dit);
      if (calme.matches) { this.t = t; this.m = this.vise; return this.pose(); }
      cancelAnimationFrame(this.boucle); this.avant = performance.now(); this.boucle = requestAnimationFrame((x) => this.image(x));
    }
    image(x) {
      const dt = Math.min(50, x - this.avant) / 1000; this.avant = x; this.temps += dt;
      this.t += (this.cible - this.t) * (1 - Math.exp(-dt * 5.5)); this.m += (this.vise - this.m) * (1 - Math.exp(-dt * 9));
      const fini = Math.abs(this.cible - this.t) < .002 && Math.abs(this.vise - this.m) < .002;
      if (fini) { this.t = this.cible; this.m = this.vise; }
      this.pose(fini ? 0 : 1);
      if (!fini) this.boucle = requestAnimationFrame((y) => this.image(y));
    }
    pose(remue = 0) {
      const { t, m } = this, L = 344, dos = 1 - m;
      const tend = pente(t, 0, .42), force = pente(t, .3, 1), pivote = pente(t, .16, 1) * m;
      const mx = 196 + 34 * force * dos, cx = 474 + dos * (tend * 112 + force * 34) + m * (pente(t, 0, .2) * 26 + pivote * 50), cy = 236 - pivote * 34, angle = pivote * 146;
      const tremble = remue * force * dos * Math.sin(this.temps * 34) * 1.6;
      this.g.marcheur.setAttribute('transform', `translate(${mx} 240)`);
      this.g.chien.setAttribute('transform', `translate(${cx + tremble} ${cy}) rotate(${angle})`);
      this.g.queue.setAttribute('transform', `rotate(${Math.sin(this.temps * 11) * 9 * remue} -110 0)`);
      this.g.sol.setAttribute('transform', `translate(${-(force * dos * 192)} 0)`);
      const r = angle * Math.PI / 180, ax = 4 + (103 - 4) * m, ay = 25 * m;
      const h = [mx + 66, 281], a = [cx + tremble + ax * Math.cos(r) - ay * Math.sin(r), cy + ax * Math.sin(r) + ay * Math.cos(r)];
      const dx = a[0] - h[0], dy = a[1] - h[1], d = Math.hypot(dx, dy), mou = Math.sqrt(Math.max(0, L * L - d * d)) * .36;
      this.g.laisse.forEach((p) => p.setAttribute('d', `M${h[0]} ${h[1]}C${h[0] + dx * .3} ${h[1] + dy * .3 + mou} ${a[0] - dx * .3} ${a[1] - dy * .3 + mou} ${a[0]} ${a[1]}`));
    }
  });

  /* Panier */
  const nombre = (n) => $$('[data-panier-nombre]').forEach((x) => { if (x.textContent !== `${n}`) { x.classList.remove('saute'); void x.offsetWidth; x.classList.add('saute'); } x.textContent = n; x.hidden = !n; });
  const remplace = (texte, cible) => {
    const neuf = $('[data-panier-corps]', new DOMParser().parseFromString(texte, 'text/html'));
    if (!neuf || !cible) return;
    const avant = +($('[data-palier]', cible)?.dataset.palier || 0), haut = $('.panier__lignes', cible)?.scrollTop;
    cible.replaceChildren(...neuf.childNodes); cible.dataset.nombre = neuf.dataset.nombre; nombre(+neuf.dataset.nombre);
    if (haut) $('.panier__lignes', cible)?.scrollTo(0, haut);
    peintCouleur(cible); peintTextes(cible); dates(cible); peintCode(cible);
    if (+($('[data-palier]', cible)?.dataset.palier || 0) > avant && cible.closest('dialog,main')) palierGagne = true;
  };
  let palierGagne = false, cadeauDemande = false, refus = '';
  const envoie = async (route, corps) => {
    const f = corps instanceof FormData;
    if (f) { corps.append('sections', 'cart-drawer'); corps.append('sections_url', location.pathname); }
    const panne = new Error('Le panier ne répond pas. Réessayez dans un instant.');
    const r = await fetch(racine + route, { method: 'POST', headers: { Accept: 'application/json', ...(f ? {} : { 'Content-Type': 'application/json' }) }, body: f ? corps : JSON.stringify({ ...corps, sections: 'cart-drawer', sections_url: location.pathname }) }).catch(() => { throw panne; });
    const j = await r.json().catch(() => { throw panne; });
    if (!r.ok) throw j.description ? new Error(j.description) : panne;
    return j;
  };
  const actualise = async (sections) => {
    palierGagne = false;
    remplace(sections?.['cart-drawer'] || await (await fetch(`${racine}?section_id=cart-drawer`)).text(), $('t-panier [data-panier-corps]'));
    if (document.body.matches('.page-cart')) remplace(await (await fetch(location.pathname)).text(), $('main [data-panier-corps]'));
    const payante = $('[data-plus-offerte]');
    if (payante) {
      await actualise((await envoie('cart/change.js', { id: payante.dataset.ligne, quantity: 0 })).sections);
      annonce(cadeauDemande ? 'La plaque offerte n’est pas disponible pour ce panier.' : 'La plaque offerte est repartie : votre panier est passé sous le palier.', true);
    } else if (palierGagne) fete();
    cadeauDemande = false;
  };
  /* Le code choisi est renvoyé après chaque changement : Shopify le retient dès que le panier l'atteint */
  const suite = async (j) => actualise((etat.code ? await envoie('cart/update.js', { discount: etat.code }).catch(() => j) : j).sections);
  const occupe = (zone, f) => { zone?.classList.add('charge'); return f().catch((e) => annonce(e.message, true)).finally(() => zone?.classList.remove('charge')); };
  const change = (ligne, quantite) => occupe(ligne, async () => { await suite(await envoie('cart/change.js', { id: ligne.dataset.ligne, quantity: quantite })); annonce('Panier mis à jour.'); });
  document.addEventListener('click', (e) => {
    const ligne = e.target.closest?.('[data-ligne]'); if (!ligne) return;
    const q = $('[data-quantite]', ligne), offre = e.target.closest('[data-pack-offre]');
    const manque = e.target.closest('[data-manque-valider]') && e.target.closest('[data-manque]');
    if (manque) {
      const c = $('input', manque), cle = manque.dataset.manque, numero = cle === 'Téléphone', v = (numero ? nettoieTel(c.value) : nettoie(c.value)).trim();
      if (numero ? !telBon(v) : !v) { c.setAttribute('aria-invalid', 'true'); c.focus(); return annonce(numero ? 'Écrivez un numéro complet.' : 'Écrivez le texte de la plaque.', true); }
      return occupe(ligne, async () => { await suite(await envoie('cart/change.js', { id: ligne.dataset.ligne, quantity: +ligne.dataset.nombre, properties: { ...JSON.parse(manque.dataset.deja || '{}'), [cle]: v } })); annonce('C’est noté.', true); });
    }
    if (e.target.closest('[data-plus]')) change(ligne, +q.value + 1);
    else if (e.target.closest('[data-moins]')) change(ligne, Math.max(0, +q.value - 1));
    else if (e.target.closest('[data-supprimer]')) { e.preventDefault(); change(ligne, 0); }
    else if (e.target.closest('[data-pack-prendre]')) {
      const tel = $('[data-pack-tel]', offre);
      if (!telBon(tel.value)) { tel.setAttribute('aria-invalid', 'true'); tel.focus(); return annonce('Écrivez un numéro complet pour la deuxième plaque.', true); }
      occupe(ligne, async () => {
        await envoie('cart/add.js', { items: [{ id: +offre.dataset.id, quantity: +q.value, properties: { 'Prénom': offre.dataset.pour, 'Téléphone': nettoieTel(tel.value).trim() } }] });
        await suite(await envoie('cart/change.js', { id: ligne.dataset.ligne, quantity: 0 })); annonce('Vous avez maintenant le Pack Balade.', true);
      });
    }
  });

  /* La plaque offerte : un mot au choix */
  document.addEventListener('click', (e) => {
    const zone = e.target.closest('[data-offert]'), idee = e.target.closest('[data-idee]'), prendre = e.target.closest('[data-offert-prendre]');
    if (!zone || !(idee || prendre)) { if (e.target.closest('.copain')) { etat.prenom = ''; etat.taille = ''; garde(); } return; }
    const champ = $('[data-offert-texte]', zone);
    if (idee) champ.value = idee.dataset.idee;
    const mot = nettoie(champ.value).trim();
    if (!mot) { champ.focus(); return annonce('Choisissez ou écrivez un mot.', true); }
    if (idee) return champ.focus();
    occupe(zone, async () => { const j = await envoie('cart/add.js', { items: [{ id: +zone.dataset.id, quantity: 1, properties: { Texte: mot, _cadeau: '1' } }] }); cadeauDemande = true; await suite(j); if ($('[data-panier-corps] .ligne__cadeau')) { fete(); annonce(`Plaque ${mot} offerte, elle est dans le panier.`, true); } });
  });

  /* Codes de réduction : un seul à la fois, gardé jusqu'à sa date de fin. Ceux du mini-jeu ne sont pas écrits en clair dans la page */
  const jeu = $('#lots'), lots = (jeu?.dataset.gains || '').split(';').filter(Boolean).map((l) => { const [n, p, c] = l.split(':'); return { n: +n, p: +p, gain: insecable(`−${p} %`), code: atob(c) }; }).sort((a, b) => a.n - b.n);
  const connait = (code) => {
    const lot = lots.find((l) => l.code === code), b = $$('[data-prendre-code]').find((x) => x.dataset.prendreCode.toUpperCase() === code);
    return lot ? { des: +jeu.dataset.des, gain: lot.gain, au: jeu.dataset.fin } : b && { des: +b.dataset.des, gain: b.dataset.gain, au: b.closest('[data-au]')?.dataset.au || '' };
  };
  const peintCode = (zone = document) => {
    $$('[data-prendre-code]', zone).forEach((b) => {
      const pris = b.dataset.prendreCode === etat.code, dit = $('[data-dit]', b);
      if (b.matches('.bouton')) { b.dataset.texte ||= b.textContent; b.textContent = pris ? 'C’est gardé' : b.dataset.texte; }
      if (dit) { dit.dataset.texte ||= dit.innerHTML; if (pris) dit.textContent = `Code gardé : ${b.dataset.gain} dès ${b.dataset.des} € d’achat avec`; else dit.innerHTML = dit.dataset.texte; }
    });
    const lot = lots.find((l) => l.code === etat.code);
    $$('[data-jeu-lien]', zone).forEach((b) => {
      const pose = (s, t) => { const x = $(s, b); if (x) { x.dataset.texte ||= x.innerHTML; if (lot) x.textContent = insecable(t); else x.innerHTML = x.dataset.texte; } };
      pose('[data-dit]', `${etat.code} gardé : ${etat.gain} dès ${etat.des} €`); pose('[data-dit-code]', 'Rejouer'); pose('[data-dit-gain]', etat.gain);
    });
    $$('[data-code]', zone).forEach((z) => {
      const etatCode = $('[data-code-etat]', z), propose = $('[data-code-propose]', z), c = etat.code, manque = etat.des * 100 - z.dataset.base, applique = !!c && z.dataset.applique.toUpperCase().split(',').includes(c);
      const texte = refus ? `${refus} ne s’applique pas à ce panier.` : !c ? '' : applique ? `${c} est appliqué.` : manque > 0 ? `${c} est gardé : encore ${prix(manque)} et il s’applique.` : z.dataset.auto === '1' ? `${c} est bon, mais votre palier fait mieux : on garde la plus forte remise.` : `${c} n’est plus disponible.`;
      etatCode.textContent = insecable(texte); etatCode.hidden = !texte; etatCode.classList.toggle('bon', applique);
      if (c && !refus) { const b = document.createElement('button'); b.type = 'button'; b.dataset.codeRetirer = ''; b.textContent = 'Retirer'; etatCode.append(' ', b); }
      if (propose && (c || refus)) propose.hidden = true;
    });
  };
  const oublie = () => { Object.assign(etat, { code: '', des: 0, gain: '', au: '' }); garde(); };
  const poseCode = async (code) => {
    const connu = connait(code);
    refus = ''; Object.assign(etat, { code, des: 0, gain: '', au: '' }, connu); garde(); peintCode(); if (connu) trace('tirpa_code', { code });
    await suite({});
    const z = $('[data-code]'), applique = z?.dataset.applique.toUpperCase().split(',').includes(code);
    if (z && !applique && !connu && z.dataset.auto !== '1') { refus = code; oublie(); await envoie('cart/update.js', { discount: '' }).catch(() => {}); peintCode(); return annonce(`${code} ne s’applique pas à ce panier.`); }
    if (applique) { fete(); annonce(`Code ${code} appliqué.`); }
    return applique;
  };
  document.addEventListener('click', (e) => {
    const prendre = e.target.closest('[data-prendre-code]'), retirer = e.target.closest('[data-code-retirer]'), appliquer = e.target.closest('[data-code-appliquer]');
    if (prendre && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      const code = prendre.dataset.prendreCode.toUpperCase(), des = prendre.dataset.des;
      if (etat.code === code && !prendre.closest('[data-code]')) { const p = $('t-panier [data-panier-corps]'); if (+p?.dataset.nombre) return ouvre('panier'); return location.assign(new URL(prendre.href || racine, location).searchParams.get('redirect') || racine); }
      occupe(prendre.closest('[data-code]'), async () => { const ok = await poseCode(code), base = +($('[data-code]')?.dataset.base || 0); if (ok) { if (!prendre.closest('dialog')) annonce(`Code ${code} appliqué à votre panier.`, true); } else if (base < des * 100) { fete(); annonce(`Code ${code} gardé. Il s’applique tout seul dès ${des} € d’achat.`, true); } else annonce($('[data-code-etat]')?.firstChild?.textContent || '', !prendre.closest('dialog')); });
    } else if (retirer) occupe(retirer.closest('[data-code]'), async () => { refus = ''; oublie(); await actualise((await envoie('cart/update.js', { discount: '' })).sections); peintCode(); annonce('Code retiré.'); });
    else if (appliquer) { const z = appliquer.closest('[data-code]'), c = $('[data-code-saisie]', z).value.trim().toUpperCase(); if (c) occupe(z, () => poseCode(c)); else $('[data-code-saisie]', z).focus(); }
  });

  /* Une offre finie disparaît, même si la page est restée ouverte */
  const dates = (zone = document) => {
    const j = jourParis(); let courante = false;
    $$('[data-au]', zone).forEach((x) => {
      const fini = j > x.dataset.au || j < x.dataset.du, reste = Math.round((Date.parse(x.dataset.au) - Date.parse(j)) / 864e5) + 1, r = $('[data-reste]', x);
      if (fini) x.hidden = true; else courante = true;
      if (r) r.textContent = reste === 1 ? 'Dernier jour.' : `Encore ${reste} jours.`;
      $$('[data-pattes] svg', x).forEach((s, i, t) => s.classList.toggle('passe', i < t.length - reste));
    });
    if (zone !== document) return;
    if (!courante) $$('[data-hors-offre]').forEach((x) => (x.hidden = false));
    if (page.dataset.fete < j) page.removeAttribute('data-fete');
    Chien.fete = 'fete' in page.dataset;
  };
  document.addEventListener('change', (e) => { const l = e.target.matches?.('[data-quantite]') && e.target.closest('[data-ligne]'); if (l) change(l, Math.max(0, parseInt(e.target.value, 10) || 0)); });
  document.addEventListener('keydown', (e) => {
    const c = e.target; if (e.key !== 'Enter' || !c.matches?.('[data-pack-tel],[data-quantite],[data-code-saisie],[data-offert-texte],[data-manque] input')) return;
    e.preventDefault(); const b = c.matches('[data-manque] input') ? $('[data-manque-valider]', c.closest('[data-manque]')) : c.matches('[data-pack-tel]') ? $('[data-pack-prendre]', c.closest('[data-pack-offre]')) : c.matches('[data-code-saisie]') ? $('[data-code-appliquer]', c.closest('[data-code]')) : c.matches('[data-offert-texte]') ? $('[data-offert-prendre]', c.closest('[data-offert]')) : null; if (b) b.click(); else c.blur();
  });
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });

  /* Le mini-jeu a sa page : son script n'est chargé que là */
  document.addEventListener('click', (e) => { if (e.target.closest('[data-ouvre-jeu]')) { if (window.TirpaJeu) window.TirpaJeu(); else annonce('Le jeu ne se charge pas. Rechargez la page.', true); } });
  window.Tirpa = { etat, lots, range, jourParis, immobile, insecable, annonce, trace, ouvre, poseCode, efface: (c) => efface(c) };

  /* Ce qui bouge en boucle s'arrête dès qu'on ne le voit plus */
  const repos = new IntersectionObserver((L) => L.forEach((x) => x.target.classList.toggle('dort', !x.isIntersecting)), { rootMargin: '60px' });
  $$('.paysage,.confettis,.rang,.feux').forEach((z) => repos.observe(z));

  /* Barre d'achat du téléphone : là seulement quand aucun vrai bouton d'achat n'est à l'écran */
  $$('[data-barre]').forEach((barre) => {
    const vus = new Set(), guette = new IntersectionObserver((L) => { L.forEach((x) => vus[x.isIntersecting ? 'add' : 'delete'](x.target)); barre.hidden = vus.size > 0; });
    $$(`${barre.dataset.barre},.pied`).forEach((x) => guette.observe(x));
  });

  /* Fiche produit */
  customElements.define('t-produit', class extends HTMLElement {
    connectedCallback() {
      this.formulaire = $('form', this); if (!this.formulaire) return;
      this.formulaire.noValidate = true; this.variantes = JSON.parse($('[data-variantes]', this).textContent);
      this.radios = $$('[data-option]', this);
      const force = params.has('variant'), choisit = (nom, f) => { const r = this.radios.find((x) => x.name === nom && f(x.value.toLowerCase())); if (r) r.checked = true; };
      if (force) { const r = this.radios.find((x) => x.dataset.champ === 'couleur' && x.checked); if (r && COULEURS.includes(r.value.toLowerCase())) etat.couleur = r.value.toLowerCase(); }
      else { choisit('option-couleur', (v) => v === etat.couleur); if (etat.formule) choisit('option-formule', (v) => v.includes('pack') === (etat.formule === 'pack')); if (etat.taille) choisit('option-taille', (v) => v === etat.taille.toLowerCase()); }
      this.formulaire.addEventListener('change', (e) => { if (e.target.dataset.option) { efface(e.target); this.maj(e.target); } });
      this.formulaire.addEventListener('input', () => this.resume());
      document.addEventListener('tirpa:couleur', this.repeint = () => { const r = this.radios.find((x) => x.dataset.champ === 'couleur' && x.checked); if (r) this.maj(r); });
      this.formulaire.addEventListener('submit', (e) => this.ajoute(e));
      this.galerie(); this.delai(); this.maj();
      if (etat.formule === 'pack' && !force) this.va('pack', 'instant');
    }
    disconnectedCallback() { document.removeEventListener('tirpa:couleur', this.repeint); }
    valeur(p) { return this.radios.find((r) => +r.dataset.option === p && r.checked)?.value; }
    maj(champ) {
      const formule = $('[data-formule]:checked', this)?.value || '', pack = /pack/i.test(formule);
      const nb = Math.max(0, ...this.radios.map((r) => +r.dataset.option)), choix = Array.from({ length: nb }, (_, i) => this.valeur(i + 1));
      const va = (v, sauf) => v[1].every((x, i) => i === sauf || !choix[i] || x === choix[i]);
      const p = +($('input[name=option-taille]', this)?.dataset.option || 0) - 1, reste = this.variantes.some((v) => v[3] && va(v, p)), souci = $('[data-erreur-panier]', this);
      $$('input[name=option-taille]', this).forEach((r) => { r.disabled = !this.variantes.some((v) => v[3] && v[1][p] === r.value && va(v, p)); if (r.disabled && r.checked) { r.checked = false; choix[p] = null; } });
      $$('[type=submit][form],[data-ajouter]', this).forEach((b) => (b.disabled = !reste)); $('[data-ajouter] span', this).textContent = reste ? 'Ajouter au panier' : 'Épuisé';
      souci.hidden = reste; if (!reste) souci.textContent = nb ? 'Ce choix est épuisé pour l’instant. Essayez une autre couleur.' : 'Épuisé pour l’instant.';
      const complet = choix.every(Boolean), v = this.variantes.find((x) => va(x)) || this.variantes[0];
      this.pret = complet;
      if (complet && v) { $('[data-id]', this).value = v[0]; if (nb && champ) history.replaceState({}, '', `${this.dataset.url || location.pathname}?variant=${v[0]}`); }
      $$('[data-prix],[data-prix-bouton]', this).forEach((x) => (x.textContent = prix(v[2])));
      const zone = $('[data-pack]', this);
      if (zone) { zone.hidden = !pack; const t = $('input', zone); t.disabled = !pack; t.required = pack; }
      if (champ?.dataset.formule !== undefined) { etat.formule = pack ? 'pack' : 'harnais'; garde(); this.va(pack ? 'pack' : 'harnais'); }
      if (champ?.name === 'option-taille') { etat.taille = champ.value; garde(); }
      if (champ?.dataset.champ === 'couleur' && !/harnais|face|chien|plaque|pack|laisse/.test(this.vue || 'harnais')) this.va('harnais');
      this.resume();
    }
    resume() {
      const r = $('[data-resume]', this), taille = $('input[name=option-taille]:checked', this)?.value, couleur = $('[data-champ=couleur]:checked', this)?.value;
      const fait = { prenom: $('[data-champ=prenom]', this)?.value.trim(), tel: telBon($('[data-champ=tel]', this)?.value || '') }, G = $$('[data-groupe]', this).filter((g) => !g.hidden);
      G.forEach((g) => { const n = g.dataset.groupe; g.classList.toggle('fait', !!(n in fait ? fait[n] : $('input:checked', g))); });
      G.forEach((g, i) => g.classList.toggle('ici', i === G.findIndex((x) => !x.classList.contains('fait'))));
      const nom = etat.prenom.trim(), barre = $('[data-barre-nom]', this), dit = $('[data-taille-dit]', this);
      if (barre && $('[data-champ=prenom]', this)) { barre.dataset.nom ||= barre.textContent; barre.textContent = nom || taille ? [nom, couleur?.toLowerCase(), taille].filter(Boolean).join(', ') : barre.dataset.nom; }
      if (dit) { dit.dataset.nom ||= dit.textContent; dit.textContent = $('input[name=option-taille]:checked', this)?.dataset.dit || dit.dataset.nom; }
      if (!r) return;
      r.hidden = !(etat.prenom && taille); r.textContent = r.hidden ? '' : `Relisez\u00a0: ${etat.prenom.trim()}, ${couleur ? couleur.toLowerCase() + ', ' : ''}taille ${taille}.`;
    }
    galerie() {
      const piste = this.piste = $('.galerie__piste', this), bas = $('[data-galerie-bas]', this); if (!piste) return;
      const vues = [...piste.children];
      const dit = () => {
        const i = piste.scrollLeft > piste.scrollWidth - piste.clientWidth - 6 && piste.scrollLeft > 0 ? vues.length - 1 : vues.reduce((m, v, k) => (Math.abs(v.offsetLeft - vues[0].offsetLeft - piste.scrollLeft) < Math.abs(vues[m].offsetLeft - vues[0].offsetLeft - piste.scrollLeft) ? k : m), 0);
        this.vue = vues[i].dataset.vue; $('i', bas).style.transform = `scaleX(${(i + 1) / vues.length})`; $('b', bas).textContent = `${i + 1} sur ${vues.length}`;
      };
      bas.hidden = vues.length < 2; piste.addEventListener('scroll', dit, { passive: true }); dit();
    }
    va(nom, behavior = immobile() ? 'instant' : 'smooth') { const v = $(`[data-vue="${nom}"]`, this.piste); if (v) this.piste.scrollTo({ left: v.offsetLeft - this.piste.firstElementChild.offsetLeft, behavior }); }
    delai() {
      const d = $('[data-delai]', this); if (!d) return;
      const jour = (n) => { const x = new Date(); x.setDate(x.getDate() + n); return x; }, a = jour(+d.dataset.min), b = jour(+d.dataset.max), dit = (x, o) => x.toLocaleDateString('fr-FR', o).replace(/^1(?= |$)/, '1er');
      const long = { day: 'numeric', month: 'long' };
      d.textContent = `Commandé aujourd’hui, chez vous entre le ${dit(a, a.getMonth() === b.getMonth() ? { day: 'numeric' } : long)} et le ${dit(b, long)}`;
    }
    async ajoute(e) {
      e.preventDefault();
      const manque = [], groupe = (n) => $(`[data-groupe=${n}]`, this), prenom = $('[data-champ=prenom]', this), tel = $('[data-champ=tel]', this);
      for (const c of [prenom, tel]) if (c) c.value = c.value.trim();
      if (prenom && !prenom.value.trim()) { erreur(groupe('prenom'), 'Écrivez le texte de la plaque.'); manque.push(groupe('prenom')); }
      if (!this.pret) { const g = groupe('taille') || $('[data-groupe]', this); erreur(g, groupe('taille') ? 'Choisissez sa taille.' : 'Choisissez une option.'); manque.push(g); }
      if (tel && !tel.disabled && !telBon(tel.value)) { erreur(groupe('tel'), 'Écrivez un numéro complet.'); manque.push(groupe('tel')); }
      if (manque.length) { const c = saisie(manque[0]); c.focus({ preventScroll: true }); manque[0].scrollIntoView({ block: 'center', behavior: immobile() ? 'auto' : 'smooth' }); return; }
      const bouton = $('[data-ajouter]', this), souci = $('[data-erreur-panier]', this); if (bouton.getAttribute('aria-busy')) return;
      bouton.setAttribute('aria-busy', 'true'); souci.hidden = true;
      try { const j = await envoie('cart/add.js', new FormData(this.formulaire)); ouvre('panier'); await suite(j); annonce('Ajouté au panier.'); }
      catch (x) { souci.textContent = x.message; souci.hidden = false; }
      bouton.removeAttribute('aria-busy');
    }
  });
  customElements.define('t-panier', class extends HTMLElement {});

  /* Rétractation en deux étapes, avec accusé de réception daté */
  const form = $('[data-retractation]');
  if (form && $('[data-continuer]', form)) {
    const e1 = $('[data-etape="1"]', form), e2 = $('[data-etape="2"]', form), suite = $('[data-continuer]', form), corrige = $('[data-corriger]', form), bilan = $('[data-recapitulatif]', form), v = (n) => $(`#r-${n}`, form).value.trim();
    const dit = () => `Je me rétracte du contrat portant sur la commande ${v('commande')}.\nArticles : ${v('articles') || 'toute la commande'}\nNom : ${v('nom')}\nAccusé de réception à : ${v('email')}`;
    const etape = (n) => { e1.hidden = n === 2; e2.hidden = n === 1; };
    suite.hidden = false; corrige.hidden = false; etape(1);
    suite.addEventListener('click', () => { if (![...$$('input', e1)].every((c) => c.reportValidity())) return; bilan.textContent = dit(); bilan.hidden = false; etape(2); bilan.tabIndex = -1; bilan.focus({ preventScroll: true }); bilan.scrollIntoView({ block: 'center' }); });
    corrige.addEventListener('click', () => { etape(1); $('input', e1).focus(); });
    form.addEventListener('submit', () => {
      const quand = new Date().toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'medium' });
      $('[data-heure]', form).value = quand; $('[data-corps]', form).value = dit() + `\nEnvoyé le ${quand}`; range.ecrit('tirpa-recu', { texte: dit(), quand });
    });
  }
  const recu = $('[data-recu]'), garde_recu = range.lit('tirpa-recu');
  if (recu && garde_recu) {
    $('[data-recu-texte]', recu).textContent = `Reçue le ${garde_recu.quand}. Nous vous adressons aussi un accusé de réception par e-mail, avec la marche à suivre pour le retour.`;
    const b = $('[data-telecharger]', recu); b.hidden = false;
    b.addEventListener('click', () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([`ACCUSÉ DE RÉCEPTION DE VOTRE RÉTRACTATION\nSite : ${location.host}\nReçue le ${garde_recu.quand}\n\n${garde_recu.texte}\n`], { type: 'text/plain;charset=utf-8' })); a.download = 'retractation.txt'; a.click(); });
  }
  /* Les formulaires des pages du thème (?view=) reviennent sur la bonne page après l'envoi */
  document.addEventListener('submit', (e) => { if (e.target.matches('#contact,#retractation')) range.ecrit('tirpa-retour', { page: location.pathname + location.search, ancre: '#' + e.target.id }); });
  const retour = range.lit('tirpa-retour');
  if (params.get('contact_posted') === 'true' && retour?.page.includes('view=') && !params.has('view')) { range.ecrit('tirpa-retour', null); location.replace(`${retour.page}&contact_posted=true${retour.ancre}`); }

  /* Départ */
  const depart = () => { dates(); peintCouleur(); peintTextes(); peintCode(); };
  depart(); garde(); document.fonts.ready.then(() => peintTextes());
  if (range.lit('tirpa-fige')) fige(true);
  document.addEventListener('shopify:section:load', depart);
})();
