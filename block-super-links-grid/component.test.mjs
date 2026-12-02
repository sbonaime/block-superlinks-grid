import assert from 'node:assert/strict'
import { test } from 'node:test'

globalThis.window = {
  location: { href: 'https://wiki.example/page' },
  customElements: { define() {} }
}

const { BlockSuperLinksGridElement } = await import('./component.js')

test('displays the block name without the version', () => {
  const definition = BlockSuperLinksGridElement.definition
  assert.equal(definition.block, 'super-links-grid')
  assert.equal(definition.name, 'Super Links Grid')
})

function readCards(source) {
  const host = {
    querySelector: () => ({ textContent: source }),
    _loadIcons: () => {}
  }
  BlockSuperLinksGridElement.prototype._readCards.call(host)
  return host
}

test('resolves local image icons through the Wiki.js file route', () => {
  const host = readCards(`
- title: Example Item
  url: catalog/items/example
  icon: /media/items/example/icon.png
- icon: media/example.png
- icon: img:/media/example.png
- icon: /_files/media/example.png
- icon: img:/_assets/icons/example.png
- icon: https://example.com/icon.png?size=64
- icon: //example.com/icon.png
- icon: 'mdi:home'
`)
  assert.deepEqual(host._errors, [])
  assert.deepEqual(host._cards.map(card => card.iconImage), [
    '/_files/media/items/example/icon.png',
    '/_files/media/example.png',
    '/_files/media/example.png',
    '/_files/media/example.png',
    '/_assets/icons/example.png',
    'https://example.com/icon.png?size=64',
    '//example.com/icon.png',
    ''
  ])
  assert.equal(host._cards[7].icon, 'mdi:home')
})

test('loads mdi-prefixed names through the same Iconify endpoint as colon names', async () => {
  const host = readCards(`
- icon: mdi-account-group
  iconsize: 150
- icon: 'mdi:account-group'
- icon: mdi-account-group.png
- icon: /mdi-account-group
- icon: img:mdi-account-group
`)
  assert.deepEqual(host._errors, [])
  assert.deepEqual(host._cards.slice(0, 2).map(card => card.icon), ['mdi:account-group', 'mdi:account-group'])
  assert.deepEqual(host._cards.slice(2).map(card => card.iconImage), [
    '/_files/mdi-account-group.png', '/_files/mdi-account-group', '/_files/mdi-account-group'
  ])
  const previousFetch = globalThis.fetch
  const requests = []
  globalThis.fetch = async url => {
    requests.push(url)
    return { ok: true, text: async () => '<svg></svg>' }
  }
  try {
    const cards = host._cards.slice(0, 2)
    let updated = false
    await BlockSuperLinksGridElement.prototype._loadIcons.call({
      _cards: cards,
      requestUpdate: () => { updated = true }
    }, cards)
    assert.deepEqual(requests, ['/_icons/mdi/account-group.svg'])
    assert.deepEqual(cards.map(card => card.svg), ['<svg></svg>', '<svg></svg>'])
    assert.equal(updated, true)
    const rendered = BlockSuperLinksGridElement.prototype._card.call(
      { _rowOffset: 0, maxHeight: '' }, cards[0], 0
    )
    const icon = rendered.values.find(value => value?.strings?.join('').includes('class="icon '))
    assert.equal(icon.values[1].values[0].width, 'calc(1.5 * 1.75em)')
  } finally {
    globalThis.fetch = previousFetch
  }
})

test('renders emoji icons without resolving them as files or fetching Iconify icons', async () => {
  const host = readCards(`
- title: Mail
  icon: 📨
  iconsize: 200
- icon: 👩🏽‍💻
- icon: 🇫🇷
- icon: '1️⃣'
- icon: /media/📨.png
- icon: 'mdi:home'
`)
  assert.deepEqual(host._errors, [])
  assert.deepEqual(host._cards.map(card => card.emoji), ['📨', '👩🏽‍💻', '🇫🇷', '1️⃣', '', ''])
  assert.equal(host._cards[4].iconImage, '/_files/media/📨.png')
  assert.equal(host._cards[5].icon, 'mdi:home')

  const emojiCard = host._cards[0]
  const rendered = BlockSuperLinksGridElement.prototype._card.call(
    { _rowOffset: 0, maxHeight: '' }, emojiCard, 0
  )
  const icon = rendered.values.find(value => value?.strings?.join('').includes('class="icon '))
  const emoji = icon.values.find(value => value?.strings?.join('').includes('class="emoji"'))
  assert.equal(emoji.values[1], '📨')
  assert.equal(emoji.values[0].values[0].fontSize, 'calc(2 * 1.75em)')

  let updated = false
  const cards = [emojiCard]
  await BlockSuperLinksGridElement.prototype._loadIcons.call({
    _cards: cards,
    requestUpdate: () => { updated = true }
  }, cards)
  assert.equal(updated, true)
})

