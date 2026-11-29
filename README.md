# Port-Soleil RP

Jeu de rôle en 3D dans le navigateur, façon serveur FiveM : création de personnage, ville avec trafic et piétons, voitures et concession, maisons avec coffre, métiers (livreur, policier), braquages, police, faim et soif, téléphone, radio, inventaire en cases, récolte et revente, blanchiment.

Fait avec [Three.js](https://threejs.org) (chargé depuis jsDelivr). Aucune installation, aucun serveur : ce ne sont que des fichiers statiques.

## Jouer

Ouvrez `index.html` dans un navigateur récent (Chrome, Edge, Firefox), ou publiez le dépôt avec GitHub Pages (voir plus bas).

Commandes par défaut : ZQSD pour bouger, E pour interagir, F pour les véhicules, Tab pour l'inventaire, M pour la carte, H pour l'aide, Échap pour le menu et les paramètres. Toutes les touches se modifient dans Échap › Paramètres.

## Publier avec GitHub Pages

1. Créez un dépôt sur GitHub, par exemple `port-soleil-rp`.
2. Déposez-y tout le contenu de ce dossier (`index.html`, le dossier `js`, `README.md`, `.nojekyll`). Sur la page du dépôt : **Add file › Upload files**, glissez les fichiers, puis **Commit changes**.
3. Allez dans **Settings › Pages**. Dans **Build and deployment**, choisissez **Deploy from a branch**, la branche `main` et le dossier `/ (root)`, puis **Save**.
4. Après une ou deux minutes, le jeu est en ligne à l'adresse `https://VOTRE-PSEUDO.github.io/port-soleil-rp/`.

## Multijoueur et vocal

Sur le site, le multijoueur passe par [PeerJS](https://peerjs.com) : le premier joueur connecté devient automatiquement l'hôte, les autres s'y connectent, et si l'hôte part un autre joueur prend le relais. Aucun serveur à installer.

Le vocal utilise le vrai micro (WebRTC) : maintenez N pour parler aux joueurs proches (K change la portée), B pour parler à la radio, entendue à toute distance par ceux qui sont sur la même fréquence. Le navigateur demande l'autorisation du micro la première fois.

Limites : les connexions sont directes entre joueurs, donc certains réseaux très fermés (entreprise, certains partages de connexion 4G) peuvent bloquer la voix ou la connexion. Les maisons et la progression restent enregistrées dans le navigateur de chaque joueur.

## Admin

Le panneau admin (F9) est réservé aux fondateurs listés dans `config.js`. Chaque joueur a un identifiant (Échap › menu pause). Pour devenir fondateur, ajoutez le vôtre dans `adminIds`. Le fondateur attribue ensuite les rôles (Policier, Modérateur, Admin) et les permissions depuis le panneau : ces décisions sont signées, donc les autres joueurs ne peuvent pas les falsifier.

Changer `server` dans `config.js` crée une ville séparée.

## Structure

- `index.html` : interface et styles
- `js/core.js` : outils, données, rendu, paramètres
- `js/char.js` : personnages et vêtements
- `js/car.js` : véhicules
- `js/world.js` : ville, maisons, campagne, docks, intérieurs
- `js/inv.js` : objets et inventaire
- `js/net.js` : multijoueur, vocal, admin
- `config.js` : fondateurs et nom du serveur
- `js/ui.js` : menus, téléphone, cartes, création, paramètres, panneau admin
- `js/game.js` : règles, IA, entrées, boucle de jeu
