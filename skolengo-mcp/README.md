# Connecteur Skolengo pour Claude Desktop (Windows)

Permet de demander à Claude : « J'ai quoi comme devoirs cette semaine ? », « Mon emploi du temps demain ? », « Marque le devoir de maths comme fait ».

## Installation (une seule fois)

1. Installer **Node.js LTS** : https://nodejs.org (bouton vert, puis Suivant > Suivant).
2. Copier ce dossier `skolengo-mcp` sur ton PC, par exemple dans `C:\skolengo-mcp`.
3. Ouvrir un terminal dans ce dossier (clic droit dans le dossier > « Ouvrir dans le Terminal »), puis :
   ```
   npm install
   npm run login
   ```
4. Taper le nom de ton établissement, choisir le numéro, te connecter dans le navigateur.
   À la fin, le navigateur demande d'**ouvrir Node.js** : accepte. Une fenêtre affiche « ✅ Connecté ».
5. Dans Claude Desktop : **Paramètres > Développeur > Modifier la config**, et mettre :
   ```json
   {
     "mcpServers": {
       "skolengo": {
         "command": "node",
         "args": ["C:\\skolengo-mcp\\server.js"]
       }
     }
   }
   ```
   (si le fichier contient déjà des `mcpServers`, ajoute seulement le bloc `"skolengo"`).
6. Quitter complètement Claude Desktop (icône près de l'horloge > Quitter), puis le relancer.

## Utilisation
Rien à faire : le jeton se renouvelle tout seul. Si un jour Claude dit « Pas connecté » ou erreur 401, relance `npm run login`.

## Outils fournis
- `devoirs` : devoirs à faire (14 jours par défaut)
- `emploi_du_temps` : cours (7 jours par défaut)
- `marquer_devoir` : coche un devoir comme fait

Le fichier `config.json` contient tes jetons de connexion personnels : ne le partage jamais.
Basé sur la librairie non officielle `scolengo-api`.
