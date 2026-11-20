# Super Links Grid pour Wiki.js

Bloc personnalisé Wiki.js qui reprend le principe de Links Grid et ajoute des icônes sous forme d'images, plusieurs boutons par carte et un nombre maximal de cartes par ligne.

## Installation

Le bloc utilise l'API Lit et le format `.wkblock` décrits dans la [documentation des blocs personnalisés](https://docs.js.wiki/dev/blocks). Il doit être empaqueté avec le code source de la **même version de Wiki.js que votre instance**.

1. Récupérez le code source de votre version de [Wiki.js](https://github.com/Requarks/wiki) et installez les dépendances du répertoire `blocks` selon sa documentation.
2. Copiez le dossier [`block-super-links-grid`](./block-super-links-grid) de ce projet dans le dossier `blocks` de Wiki.js, à côté de `block-links-grid`.
3. Dans le dossier `blocks` de Wiki.js, exécutez :

   ```sh
   npm run package -- block-super-links-grid
   ```

4. Dans l'administration de Wiki.js, ouvrez **Content Blocks**, puis **Install Block...** et importez `blocks/packages/block-super-links-grid.wkblock`. Activez le bloc si nécessaire.

Le compilateur officiel inclut Lit, le lecteur YAML et les modules partagés de Wiki.js dans le paquet. Le fichier source seul ne peut pas être importé directement depuis l'administration. Les versions de Wiki.js ne proposent pas toutes le même système de blocs : vérifiez que votre version dispose bien du répertoire `blocks` et de la commande de packaging.

## Utilisation

Insérez le bloc dans une page Markdown, en conservant le bloc de code YAML :

````markdown
::block-super-links-grid{columns="3"}
```yaml
- title: Météo Aéronautique
  url: https://aerometeo.fr/
  description: Préparation de mission
  icon: /media/icon
  color: yellow

- title: Google
  url: https://google.com
  description: Préparation de mission
  icon: https://example.com/google.png
  color: yellow

- title: Documentation
  description: Préparation de mission
  icon: /media/icon
  buttons:
    - title: Premiers pas
      url: /getting-started
      color: blue
      shape: rectangle
    - title: Guides
      url: /guides
      color: red
```
::
````

Le YAML exige des **espaces**, pas de tabulations pour l'indentation. Un exemple plus complet se trouve dans [`exemple.md`](./exemple.md).

### Paramètres du bloc

| Paramètre | Défaut | Description |
| --- | --- | --- |
| `columns` | `0` | Nombre maximal de cartes par ligne, de 1 à 100. `0` laisse le navigateur choisir automatiquement. Sur un écran étroit, le nombre peut être inférieur. |
| `minWidth` | `300px` | Largeur minimale souhaitée d'une carte. Une carte peut être plus étroite si le conteneur lui-même l'est. |
| `maxWidth` | `1fr` | Largeur maximale d'une colonne, en longueur CSS ou en fraction `fr`. |
| `maxHeight` | vide | Hauteur maximale de la carte, en longueur CSS. Si son contenu dépasse, la carte défile. |

`minWidth` reste prioritaire sur le nombre de colonnes : si la place manque, moins de cartes sont affichées. `maxWidth` peut limiter la largeur des cartes même lorsque de la place reste disponible.

### Champs d'une carte

| Champ | Description |
| --- | --- |
| `title`, `description` | Texte de la carte. |
| `url` | Lien facultatif de la carte : chemin Wiki.js, URL HTTP(S), `mailto:` ou `tel:`. Sans lien, les boutons restent utilisables. |
| `icon` | URL HTTP(S), chemin local comme `/media/icon`, référence `img:/...`, ou nom Iconify comme `mdi:home`. Une URL locale est utilisée telle quelle ; pour un fichier du gestionnaire Wiki.js, utiliser son URL servie, par exemple `/_files/media/icon.png`. L'image est contenue dans un cadre carré, sans déformation. |
| `image` | Image de couverture facultative, comme dans Links Grid. Un chemin de fichier est résolu vers `/_files/`. |
| `color` | Nom de couleur Tailwind en minuscules, par exemple `yellow`, `blue`, `red`, `slate`. Colore le bord, les tags et les icônes Iconify. |
| `tags` | Une chaîne ou une liste de chaînes. |
| `buttons` | Liste facultative de boutons. |

Chaque bouton possède un `title` et une `url` obligatoires, un `color` facultatif et une `shape` facultative : `round` (par défaut, en forme de pilule), `rounded` ou `rectangle`. Sans couleur, le bouton utilise celle de la carte, sinon la couleur principale du wiki. Les boutons sont des liens distincts du lien principal : ils restent indépendants et accessibles au clavier.

Les erreurs YAML, URL, couleurs ou formes non reconnues sont signalées dans la page. Les URL de liens acceptent uniquement HTTP(S), `mailto:` et `tel:` ; les images uniquement HTTP(S), y compris les chemins relatifs.
