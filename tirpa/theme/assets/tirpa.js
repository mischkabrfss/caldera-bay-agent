/* Tirpa. Un seul script : prénom en direct, couleurs, laisse, vidéos, fiche produit, panier. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const COULEURS = ['noir', 'orange', 'rouge', 'bleu', 'vert'];
  const calme = matchMedia('(prefers-reduced-motion: reduce)');
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const pente = (t, a, b) => { const x = borne((t - a) / (b - a)); return x * x * (3 - 2 * x); };
  const racine = (window.Shopify?.routes?.root || '/');
  const VISUELS = JSON.parse($('#visuels')?.textContent || '{}');
  const annonce = (t) => { const s = $('#statut'); if (s) { s.textContent = ''; setTimeout(() => (s.textContent = t), 60); } };
  const range = { lit: (c) => { try { return JSON.parse(sessionStorage.getItem(c)); } catch { return null; } }, ecrit: (c, v) => { try { sessionStorage.setItem(c, JSON.stringify(v)); } catch {} } };
  const prix = (c) => (c / 100).toLocaleString('fr-FR', { style: 'currency', currency: window.Shopify?.currency?.active || 'EUR', minimumFractionDigits: c % 100 ? 2 : 0 });

  /* Ce que le client a choisi, gardé d'une page à l'autre */
  const nettoie = (t) => t.replace(/[’`´]/g, "'").replace(/[^\p{L}\p{M}\p{N} '\-]/gu, '').replace(/^\s+/, '').replace(/\s{2,}/g, ' ').toLocaleUpperCase('fr').slice(0, 12);
  const nettoieTel = (t) => t.replace(/[^\d+ .]/g, '').slice(0, 17);
  const params = new URLSearchParams(location.search);
  const etat = Object.assign({ prenom: '', couleur: 'orange', formule: '', tel: '' }, range.lit('tirpa'));
  if (params.get('prenom')) etat.prenom = nettoie(params.get('prenom')).trim();
  if (COULEURS.includes((params.get('couleur') || '').toLowerCase())) etat.couleur = params.get('couleur').toLowerCase();
  if (params.get('formule')) etat.formule = params.get('formule').toLowerCase().includes('pack') ? 'pack' : 'harnais';

  const ajuste = (t) => {
    const base = +t.dataset.base, max = +t.dataset.max;
    t.style.fontSize = base + 'px';
    const l = t.getComputedTextLength();
    if (l > max) t.style.fontSize = Math.floor(base * max / l) + 'px';
  };
  const ecrit = (t, texte) => { if (t.textContent !== texte) t.textContent = texte; ajuste(t); };
  const peintTextes = (zone = document) => {
    $$('[data-plaque]', zone).forEach((t) => ecrit(t, t.dataset.plaque === 'prenom' ? etat.prenom.trim() || 'NALA' : t.dataset.plaque === 'tel' ? etat.tel || '06 39 98 12 34' : t.textContent));
    $$('[data-champ=prenom]', zone).forEach((c) => {
      if (c !== document.activeElement && c.value !== etat.prenom) c.value = etat.prenom;
      const n = c.parentNode.querySelector('[data-compte]'); if (n) n.textContent = c.value.length;
    });
    $$('[data-champ=tel]', zone).forEach((c) => { if (c !== document.activeElement && c.value !== etat.tel) c.value = etat.tel; });
  };
  const peintCouleur = (zone = document) => {
    const c = etat.couleur, i = COULEURS.indexOf(c);
    if (i < 0) return;
    $$('img[data-colore]', zone).forEach((img) => {
      const perso = (img.dataset.perso || '').split('|')[i], change = (s) => s.replace(/\S*\/([a-z]+)-(?:noir|orange|rouge|bleu|vert)(-s)?\.webp\S*/g, (tout, type, petit = '') => VISUELS[`${type}-${c}${petit}`] || tout);
      const src = perso || change(img.dataset.origine || (img.dataset.origine = img.getAttribute('src')));
      if (img.getAttribute('src') === src) return;
      const srcset = perso ? '' : change(img.dataset.origines || (img.dataset.origines = img.srcset));
      const pose = () => { if (etat.couleur === c) { img.srcset = srcset; img.src = src; } };
      if (!img.complete || !img.currentSrc) return pose();
      const suivante = new Image(); suivante.sizes = img.sizes; suivante.srcset = srcset; suivante.src = src;
      suivante.decode().then(pose, pose);
    });
    $$('[data-champ=couleur]', zone).forEach((r) => {
      r.checked = r.value.toLowerCase() === c;
      if (r.checked) { const n = r.closest('fieldset')?.querySelector('[data-couleur-nom]'); if (n) n.textContent = r.value; }
    });
  };
  const garde = () => range.ecrit('tirpa', etat);

  document.addEventListener('input', (e) => {
    const c = e.target, type = c.dataset?.champ;
    if (type === 'prenom' && !e.isComposing) {
      const v = nettoie(c.value), p = c.selectionStart;
      if (v !== c.value) { c.value = v; c.setSelectionRange(p, p); }
      etat.prenom = v; $('t-hero')?.arrete(); peintTextes(); garde(); efface(c);
    } else if (type === 'tel') { const v = nettoieTel(c.value); if (v !== c.value) c.value = v; etat.tel = v.trim(); peintTextes(); garde(); efface(c); }
    else if (c.matches?.('[data-tour]')) trouve(c);
  });
  document.addEventListener('change', (e) => {
    if (e.target.dataset?.champ === 'couleur') { etat.couleur = e.target.value.toLowerCase(); peintCouleur(); garde(); }
  });

  /* Erreurs de saisie */
  const saisie = (groupe) => $('[data-option]:not([disabled]),[data-champ]:not([disabled])', groupe);
  const erreur = (groupe, texte) => {
    const p = $('[data-erreur]', groupe); if (!p) return;
    p.textContent = texte; p.hidden = false;
    const champ = saisie(groupe); champ?.setAttribute('aria-invalid', 'true');
  };
  const efface = (c) => { const g = c.closest?.('[data-groupe]'), p = g && $('[data-erreur]', g); if (p) { p.hidden = true; $$('[aria-invalid]', g).forEach((x) => x.removeAttribute('aria-invalid')); } };

  /* Trouver la taille */
  const trouve = (champ) => {
    const aide = champ.closest('[data-aide]'), sortie = $('[data-reponse]', aide), n = parseFloat(champ.value.replace(',', '.'));
    if (!(n >= 20)) { sortie.textContent = ''; return; }
    const T = aide.dataset.tailles.split(';').filter(Boolean).map((l) => { const [nom, a, b] = l.split(':'); return { nom, a: +a, b: +b }; });
    if (n < T[0].a) { sortie.textContent = `Trop petit pour ce modèle : notre ${T[0].nom} commence à ${T[0].a} cm.`; return; }
    if (n > T.at(-1).b) { sortie.textContent = `Trop grand pour ce modèle : notre ${T.at(-1).nom} s’arrête à ${T.at(-1).b} cm.`; return; }
    const ok = T.filter((t) => n >= t.a && n <= t.b), marge = (t) => Math.min(n - t.a, t.b - n);
    const t = ok.length ? ok.reduce((m, x) => (marge(x) >= marge(m) ? x : m)) : T.find((x) => x.a > n);
    sortie.textContent = `Prenez la taille ${t.nom}, de ${t.a} à ${t.b} cm.`;
    const radio = $$('input[name=option-taille]').find((r) => r.value === t.nom && !r.disabled);
    if (radio && !radio.checked) { radio.checked = true; radio.dispatchEvent(new Event('change', { bubbles: true })); }
  };

  /* Volets, menus, cookies */
  const ouvre = (id) => { const d = document.getElementById(id); if (d && !d.open) { d.showModal(); peintTextes(d); } };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ouvre],[data-ferme],[data-deplie],[data-panier],dialog a[href]');
    if (e.target.matches('dialog')) return e.target.close();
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
      pret.then(() => { this.taille.observe(this.cadre); if (calme.matches || scrollY > innerHeight * .6) this.pend(1); else this.joue(); });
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

  /* Carrousel : une seule vidéo joue à la fois, sans le son tant qu'on ne le demande pas */
  customElements.define('t-videos', class extends HTMLElement {
    connectedCallback() {
      this.piste = $('.videos__piste', this); this.clips = $$('.clip', this); this.son = false; this.actif = null;
      this.auto = !calme.matches && !navigator.connection?.saveData;
      this.addEventListener('click', (e) => {
        const pas = e.target.closest('[data-pas]'), clip = e.target.closest('.clip');
        if (pas) return this.va(this.clips.indexOf(this.actif || this.clips[0]) + +pas.dataset.pas);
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
    }
    disconnectedCallback() { this.guette?.disconnect(); }
    proche() {
      const p = this.piste.getBoundingClientRect(), mobile = innerWidth < 750, repere = mobile ? p.left + p.width / 2 : p.left + parseFloat(getComputedStyle(this.piste).scrollPaddingLeft || 0);
      const fin = this.piste.scrollLeft + p.width >= this.piste.scrollWidth - 4;
      const place = (c) => { const r = c.getBoundingClientRect(); return Math.abs((mobile ? r.left + r.width / 2 : r.left) - repere); };
      const vise = this.vise && Math.abs(this.vise.getBoundingClientRect().right - p.right) < p.width && (fin || place(this.vise) < 8) ? this.vise : null; this.vise = null;
      this.active(vise || this.clips.reduce((m, c) => (place(c) < place(m) ? c : m)));
      if (this.auto && this.visible) this.lit(this.actif);
    }
    va(i) { const c = this.clips[borne(i, 0, this.clips.length - 1)]; this.vise = c; c.scrollIntoView({ behavior: calme.matches ? 'auto' : 'smooth', block: 'nearest', inline: innerWidth < 750 ? 'center' : 'start' }); clearTimeout(this.secours); this.secours = setTimeout(() => this.vise && this.proche(), 500); }
    active(clip) { this.actif = clip; this.clips.forEach((c) => { c.classList.toggle('actif', c === clip); if (c !== clip) $('video', c).pause(); }); }
    lit(clip) {
      const v = $('video', clip); v.muted = !this.son;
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
      this.guette = new IntersectionObserver(([x]) => { if (x.isIntersecting && !this.vu) { this.vu = true; if (!calme.matches) this.demo(); } }, { threshold: .55 });
      this.guette.observe($('.demo__scene', this));
    }
    disconnectedCallback() { this.guette?.disconnect(); this.coupe(); cancelAnimationFrame(this.boucle); }
    coupe() { this.minuteurs?.forEach(clearTimeout); this.minuteurs = null; this.dit.removeAttribute('aria-live'); }
    choisit(mode, t) { this.mode = mode; $$('input[type=radio]', this).forEach((r) => (r.checked = r.value === mode)); this.curseur.value = t * 100; this.regle(t); }
    demo() { this.dit.setAttribute('aria-live', 'off'); this.minuteurs = [[350, 'dos', 1], [1900, 'dos', 0], [2500, 'poitrail', 0], [2850, 'poitrail', 1]].map(([ms, m, t]) => setTimeout(() => this.choisit(m, t), ms)); this.minuteurs.push(setTimeout(() => this.coupe(), 4600)); }
    regle(t) {
      this.cible = t; this.vise = this.mode === 'poitrail' ? 1 : 0;
      const dit = t < .12 ? 'Laisse détendue : personne ne force.' : this.mode === 'dos' ? 'Il pousse dans le harnais, la laisse se tend et vous suivez.' : 'La laisse se tend sur le côté : il pivote et se retourne vers vous.';
      if (this.dit.textContent !== dit) this.dit.textContent = dit;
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
  const nombre = (n) => $$('[data-panier-nombre]').forEach((x) => { x.textContent = n; x.hidden = !n; });
  const remplace = (html, cible) => {
    const neuf = $('[data-panier-corps]', new DOMParser().parseFromString(html, 'text/html'));
    if (!neuf || !cible) return;
    cible.replaceChildren(...neuf.childNodes); cible.dataset.nombre = neuf.dataset.nombre; nombre(+neuf.dataset.nombre);
    peintCouleur(cible); peintTextes(cible);
  };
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
    remplace(sections?.['cart-drawer'] || await (await fetch(`${racine}?section_id=cart-drawer`)).text(), $('t-panier [data-panier-corps]'));
    if (document.body.matches('.page-cart')) remplace(await (await fetch(location.pathname)).text(), $('main [data-panier-corps]'));
  };
  const occupe = (zone, f) => { zone?.classList.add('charge'); return f().catch((e) => annonce(e.message)).finally(() => zone?.classList.remove('charge')); };
  const change = (ligne, quantite) => occupe(ligne, async () => { await actualise((await envoie('cart/change.js', { id: ligne.dataset.ligne, quantity: quantite })).sections); annonce('Panier mis à jour.'); });
  document.addEventListener('click', (e) => {
    const ligne = e.target.closest?.('[data-ligne]'); if (!ligne) return;
    const q = $('[data-quantite]', ligne), offre = e.target.closest('[data-pack-offre]');
    if (e.target.closest('[data-plus]')) change(ligne, +q.value + 1);
    else if (e.target.closest('[data-moins]')) change(ligne, Math.max(0, +q.value - 1));
    else if (e.target.closest('[data-supprimer]')) { e.preventDefault(); change(ligne, 0); }
    else if (e.target.closest('[data-pack-prendre]')) {
      const tel = $('[data-pack-tel]', offre);
      if (tel.value.replace(/\D/g, '').length < 8) { tel.setAttribute('aria-invalid', 'true'); tel.focus(); return annonce('Écrivez votre numéro pour la deuxième plaque.'); }
      occupe(ligne, async () => {
        await envoie('cart/add.js', { items: [{ id: +offre.dataset.id, quantity: +q.value, properties: { 'Prénom': offre.dataset.prenom, 'Téléphone': nettoieTel(tel.value).trim() } }] });
        await actualise((await envoie('cart/change.js', { id: ligne.dataset.ligne, quantity: 0 })).sections); annonce('Vous avez maintenant le Pack Balade.');
      });
    }
  });
  document.addEventListener('change', (e) => { const l = e.target.matches?.('[data-quantite]') && e.target.closest('[data-ligne]'); if (l) change(l, Math.max(0, parseInt(e.target.value, 10) || 0)); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !e.target.matches?.('[data-pack-tel],[data-quantite]')) return;
    e.preventDefault(); if (e.target.matches('[data-pack-tel]')) $('[data-pack-prendre]', e.target.closest('[data-pack-offre]')).click(); else e.target.blur();
  });
  addEventListener('pageshow', (e) => { if (e.persisted) location.reload(); });

  /* Fiche produit */
  customElements.define('t-produit', class extends HTMLElement {
    connectedCallback() {
      this.formulaire = $('form', this); if (!this.formulaire) return;
      this.formulaire.noValidate = true; this.variantes = JSON.parse($('[data-variantes]', this).textContent);
      this.radios = $$('[data-option]', this);
      const force = params.has('variant'), coche = (nom, f) => { const r = this.radios.find((x) => x.name === nom && f(x.value.toLowerCase())); if (r) r.checked = true; };
      if (force) { const r = this.radios.find((x) => x.dataset.champ === 'couleur' && x.checked); if (r && COULEURS.includes(r.value.toLowerCase())) etat.couleur = r.value.toLowerCase(); }
      else { coche('option-couleur', (v) => v === etat.couleur); if (etat.formule) coche('option-formule', (v) => v.includes('pack') === (etat.formule === 'pack')); }
      this.formulaire.addEventListener('change', (e) => { if (e.target.dataset.option) { efface(e.target); this.maj(e.target); } });
      this.formulaire.addEventListener('input', () => this.resume());
      this.formulaire.addEventListener('submit', (e) => this.ajoute(e));
      this.galerie(); this.barre(); this.delai(); this.maj();
      if (etat.formule === 'pack' && !force) this.va('pack', 'instant');
    }
    valeur(p) { return this.radios.find((r) => +r.dataset.option === p && r.checked)?.value; }
    maj(champ) {
      const formule = $('[data-formule]:checked', this)?.value || '', pack = /pack/i.test(formule);
      const nb = Math.max(0, ...this.radios.map((r) => +r.dataset.option)), choix = Array.from({ length: nb }, (_, i) => this.valeur(i + 1));
      const va = (v, sauf) => v[1].every((x, i) => i === sauf || !choix[i] || x === choix[i]);
      if (nb) {
        const p = +($('input[name=option-taille]', this)?.dataset.option || 0) - 1;
        $$('input[name=option-taille]', this).forEach((r) => { r.disabled = !this.variantes.some((v) => v[3] && v[1][p] === r.value && va(v, p)); if (r.disabled && r.checked) { r.checked = false; choix[p] = null; } });
      }
      const complet = choix.every(Boolean), v = this.variantes.find((x) => va(x)) || this.variantes[0];
      this.pret = complet;
      if (complet && v) { $('[data-id]', this).value = v[0]; if (nb && champ) history.replaceState({}, '', `${this.dataset.url || location.pathname}?variant=${v[0]}`); }
      $$('[data-prix],[data-prix-bouton]', this).forEach((x) => (x.textContent = prix(v[2])));
      const zone = $('[data-pack]', this);
      if (zone) { zone.hidden = !pack; const t = $('input', zone); t.disabled = !pack; t.required = pack; }
      if (champ?.dataset.formule !== undefined) { etat.formule = pack ? 'pack' : 'harnais'; garde(); this.va(pack ? 'pack' : 'harnais'); }
      if (champ?.dataset.champ === 'couleur' && !/harnais|face|chien|pack|laisse/.test(this.vue || 'harnais')) this.va('harnais');
      this.resume();
    }
    resume() {
      const r = $('[data-resume]', this), taille = $('input[name=option-taille]:checked', this)?.value, couleur = $('[data-champ=couleur]:checked', this)?.value;
      if (!r) return;
      r.hidden = !(etat.prenom && taille); r.textContent = r.hidden ? '' : `Relisez : ${etat.prenom.trim()}, ${couleur ? couleur.toLowerCase() + ', ' : ''}taille ${taille}.`;
    }
    galerie() {
      const piste = $('.galerie__piste', this), boutons = $$('[data-va]', this);
      this.piste = piste; if (!piste) return;
      const marque = (v) => { this.vue = v; boutons.forEach((b) => b.setAttribute('aria-current', b.dataset.va === v)); };
      const guette = new IntersectionObserver((L) => L.forEach((x) => { if (x.isIntersecting) marque(x.target.dataset.vue); }), { root: piste, threshold: .6 });
      $$('[data-vue]', piste).forEach((v) => guette.observe(v));
      boutons.forEach((b) => b.addEventListener('click', () => this.va(b.dataset.va)));
    }
    va(nom, behavior = calme.matches ? 'instant' : 'smooth') { const v = $(`[data-vue="${nom}"]`, this.piste); if (v) this.piste.scrollTo({ left: v.offsetLeft - this.piste.offsetLeft, behavior }); }
    barre() {
      const barre = $('[data-barre]', this), bouton = $('[data-ajouter]', this); if (!barre || !bouton) return;
      const pied = $('.pied'); let vu = true, fin = false; const maj = () => (barre.hidden = vu || fin);
      new IntersectionObserver(([x]) => { vu = x.isIntersecting; maj(); }).observe(bouton);
      if (pied) new IntersectionObserver(([x]) => { fin = x.isIntersecting; maj(); }).observe(pied);
    }
    delai() {
      const d = $('[data-delai]', this); if (!d) return;
      const jour = (n) => { const x = new Date(); x.setDate(x.getDate() + n); return x; }, a = jour(+d.dataset.min), b = jour(+d.dataset.max), dit = (x, o) => x.toLocaleDateString('fr-FR', o).replace(/^1(?= |$)/, '1er');
      const long = { day: 'numeric', month: 'long' };
      d.textContent = `Commandé aujourd’hui, chez vous entre le ${dit(a, a.getMonth() === b.getMonth() ? { day: 'numeric' } : long)} et le ${dit(b, long)}`;
    }
    async ajoute(e) {
      e.preventDefault();
      const manque = [], groupe = (n) => $(`[data-groupe=${n}]`, this), prenom = $('[data-champ=prenom]', this), tel = $('[data-champ=tel]', this);
      if (!this.pret) { const g = groupe('taille') || $('[data-groupe]', this); erreur(g, groupe('taille') ? 'Choisissez sa taille.' : 'Choisissez une option.'); manque.push(g); }
      if (prenom && !prenom.value.trim()) { erreur(groupe('prenom'), 'Écrivez le texte de la plaque.'); manque.push(groupe('prenom')); }
      if (tel && !tel.disabled && tel.value.replace(/\D/g, '').length < 8) { erreur(groupe('tel'), 'Écrivez un numéro complet.'); manque.push(groupe('tel')); }
      if (manque.length) { const c = saisie(manque[0]); c.focus({ preventScroll: true }); manque[0].scrollIntoView({ block: 'center', behavior: calme.matches ? 'auto' : 'smooth' }); return; }
      const bouton = $('[data-ajouter]', this), souci = $('[data-erreur-panier]', this); if (bouton.getAttribute('aria-busy')) return;
      bouton.setAttribute('aria-busy', 'true'); souci.hidden = true;
      try { const j = await envoie('cart/add.js', new FormData(this.formulaire)); await actualise(j.sections); ouvre('panier'); annonce('Ajouté au panier.'); }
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
  const depart = () => { peintCouleur(); peintTextes(); };
  depart(); garde(); document.fonts.ready.then(() => peintTextes());
  document.addEventListener('shopify:section:load', depart);
})();
