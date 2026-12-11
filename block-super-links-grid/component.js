import { LitElement, html, css, nothing } from 'lit'
import { styleMap } from 'lit/directives/style-map.js'
import { unsafeSVG } from 'lit/directives/unsafe-svg.js'
import { load as parseYaml } from 'js-yaml'
import { resolveFilePath } from '../shared/files.js'
import { fetchIcon } from '../shared/icons.js'
import { DarkMode } from '../shared/theme.js'

const colors = {
  red: '#ef4444', orange: '#f97316', amber: '#f59e0b', yellow: '#eab308',
  lime: '#84cc16', green: '#22c55e', emerald: '#10b981', teal: '#14b8a6',
  cyan: '#06b6d4', sky: '#0ea5e9', blue: '#3b82f6', indigo: '#6366f1',
  violet: '#8b5cf6', purple: '#a855f7', fuchsia: '#d946ef', pink: '#ec4899',
  rose: '#f43f5e', slate: '#64748b', gray: '#6b7280', zinc: '#71717a',
  neutral: '#737373', stone: '#78716c', mauve: '#79707c', olive: '#787c5d',
  mist: '#707c80', taupe: '#80736e'
}

const shapes = new Set(['round', 'rectangle', 'rounded'])
const buttonLayouts = new Set(['horizontal', 'vertical'])
const alignments = new Set(['left', 'center', 'right'])
const linkProtocols = new Set(['http:', 'https:', 'mailto:', 'tel:'])
const imageProtocols = new Set(['http:', 'https:'])
const emojiPattern = /^(?:\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?(?:[\u{E0020}-\u{E007E}]+\u{E007F})?(?:\u200D\p{Extended_Pictographic}\uFE0F?\p{Emoji_Modifier}?)*|[\u{1F1E6}-\u{1F1FF}]{2}|[0-9#*]\uFE0F?\u20E3)$/u
const text = value => value == null ? '' : String(value).trim()
const color = value => Object.hasOwn(colors, text(value).toLowerCase())
  ? colors[text(value).toLowerCase()]
  : ''

function safeUrl(value, protocols) {
  const address = text(value)
  if (!address) return ''
  try {
    return protocols.has(new URL(address, window.location.href).protocol) ? address : ''
  } catch {
    return ''
  }
}

function iconReference(value) {
  const reference = text(value)
  if (!reference) return { iconImage: '', icon: '', emoji: '' }
  if (emojiPattern.test(reference)) return { iconImage: '', icon: '', emoji: reference }
  if (/^mdi-[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(reference)) {
    return { iconImage: '', icon: `mdi:${reference.slice(4).toLowerCase()}`, emoji: '' }
  }
  if (/^[a-z0-9-]+:[a-z0-9-]+$/i.test(reference) && !reference.startsWith('img:')) {
    return { iconImage: '', icon: reference, emoji: '' }
  }
  const address = safeUrl(reference.startsWith('img:') ? reference.slice(4) : reference, imageProtocols)
  const iconImage = address ? resolveFilePath(address) : ''
  return { iconImage, icon: '', emoji: '' }
}

function navigate(event) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const href = event.currentTarget.getAttribute('href')
  if (href?.startsWith('/') && !href.startsWith('//') && !href.startsWith('/_') && globalThis.WIKI_ROUTER) {
    event.preventDefault()
    globalThis.WIKI_ROUTER.push(href)
  }
}

function inlineMarkdown(value) {
  const source = text(value)
  const syntax = /\[([^\]\n]+)\]\(([^)\s]+)\)|\*\*([^*\n]+)\*\*|__([^_\n]+)__|`([^`\n]+)`|\*([^*\n]+)\*|_([^_\n]+)_/g
  const parts = []
  let position = 0
  for (const match of source.matchAll(syntax)) {
    const [token, label, address, strongAsterisk, strongUnderscore, code, emphasisAsterisk, emphasisUnderscore] = match
    parts.push(source.slice(position, match.index))
    if (label !== undefined) {
      const href = safeUrl(address, linkProtocols)
      parts.push(href ? html`<a href=${href} @click=${navigate}>${label}</a>` : token)
    } else if (strongAsterisk !== undefined || strongUnderscore !== undefined) {
      parts.push(html`<strong>${strongAsterisk ?? strongUnderscore}</strong>`)
    } else if (code !== undefined) {
      parts.push(html`<code>${code}</code>`)
    } else {
      parts.push(html`<em>${emphasisAsterisk ?? emphasisUnderscore}</em>`)
    }
    position = match.index + token.length
  }
  parts.push(source.slice(position))
  return parts
}

export class BlockSuperLinksGridElement extends LitElement {
  static definition = {
    block: 'super-links-grid',
    version: '1.0.17',
    name: 'Super Links Grid',
    description: 'A grid of links with image icons and multiple buttons per card.',
    icon: 'grid',
    contentEditor: 'code',
    template: `\`\`\`yaml
- title: Getting Started
  description: '**Your first steps** in *Wiki.js*. [Open the guide](/getting-started).'
  url: /getting-started
  icon: 'mdi:rocket-launch-outline'
  iconsize: 50
  icon_color: red
  image: /media/getting-started.png
  color: blue
  tags:
    - guide
    - onboarding
  buttonLayout: vertical # horizontal or vertical
  buttons:
    - title: Quick Start
      url: /quick-start
      color: blue
      shape: round # round, rounded, or rectangle
    - title: Guides
      url: /guides
      color: green
      shape: rounded
    - title: Reference
      url: /reference
      color: purple
      shape: rectangle
\`\`\``,
    props: [
      { name: 'minWidth', type: 'string', label: 'Min Card Width', hint: 'Minimum card width, as a CSS length.', default: '300px' },
      { name: 'maxWidth', type: 'string', label: 'Max Card Width', hint: 'Maximum card width, as a CSS length or fraction.', default: '1fr' },
      { name: 'maxHeight', type: 'string', label: 'Max Card Height', hint: 'Maximum card height, as a CSS length. Leave empty for no limit.', default: '' },
      { name: 'cardSize', type: 'number', label: 'Card Size', hint: 'Size level from 1 to 5. Each level adds 25% to the base size.', default: 1 },
      { name: 'columns', type: 'number', label: 'Cards per row', hint: 'Maximum cards per row; 0 chooses automatically. Narrow screens may show fewer.', default: 0 },
      { name: 'alignment', type: 'select', label: 'Incomplete row alignment', hint: 'Align cards in the last row when it is not full.', options: ['left', 'center', 'right'], default: 'left' }
    ]
  }

  static properties = {
    minWidth: { type: String },
    maxWidth: { type: String },
    maxHeight: { type: String },
    cardSize: { type: Number },
    columns: { type: Number },
    alignment: { type: String },
    _cards: { state: true },
    _errors: { state: true },
    _rowOffset: { state: true },
    _lastRowStart: { state: true }
  }

  static styles = css`
    :host { display: block; }
    .grid {
      display: grid;
      gap: 0.5rem;
      list-style: none;
      padding: 0;
      margin: 0 0 16px;
    }
    .card {
      position: relative;
      display: flex;
      flex-direction: column;
      min-width: 0;
      font-size: var(--card-font-size, 1em);
      max-height: var(--card-max-height, none);
      overflow: auto;
      background: linear-gradient(#fff, #fafafa);
      border: 1px solid rgba(0, 0, 0, .08);
      border-left: 5px solid var(--accent, transparent);
      border-radius: 5px;
      box-shadow: 0 3px 8px rgba(116, 129, 141, .1);
      transition: translate 0.15s ease, box-shadow 0.15s ease;
    }
    :host([dark]) .card {
      background: linear-gradient(#161b22, #0d1117);
      border-color: rgba(0, 0, 0, .5);
      border-left-color: var(--accent, transparent);
      box-shadow: 0 3px 8px rgba(0, 0, 0, .25);
    }
    .card:hover {
      translate: 0 -3px;
      background-color: var(--accent, var(--q-primary, #1976d2));
      background-image: linear-gradient(to bottom, #fff, rgba(255, 255, 255, .95));
      box-shadow: 0 4px 14px rgba(116, 129, 141, .25);
    }
    :host([dark]) .card:hover {
      background-image: linear-gradient(to bottom, #1e232a, color-mix(in srgb, var(--accent, var(--q-primary, #1976d2)) 10%, #161b22));
      box-shadow: 0 4px 14px rgba(0, 0, 0, .45);
    }
    .main { display: block; color: var(--q-primary, #1976d2); text-decoration: none; }
    a.main::after { content: ''; position: absolute; inset: 0; }
    a.main:hover .title { text-decoration: underline; }
    .cover { display: block; width: 100%; min-height: 0; max-height: var(--cover-max-height, 200px); object-fit: cover; }
    .body { display: flex; flex: 1 0 auto; align-items: center; gap: var(--body-gap, 10px); padding: var(--body-padding, .5rem .75rem); min-width: 0; }
    .icon { display: flex; align-items: center; justify-content: center; flex: 0 0 1.75em; width: 1.75em; height: 1.75em; color: var(--icon-color, var(--accent, var(--q-primary, #1976d2))); }
    .icon img, .icon svg { display: block; width: 100%; height: 100%; object-fit: contain; }
    .emoji { font-size: 1.75em; line-height: 1; }
    .icon.scaled { flex: 0 1 auto; min-width: 0; max-width: 100%; height: auto; }
    .icon.scaled img, .icon.scaled svg { width: 100%; height: auto; max-height: var(--icon-max-height, none); object-fit: contain; }
    .text { flex: 1; min-width: 0; overflow-wrap: anywhere; }
    .title { font-weight: 500; }
    .description { color: #666; font-size: .8em; white-space: pre-line; }
    .description a { position: relative; z-index: 1; }
    :host([dark]) .title { color: var(--color-primary-light, #90caf9); }
    :host([dark]) .description { color: rgba(255, 255, 255, .7); }
    .tags, .buttons { display: flex; flex-wrap: wrap; gap: var(--badge-gap, 4px); margin-top: var(--badge-margin, 6px); }
    .buttons.vertical { flex-direction: column; align-items: flex-start; }
    .tag, .button {
      --badge: var(--accent, var(--q-primary, #1976d2));
      padding: var(--badge-padding, 1px 8px);
      border: 1px solid color-mix(in srgb, var(--badge) 35%, transparent);
      border-radius: 999px;
      background: color-mix(in srgb, var(--badge) 12%, transparent);
      color: color-mix(in srgb, var(--badge) 65%, black);
      font-size: .75em;
      line-height: 1.6;
      text-decoration: none;
      overflow-wrap: anywhere;
    }
    .button { position: relative; z-index: 1; --badge: var(--button-color, var(--accent, var(--q-primary, #1976d2))); }
    .button.rectangle { border-radius: 0; }
    .button.rounded { border-radius: 4px; }
    .button:hover { background: color-mix(in srgb, var(--badge) 25%, transparent); }
    .button:focus-visible, a.main:focus-visible { outline: 2px solid var(--q-primary, #1976d2); outline-offset: -2px; }
    :host([dark]) .tag, :host([dark]) .button { color: color-mix(in srgb, var(--badge) 50%, white); background: color-mix(in srgb, var(--badge) 20%, transparent); }
    .error { margin-bottom: 16px; padding: 1rem; color: var(--q-negative, #b91c1c); border: 1px dashed currentColor; border-radius: 5px; }
  `

  constructor() {
    super()
    this.minWidth = '300px'
    this.maxWidth = '1fr'
    this.maxHeight = ''
    this.cardSize = 1
    this.columns = 0
    this.alignment = 'left'
    this._cards = []
    this._errors = []
    this._rowOffset = 0
    this._lastRowStart = 0
    this._resizeObserver = new ResizeObserver(() => this._updateAlignment())
    this._observedGrid = null
    this._darkMode = new DarkMode(this)
  }

  connectedCallback() {
    super.connectedCallback()
    this._readCards()
  }

  disconnectedCallback() {
    super.disconnectedCallback()
    this._resizeObserver.disconnect()
    this._observedGrid = null
  }

  updated() {
    const grid = this.renderRoot.querySelector('.grid')
    if (grid !== this._observedGrid) {
      this._resizeObserver.disconnect()
      this._observedGrid = grid
      if (grid) this._resizeObserver.observe(grid)
    }
    this._updateAlignment()
  }

  _updateAlignment() {
    const grid = this._observedGrid
    let offset = 0
    let start = 0
    if (grid && (this.alignment === 'center' || this.alignment === 'right')) {
      const style = getComputedStyle(grid)
      const widths = style.gridTemplateColumns.split(/\s+/).map(Number.parseFloat)
      const remainder = this._cards.length % widths.length
      if (remainder && widths.every(Number.isFinite)) {
        start = this._cards.length - remainder
        const gap = Number.parseFloat(style.columnGap) || 0
        const remainingWidth = widths.slice(remainder).reduce((sum, width) => sum + width + gap, 0)
        offset = remainingWidth / (this.alignment === 'center' ? 2 : 1)
      }
    }
    if (this._rowOffset !== offset || this._lastRowStart !== start) {
      this._rowOffset = offset
      this._lastRowStart = start
    }
  }

  _readCards() {
    const source = (this.querySelector('pre') ?? this).textContent ?? ''
    this._cards = []
    this._errors = []
    if (!source.trim()) return
    let entries
    try {
      entries = parseYaml(source)
    } catch (error) {
      this._errors = [`Invalid YAML: ${error.reason ?? error.message}`]
      return
    }
    if (!Array.isArray(entries)) {
      this._errors = ['The YAML body must be a list of cards.']
      return
    }
    const errors = []
    const cards = []
    entries.forEach((entry, index) => {
      const label = `Card ${index + 1}`
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
        errors.push(`${label}: expected an object.`)
        return
      }
      const href = safeUrl(entry.url, linkProtocols)
      if (text(entry.url) && !href) errors.push(`${label}: invalid URL.`)
      const icon = iconReference(entry.icon)
      if (text(entry.icon) && !icon.iconImage && !icon.icon && !icon.emoji) errors.push(`${label}: invalid icon URL, Iconify name, or emoji.`)
      let iconSize = null
      if (entry.iconsize != null) {
        if (typeof entry.iconsize === 'number' && Number.isFinite(entry.iconsize) && entry.iconsize > 0) {
          iconSize = entry.iconsize
        } else {
          errors.push(`${label}: iconsize must be a positive number.`)
        }
      }
      const image = entry.image ? safeUrl(resolveFilePath(text(entry.image)), imageProtocols) : ''
      if (entry.image && !image) errors.push(`${label}: invalid image URL.`)
      const accent = color(entry.color)
      if (text(entry.color) && !accent) errors.push(`${label}: unknown color "${text(entry.color)}".`)
      const iconColor = color(entry.icon_color)
      if (text(entry.icon_color) && !iconColor) errors.push(`${label}: unknown icon color "${text(entry.icon_color)}".`)
      const buttonLayout = text(entry.buttonLayout).toLowerCase() || 'horizontal'
      if (!buttonLayouts.has(buttonLayout)) errors.push(`${label}: buttonLayout must be horizontal or vertical.`)
      const buttons = []
      if (entry.buttons != null && !Array.isArray(entry.buttons)) {
        errors.push(`${label}: buttons must be a list.`)
      } else {
        for (const [buttonIndex, button] of (entry.buttons ?? []).entries()) {
          const buttonLabel = `${label}, button ${buttonIndex + 1}`
          if (!button || typeof button !== 'object' || Array.isArray(button)) {
            errors.push(`${buttonLabel}: expected an object.`)
            continue
          }
          const url = safeUrl(button.url, linkProtocols)
          const title = text(button.title)
          const buttonColor = color(button.color)
          const shape = text(button.shape).toLowerCase() || 'round'
          if (!url || !title) {
            errors.push(`${buttonLabel}: a title and a valid URL are required.`)
            continue
          }
          if (text(button.color) && !buttonColor) errors.push(`${buttonLabel}: unknown color "${text(button.color)}".`)
          if (!shapes.has(shape)) errors.push(`${buttonLabel}: unknown shape "${shape}".`)
          buttons.push({ url, title, color: buttonColor, shape: shapes.has(shape) ? shape : 'round' })
        }
      }
      const tags = (Array.isArray(entry.tags) ? entry.tags : [entry.tags]).map(text).filter(Boolean)
      cards.push({ href, title: text(entry.title), description: text(entry.description), image, ...icon, iconSize, iconColor, iconWidth: 0, tags, accent, buttons, buttonLayout: buttonLayouts.has(buttonLayout) ? buttonLayout : 'horizontal', svg: '' })
    })
    this._cards = cards
    this._errors = errors
    this._loadIcons(cards)
  }

  async _loadIcons(cards) {
    await Promise.all(cards.map(async card => {
      if (card.icon) card.svg = await fetchIcon(card.icon)
    }))
    if (this._cards === cards) this.requestUpdate()
  }

  _iconLoaded(event, card) {
    if (card.iconSize !== null && event.currentTarget.naturalWidth) {
      card.iconWidth = Math.min(event.currentTarget.naturalWidth * (card.iconSize / 100), 1000000)
      this.requestUpdate()
    }
  }

  _card(card, index, scale = 1) {
    const iconWidth = card.iconSize === null
      ? undefined
      : card.icon || card.emoji
        ? `${Math.min(card.iconSize / 100, 1000000)} * 1.75em`
        : card.iconWidth ? `${card.iconWidth * scale}px` : undefined
    return html`
      <li class="card" style=${styleMap({
        '--accent': card.accent || undefined,
        transform: this._rowOffset && index >= this._lastRowStart ? `translateX(${this._rowOffset}px)` : undefined
      })}>
        ${card.image ? html`<img class="cover" src="${card.image}" alt="" />` : nothing}
        <div class="body">
          ${card.iconImage || card.icon || card.emoji ? html`<span class="icon ${card.iconSize !== null ? 'scaled' : ''}" style=${styleMap({
            width: (card.icon || card.emoji) && iconWidth ? `calc(${iconWidth})` : iconWidth,
            '--icon-color': card.icon ? card.iconColor || undefined : undefined,
            '--icon-max-height': this.maxHeight ? `calc(${this.maxHeight} - ${scale}rem)` : undefined
          })} aria-hidden="true">
            ${card.emoji ? html`<span class="emoji" style=${styleMap({ fontSize: iconWidth ? `calc(${iconWidth})` : undefined })}>${card.emoji}</span>` : card.icon ? (card.svg ? unsafeSVG(card.svg) : nothing) : html`<img src="${card.iconImage}" alt="" @load=${event => this._iconLoaded(event, card)} />`}
          </span>` : nothing}
          <div class="text">
            ${card.href
              ? html`<a class="main" href=${card.href} aria-label=${card.title ? nothing : card.description || card.href} @click=${navigate}>${card.title ? html`<div class="title">${card.title}</div>` : nothing}</a>`
              : card.title ? html`<div class="main"><div class="title">${card.title}</div></div>` : nothing}
            ${card.description ? html`<div class="description">${inlineMarkdown(card.description)}</div>` : nothing}
            ${card.buttons.length ? html`<div class="buttons ${card.buttonLayout}">${card.buttons.map(button => html`
              <a class="button ${button.shape}" style=${styleMap({ '--button-color': button.color || undefined })} href=${button.url} @click=${navigate}>${button.title}</a>
            `)}</div>` : nothing}
            ${card.tags.length ? html`<div class="tags">${card.tags.map(tag => html`<span class="tag">${tag}</span>`)}</div>` : nothing}
          </div>
        </div>
      </li>`
  }

  render() {
    const validColumns = Number.isInteger(this.columns) && this.columns >= 0 && this.columns <= 100
    const validCardSize = Number.isFinite(this.cardSize) && this.cardSize >= 1 && this.cardSize <= 5
    const scale = validCardSize ? 1 + (this.cardSize - 1) * 0.25 : 1
    const errors = [...this._errors]
    if (!validColumns) errors.push('Cards per row must be an integer between 0 and 100.')
    if (!validCardSize) errors.push('Card size must be a number between 1 and 5.')
    if (!alignments.has(this.alignment)) errors.push('Incomplete row alignment must be left, center or right.')
    const baseMinWidth = this.minWidth || '300px'
    const minWidth = scale === 1 ? baseMinWidth : `calc(${baseMinWidth} * ${scale})`
    const maxWidth = this.maxWidth || '1fr'
    const minimum = validColumns && this.columns > 0
      ? `max(${minWidth}, calc(${100 / this.columns}% - ${(this.columns - 1) * 0.5 / this.columns}rem))`
      : minWidth
    return html`
      ${errors.length ? html`<div class="error" role="alert">${errors.map(error => html`<div>${error}</div>`)}</div>` : nothing}
      ${this._cards.length ? html`<ul class="grid" style=${styleMap({
        gridTemplateColumns: `repeat(${this.alignment === 'center' || this.alignment === 'right' ? 'auto-fill' : 'auto-fit'}, minmax(min(100%, ${minimum}), ${maxWidth}))`,
        '--card-max-height': this.maxHeight || undefined,
        '--card-font-size': `${scale}em`,
        '--cover-max-height': `${200 * scale}px`,
        '--body-gap': `${10 * scale}px`,
        '--body-padding': `${0.5 * scale}rem ${0.75 * scale}rem`,
        '--badge-gap': `${4 * scale}px`,
        '--badge-margin': `${6 * scale}px`,
        '--badge-padding': `${scale}px ${8 * scale}px`
      })}>${this._cards.map((card, index) => this._card(card, index, scale))}</ul>` : nothing}`
  }
}

window.customElements.define('block-super-links-grid', BlockSuperLinksGridElement)
