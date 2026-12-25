# Tirpa, la boutique Shopify prête à installer

| Fichier | À quoi il sert |
| --- | --- |
| `tirpa-theme.zip` | le thème complet, à importer dans Shopify |
| `tirpa-produits.csv` | les 3 produits et leurs 66 variantes |
| `videos/` | les 6 vidéos verticales pour TikTok, Reels et Shorts |
| `images-produits/` | les images d'aperçu utilisées par le fichier produits |
| `theme/` | les sources du thème (repères de design dans `DESIGN.md`) |

## Installer à la main

1. Boutique en ligne, Thèmes, Importer un thème, Charger un fichier zip : `tirpa-theme.zip`. Puis Publier.
2. Produits, Importer : `tirpa-produits.csv`. Shopify télécharge les images depuis ce dépôt : il doit rester public jusque-là.
3. Paramètres, Expédition et livraison, zone France : « Standard » à 0 €, « Express » supprimé.
4. Personnaliser, Paramètres du thème, Informations légales : tout remplir. Les pages légales se complètent seules.
5. Paramètres, Politiques : recopier le texte des pages légales du site.

Avant de vendre : remplacer les images d'aperçu par de vraies photos du produit, et faire relire les conditions de vente.

## Installer avec le connecteur Shopify

Marche à suivre quand on demande « installe Tirpa ». Vérifiée le 25 décembre 2026 sur une boutique d'essai.

1. Lire le nom de la boutique connectée et le confirmer avec son propriétaire avant d'écrire quoi que ce soit.
2. Thème : `themeCreate` avec `role: UNPUBLISHED` et `source` = l'adresse `raw.githubusercontent.com` de `tirpa/tirpa-theme.zip`, au dernier commit de la branche. Attendre `processing: false`, compter 158 fichiers.
3. Produits : `productSet` à partir du CSV, en gardant les adresses `harnais-tirpa`, `laisse-tirpa`, `plaque-tirpa` et l'ordre des options (Formule, Couleur, Taille). Donner un `handle` à chaque image. Publier sur la boutique en ligne.
4. Pages : `pageCreate`, contenu vide, avec les adresses `cgv`, `mentions-legales`, `confidentialite`, `livraison-retours`, `retractation`, `guide-des-tailles`. Le thème écrit leur contenu. La page `contact` existe déjà. Aucun menu à créer.
5. Montrer l'accueil et la fiche du harnais, puis publier le thème seulement après un oui clair.

Sur la boutique d'essai, le connecteur n'avait pas accès à la livraison, aux politiques ni aux paiements : ces réglages se font à la main. Les informations légales (nom, adresse, SIRET, médiateur) viennent du propriétaire, à saisir dans les paramètres du thème.

## Refaire le ZIP après une modification

```sh
cd tirpa/theme && rm -f ../tirpa-theme.zip && zip -qrX -9 ../tirpa-theme.zip assets config layout locales sections snippets templates
```
