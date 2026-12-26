# Tirpa, rapport d'essais

Nuit du 25 au 26 décembre 2026. Rien n'a été publié, rien n'a été acheté.

**Comment j'ai testé.** Je n'ai pas encore votre boutique. J'ai donc reproduit localement les pages, le panier, les remises et les formulaires de Shopify, puis j'ai cliqué partout avec un vrai navigateur : Chrome en téléphone et en ordinateur, et le moteur de Safari. Ce que la page affiche, demande et envoie est vérifié pour de bon. Ce que Shopify calcule de son côté, comme les remises, est imité d'après sa documentation : à confirmer une fois la boutique ouverte.

## 1. Ce qui fonctionne

| Vérifié | Comment | Résultat |
| --- | --- | --- |
| Compatibilité Shopify | contrôle officiel des thèmes (Theme Check) sur tout le thème | 0 erreur, 0 alerte |
| ZIP importable | structure attendue, contenu comparé au dossier | identique, 22,7 Mo pour 50 autorisés |
| Commandes d'installation | validées contre les schémas officiels de Shopify, versions 2026-10 et 2027-01 | 12 sur 12 |
| 60 variantes | 6 couleurs × 5 tailles × 2 formules, choisies à l'écran, sur téléphone puis sur ordinateur | 120 sur 120 : bon article, bon prix, bon prénom, bon numéro |
| Prénoms et numéros | 18 prénoms difficiles (accents, espaces, traits d'union, apostrophes, Œ), 5 saisies vides, 9 numéros | 32 sur 32, Chrome et moteur de Safari |
| Commande incomplète | fiche, panier et bouton de paiement | bloquée à chaque fois, 24 contrôles sur 24 |
| Parcours d'achat | de l'accueil au bouton de paiement | 52 sur 52, Chrome et moteur de Safari |
| Personnalisation gardée | prénom, numéro, couleur, taille et formule, après actualisation puis après un détour par l'accueil | 12 sur 12, Chrome et moteur de Safari |
| Paliers à 50, 85 et 120 € | 15 paniers avec et sans code, puis le code du jeu la veille, le premier jour, le dernier et le lendemain ; calcul imité | 19 sur 19 |
| Codes | bon, faux, épuisé, retiré, battu par un palier, repris sur un autre panier ; calcul imité | 26 sur 26 sur téléphone et sur ordinateur |
| Rupture de stock | une taille, une couleur, une formule, tout un produit | 15 sur 15 |
| Jeu « Les 12 coups de Tirpa » | clavier, souris, doigt, trois récompenses, limite de trois essais par jour, feux d'artifice | 31 sur 31 sur téléphone, 31 sur 31 sur ordinateur |
| Arrêt de l'événement | dates simulées du 25 décembre au printemps, page restée ouverte à minuit | 10 sur 10 : le 11 janvier, la boutique est redevenue classique |
| Six univers colorés | 16 pages dans chaque couleur, lisibilité et accessibilité | 8 844 contrôles, 0 défaut |
| Tous les écrans | de 320 à 2 560 pixels de large | 149 sur 149, rien ne dépasse |
| Pannes | réseau coupé, réponse vide ou incomplète, touche Entrée au mauvais moment, photos des six couleurs | 15 sur 15 |
| Cas particuliers | sans JavaScript, au clavier seul, sur tablette, menu du téléphone | 16 sur 16 |
| Orthographe | 681 textes au correcteur, puis relus | corrigés |
| Automatisme des plaques | son code, nourri par un panier rempli à l'écran puis par des commandes abîmées | 16 sur 16 |

### Vitesse

| Page | Téléphone | Ordinateur |
| --- | --- | --- |
| Accueil | 99 | 100 |
| Fiche du harnais | 97 | 100 |
| Laisse | 97 | |
| Panier, livraison, tailles, contact | 100 | |

Notes Lighthouse. Accessibilité, bonnes pratiques et référencement : 100 partout. Les scripts que Shopify ajoute lui-même ne sont pas comptés : prévoyez quelques points de moins en ligne, à remesurer.

Avec un processeur bridé six fois, l'accueil tourne à 52 images par seconde, le défilement à 57 et le jeu à 60. Les 275 photos et dessins sont en WebP. AVIF serait plus léger, mais il faudrait garder chaque image en double pour les anciens téléphones : je l'ai écarté. Les films ne se chargent que lorsqu'ils approchent de l'écran.

## 2. Ce que j'ai corrigé pendant l'audit

- Un prénom suivi d'une espace partait avec cette espace dans la commande.
- Le jeu saccadait sur un petit téléphone : 11 images par seconde, 60 maintenant.
- Le bouton « Rejouer » était illisible.
- Une couleur entièrement épuisée demandait quand même « Choisissez sa taille ».
- Sur les petits écrans, une couleur passait seule à la ligne et le titre du jeu sortait de la vue.
- Un lien direct vers le panier permettait une commande sans prénom : elle est maintenant bloquée, avec un champ pour compléter.
- L'accueil était plus lourd : 94 au lieu de 99.
- Toutes les références à Noël ont laissé la place au Nouvel An 2027.

## 3. Ce qui est simulé, donc à confirmer sur la vraie boutique

- L'import de cette version du thème et du fichier produits.
- Le vrai panier, la caisse, le paiement et les e-mails.
- L'application des 13 réductions et leurs limites (100 utilisations, une fois par personne).
- L'automatisme des plaques dans Shopify Flow. Il rattrape les liens qui sautent le panier et mènent droit à la caisse.
- La transmission du prénom au fournisseur. C'est le point le plus important : à prouver avec une première commande. En secours, la fiche écrite dans la note de chaque commande se copie telle quelle.
- Un vrai iPhone : j'ai testé son moteur, pas l'appareil.

## 4. Ce qui reste à régler

| Quoi | Où |
| --- | --- |
| Fuseau de Paris, paiements, bannière de cookies | Paramètres Shopify |
| Nom, adresse, SIRET, e-mail, téléphone, médiateur | réglages du thème ; tout manque est surligné en jaune sur les pages légales |
| Fabricant et responsable dans l'Union européenne | à obtenir du fournisseur |
| Fournisseur : anneau du poitrail prouvé, prix livré, délais, provenance, douane comprise | sa réponse, puis un échantillon |
| Vraies photos | les images actuelles sont des images d'ambiance, signalées comme telles ; à comparer avec le vrai harnais |
| Alertes, relances et conversions | partie 5 de `README.md`, applications gratuites |

## 5. Ce que je n'ai pas fait, exprès

- Aucun faux avis, faux stock ni faux compte à rebours : la date affichée est celle où le code s'éteint.
- Aucune fenêtre qui s'ouvre toute seule : le jeu s'ouvre au clic.
- Les codes du jeu ne sont pas secrets, car il n'y a pas de serveur. Ce sont les limites qui protègent la marge : 50 € minimum, une fois par personne, 100 fois chacun, jamais deux remises de commande ensemble.
