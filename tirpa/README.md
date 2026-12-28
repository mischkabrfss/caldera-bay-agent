# Tirpa, la boutique Shopify prête à installer

| Fichier | À quoi il sert |
| --- | --- |
| `tirpa-theme.zip` | le thème complet, à importer tel quel : six couleurs, 24 portraits, huit films, chemin d'achat en quatre étapes, mini-jeu du Nouvel An, paliers |
| `tirpa-produits.csv` | les 3 produits et leurs 67 variantes |
| `installation/` | les commandes Shopify déjà écrites et l'automatisme qui vérifie les prénoms |
| `videos/` | les 8 films verticaux, sans voix, pour TikTok, Reels et Shorts |
| `images-produits/` | les images d'aperçu utilisées par le fichier produits |
| `theme/` | les sources du thème (repères de design dans `DESIGN.md`) |
| `apercu/` | fabrique la boutique à essayer dans le navigateur, sans Shopify : `node tirpa/apercu/fabrique.mjs <dossier>` |
| `RAPPORT.md` | les essais faits, ce qui est simulé, ce qui reste à régler |

Le dépôt doit rester public jusqu'à la fin de l'installation : Shopify y prend le thème et les images.

## 1. Ce que seul le propriétaire peut faire

1. Paramètres, Général : fuseau horaire de Paris. Une boutique neuve peut être à l'heure de New York : les offres commenceraient et finiraient six heures trop tard.
2. Paramètres, Paiements : activer Shopify Payments et PayPal.
3. Personnaliser, Paramètres du thème, Informations légales : tout remplir. Sur les pages légales, ce qui manque est surligné en jaune.
4. Paramètres, Confidentialité des clients : activer la bannière de cookies. Shopify demande d'abord une politique de confidentialité publiée.

## 2. Installer avec le connecteur Shopify

Marche à suivre quand on demande « installe Tirpa ». Les commandes de `installation/` sont vérifiées contre les schémas officiels 2026-10 et 2027-01.

