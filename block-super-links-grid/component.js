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
const linkProtocols = new Set(['http:', 'https:', 'mailto:', 'tel:'])
const imageProtocols = new Set(['http:', 'https:'])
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
  if (!reference) return { iconImage: '', icon: '' }
  if (/^[a-z0-9-]+:[a-z0-9-]+$/i.test(reference) && !reference.startsWith('img:')) {
    return { iconImage: '', icon: reference }
  }
  const iconImage = safeUrl(reference.startsWith('img:') ? reference.slice(4) : reference, imageProtocols)
  return { iconImage, icon: '' }
}

function navigate(event) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const href = event.currentTarget.getAttribute('href')
  if (href?.startsWith('/') && !href.startsWith('//') && !href.startsWith('/_') && globalThis.WIKI_ROUTER) {
    event.preventDefault()
    globalThis.WIKI_ROUTER.push(href)
  }
}

export class BlockSuperLinksGridElement extends LitElement {
  static definition = {
    block: 'super-links-grid',
    version: '1.0.0',
    name: 'Super Links Grid',
    description: 'A grid of links with image icons and multiple buttons per card.',
    icon: 'grid',
    contentEditor: 'code',
    template: `\`\`\`yaml
- title: Getting Started
  url: /getting-started
  description: Your first steps.
  icon: 'mdi:rocket-launch-outline'
  color: blue
  buttons:
    - title: Guides
      url: /guides
      color: blue
\`\`\``,
    props: [
      { name: 'minWidth', type: 'string', label: 'Min Card Width', hint: 'Minimum card width, as a CSS length.', default: '300px' },
      { name: 'maxWidth', type: 'string', label: 'Max Card Width', hint: 'Maximum card width, as a CSS length or fraction.', default: '1fr' },
      { name: 'maxHeight', type: 'string', label: 'Max Card Height', hint: 'Maximum card height, as a CSS length. Leave empty for no limit.', default: '' },
      { name: 'columns', type: 'number', label: 'Cards per row', hint: 'Maximum cards per row; 0 chooses automatically. Narrow screens may show fewer.', default: 0 }
    ]
  }