test('rejects unsafe image protocols and preserves the cover image', () => {
  const host = readCards(`
- icon: 'javascript:alert(1)'
  image: /media/cover.png
- icon: 'data:text/html,test'
`)
  assert.equal(host._cards[0].image, '/_files/media/cover.png')
  assert.equal(host._cards[0].iconImage, '')
  assert.equal(host._cards[1].iconImage, '')
  assert.equal(host._errors.length, 2)
})

test('parses button layouts per card and reports unknown values', () => {
  const host = readCards(`
- title: Default
- title: Horizontal
  buttonLayout: horizontal
- title: Vertical
  buttonLayout: vertical
- title: Invalid
  buttonLayout: diagonal
`)
  assert.deepEqual(host._cards.map(card => card.buttonLayout), [
    'horizontal', 'horizontal', 'vertical', 'horizontal'
  ])
  assert.deepEqual(host._errors, ['Card 4: buttonLayout must be horizontal or vertical.'])
})

test('accepts positive icon sizes per card and reports invalid values', () => {
  const host = readCards(`
- icon: /photo.png
  iconsize: 50
- icon: /photo.png
  iconsize: 100
- icon: /photo.png
  iconsize: 200
- icon: /photo.png
- icon: /photo.png
  iconsize: 0
- icon: /photo.png
  iconsize: -1
- icon: /photo.png
  iconsize: nope
`)
  assert.deepEqual(host._cards.map(card => card.iconSize), [50, 100, 200, null, null, null, null])
  assert.equal(host._errors.length, 3)
  assert.ok(host._errors.every(error => error.includes('iconsize must be a positive number')))
})

test('scales the natural image width only when iconsize is present', () => {
  for (const [size, expected] of [[50, 80], [100, 160], [200, 320]]) {
    const card = { iconSize: size, iconWidth: 0 }
    let updated = false
    BlockSuperLinksGridElement.prototype._iconLoaded.call(
      { requestUpdate: () => { updated = true } },
      { currentTarget: { naturalWidth: 160 } },
      card
    )
    assert.equal(card.iconWidth, expected)
    assert.equal(updated, true)
  }
  const card = { iconSize: null, iconWidth: 0 }
  BlockSuperLinksGridElement.prototype._iconLoaded.call(
    { requestUpdate: () => assert.fail('Default icon size must not change') },
    { currentTarget: { naturalWidth: 160 } },
    card
  )
  assert.equal(card.iconWidth, 0)
})

test('aligns only an incomplete final row within the grid tracks', () => {
  const previous = globalThis.getComputedStyle
  globalThis.getComputedStyle = () => ({
    gridTemplateColumns: '100px 100px 100px',
    columnGap: '8px'
  })
  try {
    const host = {
      _observedGrid: {},
      _cards: Array(4),
      alignment: 'center',
      _rowOffset: 0,
      _lastRowStart: 0
    }
    BlockSuperLinksGridElement.prototype._updateAlignment.call(host)
    assert.equal(host._lastRowStart, 3)
    assert.equal(host._rowOffset, 108)
    host.alignment = 'right'
    BlockSuperLinksGridElement.prototype._updateAlignment.call(host)
    assert.equal(host._rowOffset, 216)
    host._cards = Array(6)
    BlockSuperLinksGridElement.prototype._updateAlignment.call(host)
    assert.equal(host._rowOffset, 0)
    host._cards = Array(2)
    host.alignment = 'left'
    BlockSuperLinksGridElement.prototype._updateAlignment.call(host)
    assert.equal(host._rowOffset, 0)
  } finally {
    globalThis.getComputedStyle = previous
  }
})
