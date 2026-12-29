# Tirpa, rapport d'essais

Nuit du 25 au 26 décembre 2026, puis soir du 26 : la boutique est devenue un chemin, et tous les essais ont été refaits. Rien n'a été acheté.

## 29 décembre 2026 : refonte après un avis extérieur

Un streamer a regardé la boutique en direct. Son avis : trop « application », structure de la fiche à revoir, textes et offre à reprendre, on ne sait pas ce qui est vendu, trop de photos. Prix, remises, couleurs et dessins n'ont pas bougé.

| Remarque | Avant | Maintenant |
| --- | --- | --- |
| On ne sait pas ce que tu vends | titre « Il tire ? Tirpa. », le mot harnais en petit | « Il tire ? Harnais anti-traction, à son prénom. », prix et bouton sur le premier écran |
| Trop application | barre de quatre étapes, formulaire dès l'entrée, cases à cocher | barre éteinte, un seul bouton, choix sans cases |
| Trop de photos | 12 vues sur la fiche, 8 films sur l'accueil | 5 vues, 1 film ; quatre films sur « Comment ça marche » |
| Structure de la fiche | choix, puis questions | trois raisons d'acheter, choix, pourquoi il tire moins, comparaison avec le collier et le harnais classique, questions |
| Offre | « Tout seul, ou prêt à partir ? » | « Le harnais seul, ou le pack complet », formules montrées en image |

Le produit s'appelle maintenant « Harnais anti-traction au prénom de votre chien ». « Liseré » est devenu « coutures réfléchissantes » partout. Achat du harnais seul et du pack refait en entier sur l'aperçu, téléphone et ordinateur : prénom, couleur, formule, erreurs et panier corrects, aucune erreur de page, rien qui déborde. Fiche plus longue sur téléphone (7,7 écrans au lieu de 5,7) à cause de la comparaison ; le bouton d'achat y reste toujours visible.

Restent à remplacer avant l'ouverture à tous : les images du harnais, par de vraies photos du modèle vendu.

## 29 décembre 2026, plus tard : la page produit

Demande : un meilleur carrousel, sans mélanger photos et films, en gardant notre patte.

| Quoi | Maintenant |
| --- | --- |
| Photos | cinq, sans film au milieu, chacune avec sa légende ; toutes visibles d'un coup sur ordinateur, à glisser sur téléphone |
| Films | leur propre section sous l'achat, quatre films, une question chacun |
| Prénom | on le tape sur la plaque elle-même : sur téléphone, la photo n'était plus à l'écran au moment d'écrire |
| Taille | chiens plus grands et à la même échelle, debout sur leur taille ; le tour de poitrine et le poids s'écrivent au choix |
| Barre d'achat du téléphone | elle rappelle le prénom, la couleur et la taille |
| Mini-jeu | après les volets, plus juste sous le bouton d'achat |

Vérifié sur l'aperçu : achat du harnais et du pack sur téléphone et ordinateur, prénom de douze lettres, aide à la taille par la race, films, six couleurs, fiches laisse et plaque, écrans de 320 à 1920 pixels. Aucune erreur, rien qui déborde. Fiche : 8,2 écrans sur téléphone, 6,9 sur ordinateur.

## 28 décembre 2026 : installé sur la vraie boutique

| Vérifié sur Shopify | Résultat |
| --- | --- |
| Thème, 9 pages, 3 produits, 67 variantes, 13 réductions | en place |
| Accueil, fiche en kaki, mini-jeu, « Comment ça marche » sur téléphone | même rendu que l'aperçu |
| Pack Balade et sa plaque | 54,90 €, plaque offerte |
| Deux packs | 99,80 € |
| Un pack avec `CROQUETTE` | 49,41 € |
| Deux packs avec `CROQUETTE` | 98,82 € |
| Deux packs et une laisse | 114,70 €, soit −20 € |
| Harnais seul avec `CROQUETTE` | refusé, il faut 50 € d'achat |
| Livraison | 0 € en France, aucune en Belgique |
| TVA | aucune ajoutée |

Ces montants sortent du calcul de commande de Shopify, sans commande passée.

Une commande brouillon a aussi été créée puis effacée : un pack kaki M, un harnais orange M et une plaque.

- Total : 79,80 € au lieu de 96,70 €, avec −10 € et la plaque offerte. `CROQUETTE` valait moins, le palier l'a emporté.
- « ANAÏS-ZOÉ », « L’ÉCLAIR », « J’ADORE MAMIE » et le numéro sont gardés au caractère près.
- L'automatisme des prénoms (`installation/5-flow-prenoms.js`), lancé hors de Shopify sur ces données, écrit la bonne fiche. Un second brouillon sans prénom ressort en « MANQUE : Prénom ».

