/* Aperçu de la boutique Tirpa. Un mini-Shopify tourne dans la page : il rend les vrais fichiers du thème (theme.json), tient le panier et les codes,
   puis montre chaque page dans un cadre. Rien n'est vendu, rien n'est envoyé. */
(async () => {
  const $ = (s) => document.querySelector(s), DOSSIER = new URL('.', document.baseURI).href, SITE = 'https://exemple.fr';
  const coffre = (nom) => { try { window[nom].setItem('essai', 1); window[nom].removeItem('essai'); return window[nom]; } catch { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; } };
  const COFFRES = { localStorage: coffre('localStorage'), sessionStorage: coffre('sessionStorage') }, GARDE = 'tirpa-apercu';
  const F = Object.fromEntries((await (await fetch('theme.json')).json()).map((x) => [x.f, x.t])), J = (f) => JSON.parse(F[f]);
  const POLICES = Object.fromEntries(await Promise.all(['anybody', 'instrument-sans'].map(async (n) => { const b = await (await fetch(`a/${n}.woff2`)).blob(); return [n, await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(r.result.replace(/^data:[^;]*/, 'data:font/woff2')); r.readAsDataURL(b); })]; })));

  /* Produits, panier et réductions, comme dans Shopify : la meilleure remise de commande gagne, elles ne se cumulent pas */
  let id = 1000;
  const produits = Object.fromEntries(J('produits').map((d) => {
    const p = { id: ++id, handle: d.h, title: d.titre, url: `/products/${d.h}`, tags: d.tags, type: d.type, vendor: 'Tirpa', description: d.description, seo: d.seo, metafields: {}, object_type: 'product', options: d.noms, has_only_default_variant: !d.noms.length };
    p.variants = d.variantes.map(([o, prix, sku]) => ({ id: ++id, title: o.join(' / '), option1: o[0], option2: o[1] ?? null, option3: o[2] ?? null, options: o, price: prix, sku, compare_at_price: null, available: true, product: p, url: `${p.url}?variant=${id}`, image: null }));
    p.images = p.media = d.medias.map(([f, alt]) => ({ id: ++id, media_type: 'image', alt, src: `${DOSSIER}p/${f}`, preview_image: { src: `${DOSSIER}p/${f}` } }));
    const prix = p.variants.map((v) => v.price); p.price = p.price_min = Math.min(...prix); p.price_max = Math.max(...prix); p.price_varies = p.price_min !== p.price_max; p.featured_media = p.media[0] || null; p.available = true;
    return [d.h, p];
  })), liste = Object.values(produits), variantes = liste.flatMap((p) => p.variants), CODES = J('codes');
  const pour = (p, vid) => { const c = p.variants.find((v) => v.id === +vid) || null, s = c || p.variants[0]; return { ...p, selected_variant: c, selected_or_first_available_variant: s, options_with_values: p.options.map((n, i) => ({ name: n, position: i + 1, values: [...new Set(p.variants.map((v) => v.options[i]))], selected_value: s.options[i] })) }; };
  const jour = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(new Date());

  let { lignes = [], cle = 0, codes = [] } = (() => { try { return JSON.parse(COFFRES.localStorage.getItem(GARDE)) || {}; } catch { return {}; } })();
  lignes = lignes.filter((l) => variantes.some((v) => v.id === l.id));
  const retient = () => { try { COFFRES.localStorage.setItem(GARDE, JSON.stringify({ lignes, cle, codes })); } catch {} };
  const panier = () => {
    const items = lignes.map((l) => { const v = variantes.find((x) => x.id === l.id), p = pour(v.product, v.id), brut = v.price * l.quantity; return { key: l.key, id: v.id, quantity: l.quantity, properties: l.properties, product: p, variant: v, url: v.url, image: null, final_price: v.price, original_line_price: brut, final_line_price: brut, line_level_discount_allocations: [], url_to_remove: `/cart/change?id=${encodeURIComponent(l.key)}&quantity=0`, options_with_values: p.options.map((n, i) => ({ name: n, value: v.options[i] })) }; });
    const somme = (L, f) => L.reduce((s, i) => s + f(i), 0), plaque = items.find((i) => i.product.tags.includes('plaque'));
    if (plaque && somme(items.filter((i) => !i.product.tags.includes('plaque')), (i) => i.final_line_price) >= 5000) { plaque.final_line_price -= plaque.variant.price; plaque.line_level_discount_allocations = [{ amount: plaque.variant.price, discount_application: { title: 'Assis : plaque offerte', type: 'automatic' } }]; }
    const base = somme(items, (i) => i.final_line_price), R = [], j = jour();
    if (base >= 12000) R.push({ title: 'Roule-toi', type: 'automatic', total_allocated_amount: 2000 }); else if (base >= 8500) R.push({ title: 'Donne la patte', type: 'automatic', total_allocated_amount: 1000 });
    for (const c of codes) { const k = CODES[c]; if (k && j >= k.du && j <= k.au && base >= k.des) R.push({ title: c, type: 'discount_code', total_allocated_amount: k.part ? Math.round(base * k.part) : k.montant }); }
    const m = R.sort((a, b) => b.total_allocated_amount - a.total_allocated_amount).slice(0, 1), remise = somme(m, (x) => x.total_allocated_amount);
    return { items, item_count: somme(items, (i) => i.quantity), items_subtotal_price: base, original_total_price: somme(items, (i) => i.original_line_price), total_discount: somme(items, (i) => i.original_line_price - i.final_line_price) + remise, total_price: base - remise, currency: { iso_code: 'EUR' }, cart_level_discount_applications: m, discount_codes: codes.map((c) => ({ code: c, applicable: !!(CODES[c] && base >= CODES[c].des) })) };
  };
  const propre = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, x]) => x !== ''));
  const ajoute = (it) => { const v = variantes.find((x) => x.id === +it.id); if (!v) throw 'Variante introuvable'; const pr = propre(it.properties), k = JSON.stringify([v.id, pr]), l = lignes.find((x) => x.k === k); if (l) l.quantity += +it.quantity || 1; else lignes.unshift({ k, key: `${v.id}:${++cle}`, id: v.id, quantity: +it.quantity || 1, properties: pr }); };

  /* Rendu du thème */
  const moteur = new liquidjs.Liquid({ templates: Object.fromEntries(Object.entries(F).filter(([f]) => f.startsWith('snippets/')).map(([f, t]) => [f.slice(9, -7), t])), jsTruthy: false, cache: true, ownPropertyOnly: false });
  const minuscule = (s) => String(s ?? '').toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, ''), vide = () => '';
  const filtres = {
    divided_by: (a, b) => (Number.isInteger(+a) && Number.isInteger(+b) ? Math.floor(a / b) : a / b),
    asset_url: (n) => `${DOSSIER}a/${n}`, handleize: minuscule, handle: minuscule, money: (c) => (c / 100).toFixed(2).replace('.', ',') + '€', t: () => 'Aller au contenu',
    image_url: (i) => i?.src || i, image_tag: (u) => `<img src="${u}" alt="">`, preload_tag: vide, stylesheet_tag: (u) => (u.endsWith('/tirpa.css') ? `<style>${F['tirpa.css']}</style>` : `<link rel="stylesheet" href="${u}">`),
    structured_data: (o) => JSON.stringify({ '@context': 'http://schema.org', '@type': 'Product', name: o.title }),
    payment_type_svg_tag: (n) => `<svg viewBox="0 0 38 24" role="img" aria-label="${n}"><rect width="38" height="24" rx="3" fill="#fff"/><text x="19" y="15" font-size="7" text-anchor="middle" fill="#111">${n.slice(0, 6)}</text></svg>`,
    placeholder_svg_tag: vide, media_tag: vide, video_tag: vide, external_video_tag: vide,
  };
  for (const [n, f] of Object.entries(filtres)) moteur.registerFilter(n, f);
  const dateNative = moteur.filters.date;
  moteur.registerFilter('date', function (v, f) { return dateNative.call(this, v === 'now' ? new Date() : v, f); });
  const lisBloc = (balise, reste, fin) => { balise.tpl = []; const s = balise.liquid.parser.parseStream(reste); s.on(`tag:${fin}`, () => s.stop()).on('template', (t) => balise.tpl.push(t)); s.start(); };
  moteur.registerTag('schema', { parse(_, reste) { while (reste.length && reste.shift().name !== 'endschema'); }, render() {} });
  moteur.registerTag('style', { parse(_, reste) { lisBloc(this, reste, 'endstyle'); }, *render(ctx, em) { em.write(`<style>${yield this.liquid.renderer.renderTemplates(this.tpl, ctx)}</style>`); } });
  moteur.registerTag('paginate', { parse(_, reste) { lisBloc(this, reste, 'endpaginate'); }, *render(ctx, em) { ctx.push({ paginate: { pages: 1, current_page: 1 } }); em.write(yield this.liquid.renderer.renderTemplates(this.tpl, ctx)); ctx.pop(); } });
  moteur.registerTag('form', {
    parse(tok, reste) { this.args = tok.args; lisBloc(this, reste, 'endform'); },
    *render(ctx, em) {
      const [, type, r] = this.args.match(/^'([^']+)'(.*)$/s), poste = ctx.getSync(['parametres', type === 'customer' ? 'customer_posted' : 'contact_posted']) === 'true';
      ctx.push({ form: { 'posted_successfully?': poste && (type === 'contact' || type === 'customer'), errors: null } });
      const h = yield this.liquid.renderer.renderTemplates(this.tpl, ctx); ctx.pop();
      em.write(`<form method="post" action="${{ product: '/cart/add', contact: '/contact', customer: '/contact', storefront_password: '/password' }[type]}" ${[...r.matchAll(/([\w-]+):\s*'([^']*)'/g)].map((x) => `${x[1]}="${x[2]}"`).join(' ')}><input type="hidden" name="form_type" value="${type}">${h}</form>`);
    } });
  moteur.registerTag('section', { parse(tok) { this.nom = tok.args.replace(/['"\s]/g, ''); }, *render(ctx, em) { em.write(yield section(this.nom, { type: this.nom }, ctx.globals)); } });
  moteur.registerTag('sections', { parse(tok) { this.nom = tok.args.replace(/['"\s]/g, ''); }, *render(ctx, em) { const g = J(`sections/${this.nom}.json`); for (const k of g.order) em.write(yield section(`sections--1__${k}`, g.sections[k], ctx.globals, `shopify-section-group-${this.nom}`)); } });

  const lus = new Map(), rend = (f, objet, globals) => { if (!lus.has(f)) lus.set(f, moteur.parse(F[f])); return moteur.render(lus.get(f), objet, { globals }); };
  const schemas = {}, schema = (t) => (schemas[t] ||= JSON.parse(F[`sections/${t}.liquid`].match(/{%-?\s*schema\s*-?%}([\s\S]*?){%-?\s*endschema/)[1]));
  const defauts = (S = []) => Object.fromEntries(S.filter((s) => s.id).map((s) => [s.id, s.default ?? null]));
  const section = async (sid, conf, globals, classe = '') => {
    const sch = schema(conf.type), blocs = Object.fromEntries((sch.blocks || []).map((b) => [b.type, b]));
    const blocks = (conf.block_order || []).map((k) => { const b = conf.blocks[k]; return { id: k, type: b.type, settings: { ...defauts(blocs[b.type]?.settings), ...b.settings }, shopify_attributes: '' }; });
    const s = { id: sid, settings: { ...defauts(sch.settings), ...conf.settings }, blocks };
    return `<div id="shopify-section-${sid}" class="shopify-section ${classe}">${await rend(`sections/${conf.type}.liquid`, { section: s }, { ...globals, section: s })}</div>`;
  };
  const donnees = J('config/settings_data.json'), reglages = { ...Object.assign({}, ...J('config/settings_schema.json').map((g) => defauts(g.settings))), ...donnees.presets[donnees.current] };
  const objets = (u, type, extra = {}) => ({
    settings: reglages, shop: { name: 'Tirpa', customer_accounts_enabled: true, enabled_payment_types: ['visa', 'master', 'american_express', 'paypal', 'apple_pay', 'google_pay'], url: SITE },
    routes: { root_url: '/', cart_url: '/cart', search_url: '/search', account_url: '/account', account_login_url: '/account/login', all_products_collection_url: '/collections/all' },
    all_products: Object.fromEntries(liste.map((p) => [p.handle, pour(p)])), pages: {}, cart: panier(), request: { locale: { iso_code: 'fr' }, page_type: type, design_mode: false }, template: { suffix: null }, page_title: 'Tirpa', canonical_url: SITE + u.pathname, current_page: 1, parametres: Object.fromEntries(u.searchParams), content_for_header: '', ...extra,
  });
  const page = async (gabarit, g) => {
    const t = J(`templates/${gabarit}.json`); let corps = '';
    for (const k of t.order) corps += await section(`template--1__${k}`, t.sections[k], g);
    return rend(`layout/${t.layout || 'theme'}.liquid`, {}, { ...g, content_for_layout: corps });
  };
  const route = (u) => {
    const p = u.pathname, [a, b] = p.split('/').filter(Boolean), q = u.searchParams;
    if (q.has('section_id')) return section(q.get('section_id'), { type: q.get('section_id') }, objets(u, 'index'));
    if (p === '/') { const v = q.get('view'); if (!v || F[`templates/index.${v}.json`]) return page(v ? `index.${v}` : 'index', objets(u, 'index', { template: { suffix: v } })); }
    if (a === 'products' && produits[b]) { const pr = pour(produits[b], q.get('variant')); return page('product', objets(u, 'product', { product: pr, page_title: pr.title })); }
    if (p === '/cart') return page('cart', objets(u, 'cart', { page_title: 'Votre panier' }));
    if (a === 'collections') return page('collection', objets(u, 'collection', { page_title: 'Produits', collection: { handle: b || 'all', title: 'Produits', products: liste.map((x) => pour(x)) } }));
    if (p === '/search') { const m = q.get('q'), res = m ? liste.filter((x) => x.title.toLowerCase().includes(m.toLowerCase())) : []; return page('search', objets(u, 'search', { page_title: 'Recherche', search: { performed: !!m, terms: m, results: res, results_count: res.length } })); }
    if (p === '/password') return page('password', objets(u, 'password'));
    return page('404', objets(u, '404', { page_title: 'Page introuvable' }));
  };

  /* Ce que le script de la boutique demande au serveur */
  const cherche = async (adresse, o = {}) => {
    const u = new URL(adresse, SITE), json = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { 'content-type': 'application/json' } });
    if (o.method !== 'POST') return new Response(await route(u), { headers: { 'content-type': 'text/html' } });
    let d = { properties: {} };
    if (typeof o.body === 'string') d = JSON.parse(o.body); else for (const [k, v] of o.body) { const m = k.match(/^properties\[(.+)\]$/); if (m) d.properties[m[1]] = v; else d[k] = v; }
    try {
      if (u.pathname === '/cart/add.js') (d.items || [d]).forEach(ajoute);
      else if (u.pathname === '/cart/change.js') { const l = lignes.find((x) => x.key === d.id); if (!l) throw 'Ligne introuvable'; if (d.properties) { l.properties = propre(d.properties); l.k = JSON.stringify([l.id, l.properties]); } if (+d.quantity) l.quantity = +d.quantity; else lignes = lignes.filter((x) => x !== l); }
      else if (u.pathname === '/cart/update.js' && d.discount !== undefined) codes = String(d.discount).split(',').map((x) => x.trim().toUpperCase()).filter(Boolean);
    } catch (e) { return json({ status: 422, description: String(e) }, 422); }
    retient();
    const { items, ...c } = panier();
    return json({ ...c, sections: { 'cart-drawer': await section('cart-drawer', { type: 'cart-drawer' }, objets(u, 'index')) } });
  };

  /* Navigation : chaque page neuve se prépare sous l'ancienne, puis la remplace */
  const PAGES = J('pages'), scene = $('#scene'), menu = $('#pages'), retour = $('#retour');
  const cleDe = (u) => u.pathname + (u.searchParams.has('view') ? `?view=${u.searchParams.get('view')}` : ''), nom = (u) => PAGES.find((x) => x[1] === cleDe(u))?.[0] || (u.pathname.startsWith('/collections') ? 'produits' : 'introuvable');
  const duHash = () => PAGES.find((x) => x[0] === location.hash.slice(1))?.[1];
  let tour = 0, cadre = null;
  const etat = new WeakMap();
  const habille = (h) => h.replace('<head>', '<head><script>parent.Apercu.prise(window)</script>').replace(/<script src="[^"]*\/(?:chien|tirpa)\.js" defer><\/script>/g, '')
    .replace(/url\([^)]*\/(anybody|instrument-sans)\.woff2\)/g, (_, n) => `url(${POLICES[n]})`).replace('</body>', () => `<script>${F['chien.js']}</script><script>${F['tirpa.js']}</script></body>`);
  const ancre = (w, h, doux) => { const c = h.length > 1 && w.document.getElementById(decodeURIComponent(h.slice(1))); if (c) { c.scrollIntoView(doux ? undefined : { behavior: 'instant' }); if (doux && c.tabIndex >= -1) c.focus({ preventScroll: true }); } return !!c; };
  const montre = async (u, y = 0) => {
    const t = ++tour; document.body.classList.add('charge');
    const html = habille(await route(u)); if (t !== tour) return;
    const f = document.createElement('iframe'), avant = cadre; f.title = 'Boutique Tirpa'; f.allow = 'autoplay; fullscreen'; f.dataset.url = u.href; f.srcdoc = html;
    const pret = new Promise((ok) => { f.addEventListener('load', ok, { once: true }); setTimeout(ok, 800); });
    scene.prepend(f); await pret; if (t !== tour) return f.remove();
    cadre = f; const w = f.contentWindow; if (y || !(u.hash && ancre(w, u.hash))) w.scrollTo({ top: y, behavior: 'instant' });
    const actif = avant && document.activeElement === avant; [...scene.children].forEach((x) => x !== f && x.remove()); if (actif) w.focus();
    document.body.classList.remove('charge', 'ouvre'); menu.value = nom(u); retour.disabled = !history.state?.n;
  };
  const dit = (t) => cadre?.contentWindow.Tirpa?.annonce(t, true);
  const va = async (adresse, remplace) => {
    const u = new URL(adresse, etat.get(cadre?.contentWindow)?.u || SITE), n = history.state?.n || 0;
    if (u.origin !== SITE) return dehors(u.href);
    if (/^\/account/.test(u.pathname)) return dit('Le compte client est une page de Shopify. Elle arrive avec ta vraie boutique.');
    if (u.pathname === '/checkout') return caisse();
    if (u.pathname.startsWith('/discount/')) { codes = [decodeURIComponent(u.pathname.split('/')[2]).toUpperCase()]; retient(); return va(u.searchParams.get('redirect') || '/', remplace); }
    if (u.href === etat.get(cadre?.contentWindow)?.u.href) remplace = true;
    if (!remplace) history.replaceState({ ...history.state, y: cadre?.contentWindow.scrollY || 0 }, '');
    history[remplace ? 'replaceState' : 'pushState']({ url: u.href, n: remplace ? n : n + 1 }, '', '#' + nom(u));
    await montre(u);
  };
  const dehors = (href) => { const a = Object.assign(document.createElement('a'), { href, target: '_blank', rel: 'noopener' }); a.hidden = true; document.body.append(a); a.click(); a.remove(); };
  addEventListener('popstate', (e) => { const h = duHash(); if (e.state?.url || h) montre(new URL(e.state?.url || h, SITE), e.state?.y); });

  /* Prise sur chaque page : adresse, historique, réseau, liens et formulaires passent par ici */
  window.Apercu = { prise(w) {
    const moi = { u: new URL(w.frameElement.dataset.url) }; etat.set(w, moi);
    const lieu = { assign: (x) => va(x), replace: (x) => va(x, true), reload: () => va(moi.u.href, true), toString: () => moi.u.href };
    for (const k of ['href', 'pathname', 'search', 'hash', 'host', 'origin']) Object.defineProperty(lieu, k, { get: () => moi.u[k], set: (x) => va(x) });
    w.lieu = lieu; w.fetch = cherche;
    w.histoire = { replaceState(_, __, x) { moi.u = new URL(x, moi.u); if (cadre?.contentWindow === w) history.replaceState({ ...history.state, url: moi.u.href }, ''); } };
    for (const [n, c] of Object.entries(COFFRES)) try { Object.defineProperty(w, n, { value: c, configurable: true }); } catch {}
    w.addEventListener('click', (e) => {
      if (e.target.closest?.('[data-telecharger]')) dit('Aperçu : le reçu se télécharge sur la vraie boutique.');
      const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented) return;
      const h = a.getAttribute('href'); if (/^(mailto|tel|blob):/.test(h)) return;
      e.preventDefault(); const u = new URL(h, moi.u);
      if (u.hash && cleDe(u) === cleDe(moi.u) && u.origin === SITE) ancre(w, u.hash, true); else va(u.href);
    });
    w.addEventListener('submit', async (e) => {
      if (e.defaultPrevented) return; e.preventDefault();
      const f = e.target, d = new FormData(f), b = e.submitter, u = new URL(f.getAttribute('action') || moi.u, moi.u); if (b?.name) d.append(b.name, b.value);
      if (f.method === 'get') { for (const [k, v] of d) u.searchParams.set(k, v); return va(u.href); }
      if (d.has('checkout')) return caisse();
      if (u.pathname === '/password') return va('/');
      if (u.pathname === '/contact') { await va(`${moi.u.pathname}?${d.get('form_type') === 'customer' ? 'customer' : 'contact'}_posted=true`, true); setTimeout(() => dit('Aperçu : rien n’a été envoyé. Sur la vraie boutique, le message part.'), 400); }
    });
    /* Un film que le téléphone refuse de lire directement est repris en entier */
    const reprend = async (v) => { if (v.dataset.repris) return; v.dataset.repris = 1; try { const r = await fetch(v.querySelector('source')?.src || v.src); v.src = URL.createObjectURL(await r.blob()); v.load(); await v.play(); } catch {} };
    w.addEventListener('error', (e) => { const v = e.target.closest?.('video'); if (v && !v.dataset.repris) { e.stopImmediatePropagation(); reprend(v); } }, true);
    w.addEventListener('play', (e) => { const v = e.target; setTimeout(() => { if (!v.paused && v.readyState < 2) reprend(v); }, 6000); }, true);
  } };

  /* La caisse : ce que la commande contiendrait */
  const euros = (c) => (c / 100).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' }), ajoutLigne = (hote, balise, texte) => { const x = document.createElement(balise); x.textContent = texte; hote.append(x); return x; };
  const caisse = () => {
    const c = panier(), L = $('#commande'), T = $('#total'); L.replaceChildren(); T.replaceChildren();
    for (const i of [...c.items].reverse()) { const li = ajoutLigne(L, 'li', ''); ajoutLigne(li, 'b', `${i.quantity} × ${i.product.title}`); if (i.options_with_values.length) ajoutLigne(li, 'span', i.options_with_values.map((o) => o.value).join(', ')); for (const [k, v] of Object.entries(i.properties)) if (k[0] !== '_') ajoutLigne(li, 'span', `${k} : ${v}`); if (i.final_line_price < i.original_line_price) ajoutLigne(li, 'span', 'Plaque offerte'); }
    for (const [k, v] of [...c.cart_level_discount_applications.map((r) => [r.title, '−' + euros(r.total_allocated_amount)]), ['Livraison en France', 'comprise'], ['Total', euros(c.total_price)]]) { ajoutLigne(T, 'dt', k); ajoutLigne(T, 'dd', v); }
    $('#caisse').showModal();
  };

  /* Barre de l'aperçu */
  for (const [k, , titre] of PAGES) menu.append(new Option(titre, k));
  menu.addEventListener('change', () => { const p = PAGES.find((x) => x[0] === menu.value); if (p) va(p[1]); });
  retour.addEventListener('click', () => { const t = tour; history.back(); setTimeout(() => { if (t === tour) va('/', true); }, 600); });
  $('#zero').addEventListener('click', async () => {
    lignes = []; codes = []; for (const c of Object.values(COFFRES)) for (const k of [GARDE, 'tirpa', 'tirpa-jeu', 'tirpa-jeu-son', 'tirpa-tel', 'tirpa-fige', 'tirpa-recu', 'tirpa-retour']) c.removeItem(k);
    scene.replaceChildren(); cadre = null; await va('/'); dit('Tout est remis à zéro : panier, prénom, couleur et essais du jeu.');
  });

  const depart = new URL(history.state?.url || duHash() || '/', SITE);
  history.replaceState({ url: depart.href, n: history.state?.n || 0 }, '', '#' + nom(depart));
  await montre(depart);
})().catch((e) => { document.querySelector('#attente p').textContent = 'La boutique ne s’ouvre pas ici. Recharge la page.'; console.error(e); });
