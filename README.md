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

## Ce qui ne marche que dans Claude

Le multijoueur, le vocal (dictée), les rôles admin enregistrés et les maisons partagées entre joueurs utilisent des services fournis par la page Claude du jeu. Sur GitHub Pages, le jeu tourne **en solo** : tout le reste fonctionne, et la progression est sauvegardée dans le navigateur de chaque joueur. Pour un vrai multijoueur hors de Claude, il faudrait ajouter un serveur (par exemple WebSocket avec Node.js) et un service de voix (WebRTC).

## Structure

- `index.html` : interface et styles
- `js/core.js` : outils, données, rendu, paramètres
- `js/char.js` : personnages et vêtements
- `js/car.js` : véhicules
- `js/world.js` : ville, maisons, campagne, docks, intérieurs
- `js/inv.js` : objets et inventaire
- `js/net.js` : multijoueur, vocal, admin (actif seulement dans Claude)
- `js/ui.js` : menus, téléphone, cartes, création, paramètres, panneau admin
- `js/game.js` : règles, IA, entrées, boucle de jeu
