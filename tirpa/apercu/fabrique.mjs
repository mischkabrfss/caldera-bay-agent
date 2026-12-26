// Fabrique la boutique à essayer dans le navigateur, sans Shopify, à partir des vrais fichiers : node tirpa/apercu/fabrique.mjs <dossier de sortie, neuf ou vide>
import fs from 'node:fs'; import path from 'node:path';
const D = import.meta.dirname + '/', T = path.join(D, '../'), S = path.resolve(process.argv[2]) + '/', lit = (f) => fs.readFileSync(f, 'utf8');
const une = (t, a, b) => { if (t.split(a).length !== 2) throw new Error('attendu une fois : ' + a); return t.replace(a, () => b); };
fs.mkdirSync(S + 'a', { recursive: true }); if (fs.readdirSync(S).length > 1) throw new Error('le dossier de sortie doit être vide');

/* Textes du thème. Seule retouche : « location » et « history » passent par l'aperçu, car la page vit dans un cadre */
const F = {}, cadre = (t, noms, vals) => { if (/<\/script/i.test(t)) throw new Error('balise script'); return `((${noms}) => {\n${t}\n})(${vals});`; };
for (const d of ['layout', 'sections', 'snippets', 'templates', 'config']) for (const f of fs.readdirSync(T + 'theme/' + d)) F[`${d}/${f}`] = lit(`${T}theme/${d}/${f}`);
F['snippets/base.liquid'] = une(F['snippets/base.liquid'], 'new URLSearchParams(location.search)', 'new URLSearchParams(lieu.search)');
const A = T + 'theme/assets/';
F['tirpa.css'] = lit(A + 'tirpa.css'); F['chien.js'] = lit(A + 'chien.js'); F['tirpa.js'] = cadre(lit(A + 'tirpa.js'), 'location, history', 'lieu, histoire');

/* Produits et codes, tirés des fichiers d'installation */
const csv = (t) => { const L = []; let r = [''], g = false; for (let i = 0; i < t.length; i++) { const c = t[i]; if (g) { if (c === '"') { if (t[i + 1] === '"') { r[r.length - 1] += c; i++; } else g = false; } else r[r.length - 1] += c; } else if (c === '"') g = true; else if (c === ',') r.push(''); else if (c === '\n') { L.push(r); r = ['']; } else r[r.length - 1] += c; } const H = L.shift(); return L.map((l) => Object.fromEntries(H.map((h, i) => [h, l[i]]))); };
const lignes = csv(lit(T + 'tirpa-produits.csv'));
F.produits = JSON.stringify([...new Set(lignes.map((l) => l['URL handle']))].map((h) => { const l = lignes.filter((x) => x['URL handle'] === h), t = l[0]; return { h, titre: t.Title, tags: t.Tags.split(',').map((x) => x.trim()), type: t.Type, description: t.Description, seo: { title: t['SEO title'], description: t['SEO description'] }, noms: [1, 2, 3].map((i) => t[`Option${i} name`]).filter((n) => n && n !== 'Title'), medias: l.filter((x) => x['Product image URL']).map((x) => [x['Product image URL'].split('/').pop(), x['Image alt text']]), variantes: l.map((x) => [[1, 2, 3].map((i) => x[`Option${i} value`]).filter(Boolean), Math.round(x.Price * 100), x.SKU]) }; }));
F.codes = JSON.stringify(Object.fromEntries(lit(T + 'installation/3-vente.graphql').split('\n').filter((l) => l.includes('discountCodeBasicCreate')).map((l) => { const v = (r) => l.match(r)?.[1]; return [v(/code: "([^"]+)"/), { du: v(/startsAt: "([\d-]{10})/), au: v(/endsAt: "([\d-]{10})/) || '2099-01-01', montant: Math.round(v(/amount: "([\d.]+)"/) * 100) || 0, part: +v(/percentage: ([\d.]+)/) || 0, des: Math.round(v(/greaterThanOrEqualToSubtotal: "([\d.]+)"/) * 100) || 0 }]; })));
F.pages = JSON.stringify([
  ['accueil', '/', 'Accueil'], ['harnais', '/products/harnais-tirpa', 'Le harnais'], ['jeu', '/?view=mini-jeu', 'Le mini-jeu'], ['comment', '/?view=comment-ca-marche', 'Comment ça marche'], ['laisse', '/products/laisse-tirpa', 'La laisse'], ['plaque', '/products/plaque-tirpa', 'La plaque'], ['produits', '/collections/all', 'Tous les produits'], ['panier', '/cart', 'Le panier'], ['recherche', '/search', 'La recherche'],
  ['tailles', '/?view=guide-des-tailles', 'Guide des tailles'], ['livraison', '/?view=livraison-retours', 'Livraison et retours'], ['contact', '/?view=contact', 'Nous écrire'], ['retractation', '/?view=retractation', 'Rétractation'], ['cgv', '/?view=cgv', 'Conditions de vente'], ['confidentialite', '/?view=confidentialite', 'Confidentialité'], ['mentions', '/?view=mentions-legales', 'Mentions légales'], ['bientot', '/password', 'Page d’attente'], ['introuvable', '/rien', 'Page introuvable'],
]);
fs.writeFileSync(S + 'theme.json', '[\n' + Object.entries(F).map(([f, t]) => JSON.stringify({ f, t })).join(',\n') + '\n]\n');

/* Images, films, polices et mini-jeu */
for (const f of fs.readdirSync(A)) if (/\.(webp|mp4|woff2)$/.test(f) || f === 'jeu.css' || f === 'icone.png') fs.copyFileSync(A + f, `${S}a/${f}`);
fs.writeFileSync(S + 'a/jeu.js', cadre(lit(A + 'jeu.js'), 'location', 'lieu'));
for (const f of ['index.html', 'apercu.js', 'liquid.js']) fs.copyFileSync(D + f, S + f);
const tous = fs.readdirSync(S, { recursive: true, withFileTypes: true }).filter((x) => x.isFile()).map((x) => path.join(x.parentPath, x.name)), poids = (L) => (L.reduce((s, f) => s + fs.statSync(f).size, 0) / 1048576).toFixed(1) + ' Mo';
console.log(tous.length, 'fichiers', poids(tous), '; theme.json', Math.round(fs.statSync(S + 'theme.json').size / 1024), 'Ko');