1. Envoyer `0-controle` et `0-livraison`, qui ne font que lire. Confirmer le nom de la boutique avec son propriétaire. Vérifier : euro, `Europe/Paris`, prix taxes comprises.
2. Tout montrer en une fois : ce qui sera créé (un thème non publié, 3 produits, 13 réductions, 8 pages) et ce qui sera remplacé (les tarifs et les zones de livraison d'origine, cités un par un). Attendre un seul oui. Ne jamais recréer ce qui existe déjà.
3. `1-theme-pages` : le thème, non publié, et les huit pages. Le thème écrit leur contenu. La page `contact` existe déjà, aucun menu n'est à créer.
4. `2-produits`, avec les variables de `2-produits.json`. Si Shopify le juge trop lourd, envoyer les trois produits séparément.
5. `3-vente` : mise en ligne et réductions. Il attend les identifiants des trois produits et `ou` = `[{"publicationId": "…"}]`, celui de la boutique en ligne.
6. `4-livraison` : `france` est la zone qui contient la France, `anciensTarifs` ses tarifs d'origine, `autresZones` toutes les autres zones. Si la réponse signale `MARKET_DRIVEN_SHIPPING_ACTIVE`, ce sont les marchés qui commandent : envoyer aussi `4-livraison-marche`, avec le marché France, ses tarifs d'origine et le lieu d'expédition. Sans ce lieu, la caisse ne propose aucune livraison.
7. Renvoyer `0-controle` : thème `processing: false`, 60 + 6 + 1 variantes, 13 réductions, 9 pages.
8. Vérifier la caisse sans rien vendre : `draftOrderAvailableDeliveryOptions` doit rendre « Livraison suivie offerte » à 0 € pour la France et rien pour la Belgique, `draftOrderCalculate` une taxe à 0.
9. Faire les essais de la partie 6 sur l'aperçu du thème, montrer l'accueil et la fiche, puis publier seulement après un oui clair.

Si le connecteur n'a pas le droit de créer les réductions ou la livraison, les faire à la main avec les valeurs ci-dessous. Tant que les réductions manquent : Paramètres du thème, Offres et paliers, décocher « Afficher les paliers » et vider le calendrier. Le jeu disparaît avec lui.

Les articles sont réglés sans taxe, comme le veut la franchise de TVA (« TVA non applicable, article 293 B du CGI »). Le jour où la TVA s'applique, la réactiver sur les 67 variantes.

## 3. Installer à la main

1. Boutique en ligne, Thèmes, Importer un thème, Charger un fichier zip : `tirpa-theme.zip`. Ne pas publier tout de suite.
2. Produits, Importer : `tirpa-produits.csv`.
3. Boutique en ligne, Pages : créer six pages vides, avec ces adresses : `cgv` (Conditions générales de vente), `mentions-legales` (Mentions légales), `confidentialite` (Confidentialité), `livraison-retours` (Livraison et retours), `retractation` (Renoncer au contrat), `guide-des-tailles` (Guide des tailles). Le mini-jeu et « Comment ça marche » n'ont pas besoin d'être créés, le thème les affiche seul.
4. Paramètres, Expédition et livraison, zone France : un seul tarif, « Livraison suivie offerte », à 0 €. Supprimer les autres tarifs et les autres zones.
5. Réductions : créer les treize lignes du tableau.
6. Faire les essais de la partie 6, puis publier le thème.

## 4. Les treize réductions

| Nom ou code | Type | Réglage | Dates | Limite |
| --- | --- | --- | --- | --- |
| Assis : plaque offerte | automatique, Acheter X obtenir Y | dès 50 € de harnais ou de laisse, une Plaque Tirpa gratuite | dès l'ouverture | une par commande |
| Donne la patte | automatique, montant sur la commande | −10 € dès 85 € | dès l'ouverture | |
| Roule-toi | automatique, montant sur la commande | −20 € dès 120 € | dès l'ouverture | |
| `BIENVENUE` | code, montant sur la commande | −5 € dès 50 € | dès l'ouverture | une fois par client |
| `MIETTE` | code, pourcentage sur la commande | −5 % dès 50 € | 26 décembre 2026 au 10 janvier 2027 | 100, une fois par client |
| `CROQUETTE` | idem | −10 % dès 50 € | 26 décembre 2026 au 10 janvier 2027 | 100, une fois par client |
| `FESTIN` | idem | −15 % dès 50 € | 26 décembre 2026 au 10 janvier 2027 | 100, une fois par client |
| `COEUR` | code, montant sur la commande | −5 € dès 50 € | 1er au 14 février 2027 | 100, une fois par client |
| `VACANCES` | idem | −5 € dès 50 € | 1er au 31 juillet 2027 | 100, une fois par client |
| `JOURNEEDUCHIEN` | idem | −5 € dès 50 € | 24 au 28 août 2027 | 100, une fois par client |
| `OUAF` | idem | −5 € dès 50 € | 25 au 31 octobre 2027 | 100, une fois par client |
| `NOIR` | idem | −5 € dès 50 € | 26 au 29 novembre 2027 | 100, une fois par client |
| `HIVER` | idem | −5 € dès 50 € | 1er au 24 décembre 2027 | 100, une fois par client |

Combinaisons : « Assis » se combine avec les réductions sur la commande. Toutes les autres se combinent avec les réductions sur les produits, jamais entre elles : Shopify garde la plus forte.

`MIETTE`, `CROQUETTE` et `FESTIN` sont les récompenses du jeu (5, 10 et 15 friandises). Le jeu, le décor et les codes s'éteignent seuls le 10 janvier au soir : la boutique reprend son habit classique.

## 5. Les automatismes

Tout se règle une fois, dans des applications gratuites de Shopify.

### Vérifier les plaques de chaque commande (Shopify Flow)

La boutique refuse déjà une commande sans prénom. Mais un lien direct vers la caisse peut la contourner : cet automatisme rattrape ce cas. Il écrit aussi, dans la note de chaque commande, la fiche à transmettre au fournisseur, par exemple `1 x TIR-P-OR-M | NALA | 06 39 98 12 34`.

Le plus simple : ouvrir Sidekick, l'assistant de Shopify, coller le texte ci-dessous puis le contenu de `installation/5-flow-prenoms.js`, relire, activer.

> Crée un workflow Shopify Flow nommé « Vérifier les plaques ». Déclencheur : Order created. Étape Run code, avec exactement l'Input, l'Output et le code ci-dessous. Condition : runCode.complet est égal à true. Si c'est vrai : Update order note avec {{runCode.fiche}}. Sinon : Hold fulfillment order, puis Add order tags avec A-COMPLETER, puis Send internal email à mon adresse, objet « {{order.name}} : plaque à compléter », message {{runCode.fiche}}.

À la main, ce sont les mêmes étapes : Applications, Flow, Créer un workflow.

### Être prévenu d'une rupture (Shopify Flow)

Flow, Parcourir les modèles, « Get notified by email when product variant inventory is low » : mettre son adresse, le seuil, activer. Utile dès que l'application du fournisseur envoie ses stocks. Une variante épuisée se grise seule sur la fiche.

### Confirmations et suivi des colis

Shopify envoie seul la confirmation, puis le numéro de suivi quand l'application du fournisseur déclare le colis parti. Paramètres, Notifications, Notifications clients, Confirmation de commande : envoyer un essai et vérifier que le prénom apparaît sous l'article. S'il manque, Modifier le code et ajouter ceci juste après le titre de la variante. Même chose pour la confirmation d'expédition et pour la notification « Nouvelle commande ».

```liquid
{% for property in line.properties %}
  {% assign debut = property.first | slice: 0 %}
  {% if property.last != blank and debut != '_' %}<span>{{ property.first }} : {{ property.last }}</span><br>{% endif %}
{% endfor %}
```

### Paniers abandonnés, avec consentement (Shopify Messaging)

Applications, Messaging, Automatisations, Créer, « Recover abandoned checkout », E-mail, Activer. Garder l'envoi aux seuls abonnés, le réglage d'origine, et ne pas choisir « Tous les clients ». Paramètres, Paiement, Options marketing : afficher la case e-mail, sans la cocher d'avance.

### Suivre les conversions

Installer seulement l'application du réseau où l'on fait de la publicité : Google & YouTube, TikTok, ou Facebook & Instagram. Elle suit seule les vues, les ajouts au panier, le passage en caisse et les achats, après l'accord du visiteur. Paramètres, Événements clients, Tester : chaque étape doit s'afficher.

Le thème publie en plus `tirpa_prenom` (un prénom est écrit), `tirpa_code` (un code est accepté), `tirpa_jeu` et `tirpa_jeu_fini`.

### Relier le fournisseur

1. Installer son application et autoriser la boutique.
2. Relier chaque couleur et taille à la sienne. Le Pack Balade contient un harnais, une laisse et deux plaques : demander à son agent une référence groupée.
3. Activer la synchronisation des stocks, des commandes et du suivi.
4. Première commande : vérifier que les textes des plaques lui sont bien arrivés. Sinon, coller la fiche écrite dans la note de la commande.

## 6. Essais avant de publier

D'abord, sur un téléphone, suivre le chemin du haut sans rien taper d'autre que le prénom : accueil, fiche, mini-jeu, panier. Puis :

1. Fiche du harnais : prénom, Kaki, M, Pack Balade, numéro. Panier : 54,90 €, plaque offerte proposée. L'ajouter : sa ligne tombe à 0 €.
2. Un deuxième pack : 109,80 € moins 10 €, soit 99,80 €.
3. Un seul pack et le code `CROQUETTE` : 49,41 €. Avec deux packs, le code reste, car il est plus fort que la remise de 10 € : 98,82 €.
4. Caisse : livraison à 0 € en France, adresse belge refusée, prénom et numéro visibles sous le produit.
5. Paiements en mode test : une commande jusqu'au bout, puis la retrouver dans Commandes avec le prénom, le numéro et la fiche dans la note.
6. En mode test, ouvrir `/cart/` suivi du numéro d'une variante de harnais et de `:1`, puis payer : la commande sans prénom est retenue, étiquetée, et l'e-mail arrive.
7. Contact, inscription (le code `BIENVENUE` s'affiche) et rétractation : les messages arrivent.

## 7. Avant de vendre

- Remplacer les images d'aperçu par de vraies photos du produit, et comparer les couleurs.
- Paramètres du thème, Livraison et retours : confirmer les délais, la provenance et « Douane et TVA comprises » avec le fournisseur.
- Paramètres, Politiques : recopier le texte des pages légales du site, une fois les informations légales saisies.
- Faire relire les conditions de vente, choisir un médiateur de la consommation.

## 8. Refaire le ZIP après une modification

```sh
cd tirpa/theme && rm -f ../tirpa-theme.zip && zip -qrX -9 ../tirpa-theme.zip assets config layout locales sections snippets templates
```