  static properties = {
    minWidth: { type: String },
    maxWidth: { type: String },
    maxHeight: { type: String },
    columns: { type: Number },
    _cards: { state: true },
    _errors: { state: true }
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
      display: flex;
      flex-direction: column;
      min-width: 0;
      max-height: var(--card-max-height, none);
      overflow: auto;
      background: linear-gradient(#fff, #fafafa);
      border: 1px solid rgba(0, 0, 0, .08);
      border-left: 5px solid var(--accent, transparent);
      border-radius: 5px;
      box-shadow: 0 3px 8px rgba(116, 129, 141, .1);
    }
    :host([dark]) .card {
      background: linear-gradient(#161b22, #0d1117);
      border-color: rgba(0, 0, 0, .5);
      border-left-color: var(--accent, transparent);
    }
    .main { display: flex; flex-direction: column; flex: 1 0 auto; color: var(--q-primary, #1976d2); text-decoration: none; }
    a.main:hover .title { text-decoration: underline; }
    .cover { display: block; width: 100%; min-height: 0; max-height: 200px; object-fit: cover; }
    .body { display: flex; align-items: center; gap: 14px; padding: .75rem 1rem; min-width: 0; }
    .icon { display: flex; align-items: center; justify-content: center; flex: 0 0 1.75em; width: 1.75em; height: 1.75em; color: var(--accent, var(--q-primary, #1976d2)); }
    .icon img, .icon svg { display: block; width: 100%; height: 100%; object-fit: contain; }
    .text { min-width: 0; overflow-wrap: anywhere; }
    .title { font-weight: 500; }
    .description { color: #666; font-size: .8em; }
    :host([dark]) .title { color: var(--color-primary-light, #90caf9); }
    :host([dark]) .description { color: rgba(255, 255, 255, .7); }
    .tags, .buttons { display: flex; flex-wrap: wrap; gap: 4px; padding: 0 1rem .75rem; }
    .tag, .button {
      --badge: var(--accent, var(--q-primary, #1976d2));
      padding: 1px 8px;
      border: 1px solid color-mix(in srgb, var(--badge) 35%, transparent);
      border-radius: 999px;
      background: color-mix(in srgb, var(--badge) 12%, transparent);
      color: color-mix(in srgb, var(--badge) 65%, black);
      font-size: .75em;
      line-height: 1.6;
      text-decoration: none;
      overflow-wrap: anywhere;
    }
    .button { --badge: var(--button-color, var(--accent, var(--q-primary, #1976d2))); }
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
    this.columns = 0
    this._cards = []
    this._errors = []
    this._darkMode = new DarkMode(this)
  }

  connectedCallback() {
    super.connectedCallback()
    this._readCards()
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
      if (text(entry.icon) && !icon.iconImage && !icon.icon) errors.push(`${label}: invalid icon URL or Iconify name.`)
      const image = entry.image ? safeUrl(resolveFilePath(text(entry.image)), imageProtocols) : ''
      if (entry.image && !image) errors.push(`${label}: invalid image URL.`)
      const accent = color(entry.color)
      if (text(entry.color) && !accent) errors.push(`${label}: unknown color "${text(entry.color)}".`)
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
      cards.push({ href, title: text(entry.title), description: text(entry.description), image, ...icon, tags, accent, buttons, svg: '' })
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

  _card(card) {
    const content = html`
      ${card.image ? html`<img class="cover" src="${card.image}" alt="" />` : nothing}
      <div class="body">
        ${card.iconImage || card.icon ? html`<span class="icon">
          ${card.icon ? (card.svg ? unsafeSVG(card.svg) : nothing) : html`<img src="${card.iconImage}" alt="" />`}
        </span>` : nothing}
        <div class="text">
          ${card.title ? html`<div class="title">${card.title}</div>` : nothing}
          ${card.description ? html`<div class="description">${card.description}</div>` : nothing}
        </div>
      </div>
      ${card.tags.length ? html`<div class="tags">${card.tags.map(tag => html`<span class="tag">${tag}</span>`)}</div>` : nothing}`
    return html`
      <li class="card" style=${styleMap({ '--accent': card.accent || undefined })}>
        ${card.href
          ? html`<a class="main" href=${card.href} aria-label=${card.title || card.description ? nothing : card.href} @click=${navigate}>${content}</a>`
          : html`<div class="main">${content}</div>`}
        ${card.buttons.length ? html`<div class="buttons">${card.buttons.map(button => html`
          <a class="button ${button.shape}" style=${styleMap({ '--button-color': button.color || undefined })} href=${button.url} @click=${navigate}>${button.title}</a>
        `)}</div>` : nothing}
      </li>`
  }

  render() {
    const validColumns = Number.isInteger(this.columns) && this.columns >= 0 && this.columns <= 100
    const errors = validColumns ? this._errors : [...this._errors, 'Cards per row must be an integer between 0 and 100.']
    const minWidth = this.minWidth || '300px'
    const maxWidth = this.maxWidth || '1fr'
    const minimum = validColumns && this.columns > 0
      ? `max(${minWidth}, calc(${100 / this.columns}% - ${(this.columns - 1) * 0.5 / this.columns}rem))`
      : minWidth
    return html`
      ${errors.length ? html`<div class="error" role="alert">${errors.map(error => html`<div>${error}</div>`)}</div>` : nothing}
      ${this._cards.length ? html`<ul class="grid" style=${styleMap({
        gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${minimum}), ${maxWidth}))`,
        '--card-max-height': this.maxHeight || undefined
      })}>${this._cards.map(card => this._card(card))}</ul>` : nothing}`
  }
}

window.customElements.define('block-super-links-grid', BlockSuperLinksGridElement)
