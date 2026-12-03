# Wiki.js page example

````markdown
::block-super-links-grid{columns="3" alignment="center" minWidth="240px" maxWidth="1fr" cardSize="2"}
```yaml
- title: Aviation Weather
  url: https://aerometeo.fr/
  description: Mission preparation
  icon: /media/icon.png
  iconsize: 50
  color: yellow

- title: Google
  url: https://google.com
  description: Search
  icon: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Google_2015_logo.svg/3840px-Google_2015_logo.svg.png?utm_source=fr.wikipedia.org&utm_campaign=index&utm_content=thumbnail'
  color: yellow

- title: Documentation
  description: Mission preparation
  icon: /media/icon.png
  buttonLayout: vertical
  buttons:
    - title: Button one
      url: /getting-started
      color: blue
      shape: rectangle
    - title: Button two
      url: /guides
      color: red

- title: Resources
  url: /resources
  description: The card and its buttons have separate links.
  icon: 'mdi:book-open-variant'
  color: violet
  icon_color: yellow
  buttonLayout: horizontal
  tags:
    - Reference
  buttons:
    - title: Support
      url: https://example.com/support
      color: green
      shape: rounded
    - title: Guides
      url: /guides
      color: blue

- title: Contact
  url: /contact
  icon: 📨
  iconsize: 100

- title: Team
  url: /team
  icon: mdi-account-group
  color: blue
```
::
````