Le paiement ne se simule pas depuis le connecteur : il faut le mode test de Shopify Payments, ouvert une fois l'offre choisie.

Le thème est en ligne depuis ce soir-là, derrière le mot de passe de la boutique : le public ne voit rien.

Trois défauts trouvés et corrigés ce jour-là :

- Un titre de réglage trop long faisait refuser trois fichiers à l'import, dont « Comment ça marche ». Le contrôle officiel des thèmes ne le voyait pas. Le ZIP est corrigé.
- Une boutique neuve règle la livraison par marché : sans lieu d'expédition sur le tarif, la caisse n'en proposait aucune.
- Shopify calculait 20 % de TVA sur les articles, contraire à la franchise annoncée.

Pas encore essayés en vrai : le paiement, les e-mails, Shopify Flow, l'application du fournisseur, un iPhone.

Tout ce qui suit a été écrit avant l'installation.

**Comment j'ai testé.** Je n'avais pas encore votre boutique. J'ai donc reproduit localement les pages, le panier, les remises et les formulaires de Shopify, puis j'ai cliqué partout avec un vrai navigateur : Chrome en téléphone et en ordinateur, et le moteur de Safari. Ce que la page affiche, demande et envoie est vérifié pour de bon. Ce que Shopify calcule de son côté, comme les remises, est imité d'après sa documentation : à confirmer une fois la boutique ouverte.

## Le parcours du 26 décembre, revu depuis (voir le 29)

En haut de chaque page, quatre étapes : prénom, taille, mini-jeu, panier. Un gros bouton par page, qui mène à la suivante.

| Page | Avant, en écrans de téléphone | Maintenant |
| --- | --- | --- |
| Accueil | 17,5 | 7 |
| Fiche du harnais | 11,5 | 5,8 |

- **Mini-jeu** : sa propre page, avec « Mini-jeu de réduction » écrit sous le titre. On y arrive par le bandeau du haut, le menu, l'accueil, la fiche et le panier. On peut aussi prendre 5 % sans jouer.
- **Films** : six dans la galerie de la fiche et cinq dans les réponses, à la place de photos d'ambiance. Sur l'accueil, chacun répond à une question. Un seul joue à la fois, sans le son au départ.
- **Photos d'ambiance** : 48 portraits de chiens ramenés à 24, dont deux par couleur sur la fiche.
- **Comment ça marche** : une page à part pour ceux qui veulent tout savoir.

## 1. Ce qui fonctionne

