# Tirpa, la boutique Shopify prête à installer

| Fichier | À quoi il sert |
| --- | --- |
| `tirpa-theme.zip` | le thème complet : six couleurs, 48 portraits, huit films, codes et paliers |
| `tirpa-produits.csv` | les 3 produits et leurs 67 variantes |
| `installation/` | les commandes Shopify déjà écrites, pour tout installer en quatre envois |
| `videos/` | les 8 films verticaux, sans voix, pour TikTok, Reels et Shorts |
| `images-produits/` | les images d'aperçu utilisées par le fichier produits |
| `theme/` | les sources du thème (repères de design dans `DESIGN.md`) |

Le dépôt doit rester public jusqu'à la fin de l'installation : Shopify y prend le thème et les images.

## Ce que seul le propriétaire peut faire

1. Paramètres, Général : fuseau horaire de Paris. Une boutique neuve peut être à l'heure de New York : les offres commenceraient et finiraient six heures trop tard.
2. Paramètres, Paiements : activer Shopify Payments et PayPal.
3. Personnaliser, Paramètres du thème, Informations légales : tout remplir. Les pages légales se complètent seules.

## Installer avec le connecteur Shopify

Marche à suivre quand on demande « installe Tirpa ». Les commandes de `installation/` sont vérifiées contre les schémas officiels 2026-10 et 2027-01.

1. Envoyer `0-controle` et `0-livraison`, qui ne font que lire. Confirmer le nom de la boutique avec son propriétaire. Vérifier : euro, `Europe/Paris`, prix taxes comprises.
2. Tout montrer en une fois : ce qui sera créé (un thème non publié, 3 produits, 11 réductions, 6 pages) et ce qui sera remplacé (les tarifs et les zones de livraison d'origine, cités un par un). Attendre un seul oui. Ne jamais recréer ce qui existe déjà.
3. `1-theme-pages` : le thème, non publié, et les six pages. Le thème écrit leur contenu. La page `contact` existe déjà, aucun menu n'est à créer.
4. `2-produits`, avec les variables de `2-produits.json`. Si Shopify le juge trop lourd, envoyer les trois produits séparément.
5. `3-vente` : mise en ligne et réductions. Il attend les identifiants des trois produits et `ou` = `[{"publicationId": "…"}]`, celui de la boutique en ligne.
6. `4-livraison` : `france` est la zone qui contient la France, `anciensTarifs` ses tarifs d'origine, `autresZones` toutes les autres zones.
7. Renvoyer `0-controle` : thème `processing: false` et autant de fichiers que dans le ZIP, 60 + 6 + 1 variantes, 11 réductions, 7 pages.
8. Faire les essais ci-dessous sur l'aperçu du thème, montrer l'accueil et la fiche, puis publier seulement après un oui clair.

Si le connecteur n'a pas le droit de créer les réductions ou la livraison, les faire à la main avec les valeurs ci-dessous. Tant que les réductions manquent : Paramètres du thème, Offres et paliers, décocher « Afficher les paliers » et vider le calendrier.

## Installer à la main

1. Boutique en ligne, Thèmes, Importer un thème, Charger un fichier zip : `tirpa-theme.zip`. Ne pas publier tout de suite.
2. Produits, Importer : `tirpa-produits.csv`.
3. Boutique en ligne, Pages : créer six pages vides, avec ces adresses : `cgv` (Conditions générales de vente), `mentions-legales` (Mentions légales), `confidentialite` (Confidentialité), `livraison-retours` (Livraison et retours), `retractation` (Renoncer au contrat), `guide-des-tailles` (Guide des tailles).
4. Paramètres, Expédition et livraison, zone France : un seul tarif, « Livraison suivie offerte », à 0 €. Supprimer les autres tarifs et les autres zones.
5. Réductions : créer les onze lignes du tableau.

| Nom ou code | Type | Réglage | Dates | Limite |
| --- | --- | --- | --- | --- |
| Assis : plaque offerte | automatique, Acheter X obtenir Y | dès 50 € de harnais ou de laisse, une Plaque Tirpa gratuite | dès l'ouverture | une par commande |
| Donne la patte | automatique, montant sur la commande | −10 € dès 85 € | dès l'ouverture | |
| Roule-toi | automatique, montant sur la commande | −20 € dès 120 € | dès l'ouverture | |
| `BIENVENUE` | code, montant sur la commande | −5 € dès 50 € | dès l'ouverture | une fois par client |
| `NOEL` | code, montant sur la commande | −5 € dès 50 € | 26 décembre 2026 au 6 janvier 2027 | 100, une fois par client |
| `COEUR` | idem | −5 € dès 50 € | 1er au 14 février 2027 | 100, une fois par client |
| `VACANCES` | idem | −5 € dès 50 € | 1er au 31 juillet 2027 | 100, une fois par client |
| `JOURNEEDUCHIEN` | idem | −5 € dès 50 € | 24 au 28 août 2027 | 100, une fois par client |
| `OUAF` | idem | −5 € dès 50 € | 25 au 31 octobre 2027 | 100, une fois par client |
| `NOIR` | idem | −5 € dès 50 € | 26 au 29 novembre 2027 | 100, une fois par client |
| `NOEL27` | idem | −5 € dès 50 € | 1er au 24 décembre 2027 | 100, une fois par client |

Combinaisons : « Assis » se combine avec les réductions sur la commande. Toutes les autres se combinent avec les réductions sur les produits, jamais entre elles : Shopify garde la plus forte.

## Essais avant de publier

1. Fiche du harnais : prénom, Kaki, M, Pack Balade, numéro. Panier : 54,90 €, plaque offerte proposée. L'ajouter : sa ligne tombe à 0 €.
2. Un deuxième pack : 109,80 € moins 10 €, soit 99,80 €.
3. Un seul pack et le code `NOEL` : 49,90 €. Avec deux packs, la remise de 10 € reste, car elle est plus forte.
4. Caisse : livraison à 0 € en France, adresse belge refusée, prénom et numéro visibles sous le produit.
5. Paiements en mode test : une commande jusqu'au bout, puis la retrouver dans Commandes avec le prénom et le numéro.
6. Contact, inscription (le code `BIENVENUE` s'affiche) et rétractation : les messages arrivent.

## Avant de vendre

- Remplacer les images d'aperçu par de vraies photos du produit.
- Paramètres, Politiques : recopier le texte des pages légales du site, une fois les informations légales saisies.
- Paramètres, Confidentialité des clients : bannière de cookies active pour l'Europe.
- Faire relire les conditions de vente, choisir un médiateur de la consommation.

## Refaire le ZIP après une modification

```sh
cd tirpa/theme && rm -f ../tirpa-theme.zip && zip -qrX -9 ../tirpa-theme.zip assets config layout locales sections snippets templates
```
