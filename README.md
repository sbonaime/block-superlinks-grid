# Super Links Grid for Wiki.js

A custom Wiki.js block based on Links Grid, with image icons, multiple buttons per card, a maximum number of cards per row, and alignment for an incomplete final row.

On hover, cards lift slightly with a smooth transition and show a soft background tint using their color, or the wiki's primary color when no color is specified, as well as a shadow. This works in both light and dark modes.

## Installation

The block uses the Lit API and `.wkblock` format described in the [custom blocks documentation](https://docs.js.wiki/dev/blocks). Package it using the source code of the **same Wiki.js version as your instance**.

1. Get the source code for your version of [Wiki.js](https://github.com/Requarks/wiki) and install the dependencies in its `blocks` directory as described in the Wiki.js documentation.
2. Copy this project's [`block-super-links-grid`](./block-super-links-grid) directory into the Wiki.js `blocks` directory, alongside `block-links-grid`.
3. In the Wiki.js `blocks` directory, run:

   ```sh
   npm run package -- block-super-links-grid
   ```

4. In the Wiki.js administration area, open **Content Blocks**, then **Install Block...**, and import `blocks/packages/block-super-links-grid.wkblock`. Enable the block if needed.

The official packager includes Lit, the YAML parser, and Wiki.js shared modules in the package. The source file alone cannot be imported through the administration interface. Not all Wiki.js versions provide the same block system: check that your version includes the `blocks` directory and the packaging command.

To update an existing installation, copy the updated directory, rebuild the package, and import the new version through the administration interface. You may need to reload the page.

The name displayed in the administration area and block picker is `Super Links Grid`. Increment `version` in the component definition after each change. The block identifier and `::block-super-links-grid` syntax remain unchanged.

To run the tests with Node.js 26 after copying the directory into Wiki.js:

```sh
node --test block-super-links-grid/component.test.mjs
```

## Usage

Insert the block in a Markdown page, retaining the fenced YAML code block:

````markdown
::block-super-links-grid{columns="3" alignment="center" cardSize="2"}
```yaml
- title: Aviation Weather
  url: https://aerometeo.fr/
  description: "**Mission prep** — check the [weather](https://aerometeo.fr/)."
  icon: /media/icon.png
  iconsize: 50
  color: yellow

- title: Google
  url: https://google.com
  description: Search the web
  icon: https://example.com/google.png
  color: yellow

- title: Documentation
  description: Mission preparation
  icon: 'mdi:book-open-variant'
  icon_color: red
  color: blue
  buttonLayout: vertical
  buttons:
    - title: Getting Started
      url: /getting-started
      color: blue
      shape: rectangle
    - title: Guides
      url: /guides
      color: red
```
::
````

YAML indentation requires **spaces**, not tabs. See [`example.md`](./example.md) for a more complete example.

### Block parameters

| Parameter | Default | Description |
| --- | --- | --- |
| `columns` | `0` | Maximum cards per row, from 1 to 100. `0` chooses automatically. Narrow screens may show fewer cards. |
| `alignment` | `left` | Align the final incomplete row: `left`, `center`, or `right`. Full rows are unchanged. Alignment is relative to the grid's column tracks, which can occupy less than the available width when `maxWidth` is a fixed size. |
| `minWidth` | `300px` | Desired minimum card width. A card can be narrower if the container itself is narrower. |
| `maxWidth` | `1fr` | Maximum column width, as a CSS length or `fr` fraction. |
| `maxHeight` | empty | Maximum card height, as a CSS length. The card scrolls if its content exceeds this height. |
| `cardSize` | `1` | Card size level from 1 to 5; fractional values are supported. Each level adds 25% to the base size, so `5` doubles it. Scales the minimum card width, text, icons, cover height and spacing. |

`minWidth` takes precedence over the requested number of columns: fewer cards are shown when space is limited. `cardSize` scales `minWidth`, but cards can still be narrower on small screens. `maxWidth` can limit card width even when space remains available, and `maxHeight` remains an explicit limit on card height. The default `left` preserves the original automatic card expansion; `center` and `right` reserve empty column tracks so an incomplete row can be aligned.

### Card fields

| Field | Description |
| --- | --- |
| `title`, `description` | Card text. Descriptions support inline Markdown for **bold**, *italic*, `code`, and `[links](/page)`. Link destinations use the same safe URL rules as card links. Raw HTML is displayed as text, not rendered. |
| `url` | Optional card link: a Wiki.js path, HTTP(S) URL, `mailto:` or `tel:`. Buttons remain usable without a card link. |
| `icon` | Emoji such as `📨`, an MDI name such as `mdi-account-group`, an Iconify name such as `mdi:home`, an HTTP(S) URL, a Wiki.js file path such as `/media/icon.png`, or an `img:/...` reference. MDI names use the same icon source as their `mdi:account-group` equivalent. File paths are resolved from the file manager root: `/media/icon.png` becomes `/_files/media/icon.png`. Full URLs and server paths such as `/_files/...` or `/_assets/...` are unchanged. For a file named like an MDI icon without an extension, use a leading `/` or `img:`. |
| `iconsize` | Optional positive percentage for each card: `100` is the image's natural size, `50` is half, and `200` is double. Aspect ratio is preserved and the image is reduced as needed to fit the card. Without this field, the previous default size is preserved. For Iconify icons and emoji, the percentage applies to the block's usual icon size. |
| `icon_color` | Optional Tailwind color name, e.g. `red` or `blue`, for an MDI or Iconify icon that uses `currentColor`. Overrides the icon's card `color` without changing the border, tags, or buttons. If omitted, the icon uses the card color or the wiki's primary color. Image icons, emoji, and colors built into multicolor icons are not recolored. |
| `image` | Optional cover image, as in Links Grid. A file path is resolved to `/_files/`. |
| `color` | Supported color name for cards, icons, and buttons. Colors the border, tags, and Iconify icons unless `icon_color` overrides the icon color. Available colors: <br> `red` $\color{#ef4444}{\blacksquare}$ · `orange` $\color{#f97316}{\blacksquare}$ · `amber` $\color{#f59e0b}{\blacksquare}$ · `yellow` $\color{#eab308}{\blacksquare}$ · `lime` $\color{#84cc16}{\blacksquare}$ · `green` $\color{#22c55e}{\blacksquare}$ · `emerald` $\color{#10b981}{\blacksquare}$ <br> `teal` $\color{#14b8a6}{\blacksquare}$ · `cyan` $\color{#06b6d4}{\blacksquare}$ · `sky` $\color{#0ea5e9}{\blacksquare}$ · `blue` $\color{#3b82f6}{\blacksquare}$ · `indigo` $\color{#6366f1}{\blacksquare}$ · `violet` $\color{#8b5cf6}{\blacksquare}$ · `purple` $\color{#a855f7}{\blacksquare}$ <br> `fuchsia` $\color{#d946ef}{\blacksquare}$ · `pink` $\color{#ec4899}{\blacksquare}$ · `rose` $\color{#f43f5e}{\blacksquare}$ · `slate` $\color{#64748b}{\blacksquare}$ · `gray` $\color{#6b7280}{\blacksquare}$ · `zinc` $\color{#71717a}{\blacksquare}$ · `neutral` $\color{#737373}{\blacksquare}$ <br> `stone` $\color{#78716c}{\blacksquare}$ · `mauve` $\color{#79707c}{\blacksquare}$ · `olive` $\color{#787c5d}{\blacksquare}$ · `mist` $\color{#707c80}{\blacksquare}$ · `taupe` $\color{#80736e}{\blacksquare}$ |
| `tags` | A string or list of strings. |
| `buttons` | Optional list of buttons. |
| `buttonLayout` | Optional per-card button arrangement: `horizontal` (default) places buttons side by side and wraps them when needed; `vertical` stacks them. |

Each button requires a `title` and `url`, and may have a `color` and a `shape`: `round` (the default pill shape), `rounded`, or `rectangle`. Without a color, the button uses the card color or the wiki's primary color. Buttons appear below the description, or below the title if there is no description, aligned with the text rather than the icon. They are separate links from the main card link and remain keyboard accessible.

YAML errors and unrecognized URLs, colors, shapes, button layouts, alignment values, or card sizes are displayed on the page. Links accept only HTTP(S), `mailto:`, and `tel:` URLs; images accept only HTTP(S), including relative paths.
