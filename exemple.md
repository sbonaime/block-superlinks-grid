# Exemple de page Wiki.js

````markdown
::block-super-links-grid{columns="3" minWidth="240px" maxWidth="1fr"}
```yaml
- title: Météo Aéronautique
  url: https://aerometeo.fr/
  description: Préparation de mission
  icon: /media/icon
  color: yellow

- title: Google
  url: https://google.com
  description: Recherche
  icon: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Google_2015_logo.svg/3840px-Google_2015_logo.svg.png?utm_source=fr.wikipedia.org&utm_campaign=index&utm_content=thumbnail'
  color: yellow

- title: Documentation
  description: Préparation de mission
  icon: /media/icon
  buttons:
    - title: button one
      url: /getting-started
      color: blue
      shape: rectangle
    - title: button two
      url: /guides
      color: red

- title: Ressources
  url: /resources
  description: La carte et ses boutons ont des liens distincts.
  icon: 'mdi:book-open-variant'
  color: violet
  tags:
    - Référence
  buttons:
    - title: Support
      url: https://example.com/support
      color: green
      shape: rounded
```
::
````