| Vérifié | Comment | Résultat |
| --- | --- | --- |
| Compatibilité Shopify | contrôle officiel des thèmes (Theme Check) sur tout le thème | 0 erreur, 0 alerte |
| ZIP importable | structure attendue, contenu comparé au dossier | identique, 18,8 Mo pour 50 autorisés |
| Commandes d'installation | validées contre les schémas officiels de Shopify, versions 2026-10 et 2027-01 | 12 sur 12 |
| Le chemin au doigt | de l'accueil au panier sans taper d'adresse, mini-jeu compris, avec les vraies pages de l'installation | 17 sur 17 sur téléphone, sur ordinateur et dans le moteur de Safari |
| 60 variantes | 6 couleurs × 5 tailles × 2 formules, choisies à l'écran, sur téléphone puis sur ordinateur | 120 sur 120 : bon article, bon prix, bon prénom, bon numéro |
| Prénoms et numéros | 18 prénoms difficiles (accents, espaces, traits d'union, apostrophes, Œ), 5 saisies vides, 9 numéros | 32 sur 32, Chrome et moteur de Safari |
| Commande incomplète | fiche, panier et bouton de paiement | bloquée à chaque fois, 24 contrôles sur 24 |
| Parcours d'achat | de l'accueil au bouton de paiement | 52 sur 52, Chrome et moteur de Safari |
| Personnalisation gardée | prénom, numéro, couleur, taille et formule, après actualisation puis après un détour par l'accueil | 12 sur 12, Chrome et moteur de Safari |
| Paliers à 50, 85 et 120 € | 15 paniers avec et sans code, puis le code du jeu la veille, le premier jour, le dernier et le lendemain ; calcul imité | 19 sur 19 |
| Codes | bon, faux, épuisé, retiré, battu par un palier, repris sur un autre panier ; calcul imité | 26 sur 26 sur téléphone et sur ordinateur |
| Rupture de stock | une taille, une couleur, une formule, tout un produit | 15 sur 15 |
| Jeu « Les 12 coups de Tirpa » | clavier, souris, doigt, trois récompenses, limite de trois essais par jour, feux d'artifice | 39 sur 39 sur téléphone, 39 sur 39 sur ordinateur |
| Arrêt de l'événement | dates simulées du 25 décembre au printemps, page restée ouverte à minuit | 10 sur 10 : le 11 janvier, la boutique est redevenue classique |
| Films | galerie, réponses et accueil : lecture, son, un seul à la fois | 8 sur 8, Chrome et moteur de Safari |
| Six univers colorés | 18 pages dans chaque couleur, lisibilité et accessibilité | 10 026 contrôles, 0 défaut |
| Tous les écrans | de 320 à 2 560 pixels de large | 177 sur 177, rien ne dépasse |
| Pannes | réseau coupé, réponse vide ou incomplète, touche Entrée au mauvais moment, photos des six couleurs | 15 sur 15 |
| Cas particuliers | sans JavaScript, au clavier seul, sur tablette, menu du téléphone | 18 sur 18 |
| Orthographe | 739 phrases au correcteur, puis relues | corrigées |
| Automatisme des plaques | son code, nourri par un panier rempli à l'écran puis par des commandes abîmées | 16 sur 16 |

### Vitesse

| Page | Téléphone | Ordinateur |
| --- | --- | --- |
| Accueil | 99 | 100 |
| Fiche du harnais | 98 | 100 |
| Mini-jeu | 100 | 100 |
| Laisse | 99 | |
| Comment ça marche, panier, livraison, tailles, contact | 100 | |

Notes Lighthouse. Accessibilité, bonnes pratiques et référencement : 100 partout. Les scripts que Shopify ajoute lui-même ne sont pas comptés : prévoyez quelques points de moins en ligne, à remesurer.

Avec un processeur bridé six fois, l'accueil tourne à 48 images par seconde, le défilement à 53, la fiche à 60 et le jeu à 54. Les 209 photos et dessins sont en WebP. AVIF serait plus léger, mais il faudrait garder chaque image en double pour les anciens téléphones : je l'ai écarté. Les films ne se chargent que lorsqu'ils approchent de l'écran.

## 2. Ce que j'ai corrigé pendant l'audit

- Un prénom suivi d'une espace partait avec cette espace dans la commande.
- Le jeu saccadait sur un petit téléphone : 11 images par seconde, 60 maintenant.
- Le bouton « Rejouer » était illisible.
- Une couleur entièrement épuisée demandait quand même « Choisissez sa taille ».
- Sur les petits écrans, une couleur passait seule à la ligne et le titre du jeu sortait de la vue.
- Un lien direct vers le panier permettait une commande sans prénom : elle est maintenant bloquée, avec un champ pour compléter.
- L'accueil était plus lourd : 94 au lieu de 99.
- Toutes les références à Noël ont laissé la place au Nouvel An 2027.

Et le soir du 26, sur le nouveau parcours :

- Sur un iPhone ou un petit portable, le bouton « Jouer » tombait sous l'écran.
- Le bouton du son d'un film n'avait pas de nom pour les lecteurs d'écran.
- Après la fin de l'événement, la page du jeu était vide : elle dit maintenant que le jeu est terminé et mène au harnais.
- Les questions sur le harnais s'affichaient aussi sur la laisse et la plaque.

## 3. Ce qui était simulé et reste à confirmer

- Le vrai panier, le paiement et les e-mails.
- Les limites des codes (100 utilisations, une fois par personne). Les montants, eux, sont confirmés.
- L'automatisme des plaques dans Shopify Flow. Il rattrape les liens qui sautent le panier et mènent droit à la caisse.
- La transmission du prénom au fournisseur. C'est le point le plus important : à prouver avec une première commande. En secours, la fiche écrite dans la note de chaque commande se copie telle quelle.
- Un vrai iPhone : j'ai testé son moteur, pas l'appareil.

## 4. Ce qui reste à régler

| Quoi | Où |
| --- | --- |
| Paiements, bannière de cookies | Paramètres Shopify |
| Nom, adresse, SIRET, e-mail, téléphone, médiateur | réglages du thème ; tout manque est surligné en jaune sur les pages légales |
| Fabricant et responsable dans l'Union européenne | à obtenir du fournisseur |
| Fournisseur : anneau du poitrail prouvé, prix livré, délais, provenance, douane comprise | sa réponse, puis un échantillon |
| Vraies photos | les images actuelles sont des images d'ambiance, signalées comme telles ; à comparer avec le vrai harnais |
| Alertes, relances et conversions | partie 5 de `README.md`, applications gratuites |

## 5. Ce que je n'ai pas fait, exprès

- Aucun faux avis, faux stock ni faux compte à rebours : la date affichée est celle où le code s'éteint.
- Aucune fenêtre qui s'ouvre toute seule : le jeu a sa page et ne commence qu'au clic.
- Les codes du jeu ne sont pas secrets, car il n'y a pas de serveur. Ce sont les limites qui protègent la marge : 50 € minimum, une fois par personne, 100 fois chacun, jamais deux remises de commande ensemble.
