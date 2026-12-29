# Tirpa, repères de design

**Idée.** Il tire : la laisse se tend, le mot s'étire, le prénom est cousu. Et toute la boutique s'habille de la couleur choisie.

**On comprend en trois secondes.** Le premier écran dit le produit (« Harnais anti-traction, à son prénom »), le montre, donne son prix et un seul bouton. Une boutique, pas une application : ni barre d'étapes, ni cases à cocher, ni formulaire avant d'avoir compris ce qu'on achète. La barre des quatre étapes existe toujours, éteinte : Paramètres du thème, Navigation.

**L'ordre.** Accueil : le produit, pourquoi il tire moins, les deux formules, le jeu, les questions. Fiche : les photos, trois raisons, les choix, le bouton, puis les films et la comparaison. Le mini-jeu vient après le bouton et les volets : rien ne détourne de l'achat. Tout ce qui explique sans servir à choisir va sur « Comment ça marche ».

**Six mondes.** Chaque harnais a son monde, sur `<html data-monde="…">` : orange sur citron, noir sur orange, rouge sur rose, rose sur jaune, turquoise sur corail, kaki sur abricot. Les teintes sont en haut de `assets/tirpa.css`. Jamais de blanc : la plus claire s'appelle `--pale` et reste une couleur. Encre `#14171A` pour lire, nuit `#171B3A` pour le petit cinéma.

**Caractères.** Anybody pour les titres (sa largeur varie, c'est notre signature), Instrument Sans pour lire. Phrases normales, pas de capitales sauf sur la plaque.

**Repères visuels.** La laisse, la plaque noire cousue, le bouton à couture pointillée, le bord cranté comme du feutre coupé, les chiens dessinés (`assets/chien.js`).

**Images.** Les chiens en photo ne bougent jamais : c'est le décor dessiné qui s'anime. Le prénom est écrit par le code (`snippets/vue.liquid`). Quatre portraits par couleur, `meute1` à `meute4`, signalés comme images d'ambiance. Sur la fiche, cinq photos et jamais de film au milieu : le harnais, l'anneau du poitrail, un chien qui le porte, la plaque, le pack. Chacune a sa légende, et le prénom et la couleur suivent partout. Sur ordinateur elles sont toutes visibles, sur téléphone on les glisse. Une vue de plus doit montrer quelque chose de nouveau. Avant de vendre, ajouter au produit de vraies photos du fournisseur.

**Films.** Huit films en motion design, sans voix, compréhensibles sans le son. Chacun répond à une question et se trouve là où on se la pose : un sur l'accueil, quatre sur la fiche dans leur propre section, quatre sur « Comment ça marche ». Les films 4, 6 et 7 restent hors du site : ils montrent de trop près un harnais qui n'est pas le modèle vendu. Un seul joue à la fois. Ni prix, ni code, ni phrase qui pousse un enfant à acheter.

**Deux gestes à nous.** Le prénom se tape directement sur la plaque, posée sur le tissu de la couleur choisie. La taille se choisit avec les chiens, dessinés à la même échelle, chacun debout sur sa lettre.

**Mouvement.** Une idée par section. Tout s'arrête avec le bouton pause ou si le visiteur préfère moins d'animations.

**Offres.** Une date affichée est vraie, une limite affichée est appliquée par Shopify. Pas de faux avis, de faux stock, de compte à rebours qui repart ni de prix barré inventé.

**Écriture.** Vouvoiement, phrases courtes, limites du produit dites franchement. Ne rien promettre que le fournisseur n'a pas confirmé.

**Où changer quoi.** Prix, stock et photos : produits Shopify. Délais, tailles, offres, mentions légales : réglages du thème. Textes : éditeur de thème, section par section.
