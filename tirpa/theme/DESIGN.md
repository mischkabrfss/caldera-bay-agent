# Tirpa, repères de design

**Idée.** Il tire : la laisse se tend, le mot s'étire, le prénom est cousu. Et toute la boutique s'habille de la couleur choisie.

**Le chemin.** Quatre étapes en haut de chaque page : prénom, taille, mini-jeu (pendant l'événement), panier. Une page par étape, un seul gros bouton par page, et il mène à la suivante. Le chien marche jusqu'à l'étape où l'on est. L'accueil reste court : tout ce qui explique sans servir à choisir va sur « Comment ça marche ».

**Six mondes.** Chaque harnais a son monde, sur `<html data-monde="…">` : orange sur citron, noir sur orange, rouge sur rose, rose sur jaune, turquoise sur corail, kaki sur abricot. Les teintes sont en haut de `assets/tirpa.css`. Jamais de blanc : la plus claire s'appelle `--pale` et reste une couleur. Encre `#14171A` pour lire, nuit `#171B3A` pour le petit cinéma.

**Caractères.** Anybody pour les titres (sa largeur varie, c'est notre signature), Instrument Sans pour lire. Phrases normales, pas de capitales sauf sur la plaque.

**Repères visuels.** La laisse, la plaque noire cousue, le bouton à couture pointillée, le bord cranté comme du feutre coupé, les chiens dessinés (`assets/chien.js`).

**Images.** Les chiens en photo ne bougent jamais : c'est le décor dessiné qui s'anime. Le prénom est écrit par le code (`snippets/vue.liquid`). Quatre portraits par couleur, `meute1` à `meute4`, signalés comme images d'ambiance. Sur la fiche, deux seulement : les films dessinés passent devant. Avant de vendre, ajouter au produit de vraies photos du fournisseur.

**Films.** Huit films en motion design, sans voix, compréhensibles sans le son. Chacun répond à une question et se trouve là où on se la pose : galerie de la fiche, réponses, accueil. Un seul joue à la fois. Ni prix, ni code, ni phrase qui pousse un enfant à acheter.

**Mouvement.** Une idée par section. Tout s'arrête avec le bouton pause ou si le visiteur préfère moins d'animations.

**Offres.** Une date affichée est vraie, une limite affichée est appliquée par Shopify. Pas de faux avis, de faux stock, de compte à rebours qui repart ni de prix barré inventé.

**Écriture.** Vouvoiement, phrases courtes, limites du produit dites franchement. Ne rien promettre que le fournisseur n'a pas confirmé.

**Où changer quoi.** Prix, stock et photos : produits Shopify. Délais, tailles, offres, mentions légales : réglages du thème. Textes : éditeur de thème, section par section.
