#!/usr/bin/env node
// Checks that the Portuguese (root) and English (en/) documentation match.
//
// Usage: node scripts/check-i18n.mjs
//
// It fails when:
// - a page exists in one language only, or is missing from that language's navigation;
// - the two navigation trees differ in shape, or a page path is listed twice;
// - a page pair differs in frontmatter keys, headings, code blocks, components or table rows;
// - an operation lacks a page in a language, or the two specs differ in anything but wording;
// - a link in a page or in a spec points to the other language, to a missing page or to a missing anchor;
// - English text still carries accented Portuguese.

import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const LANGUAGES = [
  { language: 'pt-BR', prefix: '', spec: 'openapi.json' },
  { language: 'en', prefix: 'en/', spec: 'en/openapi.json' },
]
const [PT, EN] = LANGUAGES
const SITE = 'https://docs.routa.chat'
const PORTUGUESE = /[ãõçáàâéêíóôúÃÕÇÁÀÂÉÊÍÓÔÚ]/

const problems = []
const report = (where, message) => problems.push(`${where}: ${message}`)

const walk = (directory) =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name.startsWith('.') || ['node_modules', 'drafts'].includes(entry.name)) return []
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return walk(path)
    return entry.name.endsWith('.mdx') && !entry.name.endsWith('.draft.mdx') ? [path] : []
  })

// ---------------------------------------------------------------- pages

// The anchor Mintlify gives a heading: the same steps as `slugify` and `cleanHeadingId` in @mintlify/common.
const slugify = (title) => {
  const encoded = encodeURIComponent(title.toLowerCase().trim().replace(/\s+/g, '-'))
  const escaped = /%[0-9A-F]{2}/.test(encoded)
  let slug = escaped ? encoded : encoded.toLowerCase().replace(/&/g, '-and-')
  slug = slug.replace(/([a-zA-Z\d]+)'([ts])(?![a-zA-Z\d])/g, '$1$2')
  slug = slug.replace(escaped ? /[^a-zA-Z\d%_]+/g : /[^a-z\d_]+/g, '-').replace(/^-|-$/g, '')
  return decodeURIComponent(slug).replace(/[?,;:!'"()[\]{}]/g, '')
}

// Mintlify turns straight quotes and three dots into typographic ones before it builds the anchor. Code is left alone.
const typographic = (text) =>
  text
    .replace(/(?<=[\p{L}\d])'(?=\p{L})/gu, '’')
    .replace(/"([^"]*)"/g, '“$1”')
    .replace(/'([^']*)'/g, '‘$1’')
    .replace(/\.\.\./g, '…')

const plainText = (markdown) =>
  markdown
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .split('`')
    .map((part, i) => (i % 2 ? part : typographic(part).replace(/\*+/g, '')))
    .join('')

const parsePage = (file) => {
  const source = readFileSync(join(root, file), 'utf8')
  const frontmatter = {}
  const head = source.match(/^---\n([\s\S]*?)\n---\n/)
  for (const line of head?.[1].split('\n') ?? []) {
    const pair = line.match(/^(\w+):\s*(.*)$/)
    if (pair) frontmatter[pair[1]] = pair[2].replace(/^"(.*)"$/, '$1')
  }

  const prose = []
  const fences = []
  let fence
  for (const line of source.slice(head?.[0].length ?? 0).split('\n')) {
    const mark = line.match(/^\s*(`{3,}|~{3,})\s*([^\s`]*)/)
    if (fence) {
      if (mark && mark[1][0] === fence[0] && mark[1].length >= fence.length && !mark[2]) fence = undefined
    } else if (mark) {
      fence = mark[1]
      fences.push(mark[2])
    } else prose.push(line)
  }

  const text = prose.join('\n')
  const headings = []
  const anchors = new Set()
  for (const [, hashes, title] of text.matchAll(/^\s*(#{1,6})\s+(.+?)\s*$/gm)) {
    headings.push(hashes.length)
    const base = slugify(plainText(title))
    let slug = base
    for (let n = 2; anchors.has(slug); n++) slug = `${base}-${n}`
    anchors.add(slug)
  }

  const withoutCode = text.replace(/`[^`\n]*`/g, '``')
  return {
    frontmatter,
    source,
    text: withoutCode,
    anchors,
    shape: {
      'frontmatter keys': Object.keys(frontmatter).sort().join(', '),
      'heading levels': headings.join(' '),
      'code blocks': fences.join(' '),
      components: [...withoutCode.matchAll(/<([A-Z]\w*)/g)].map((m) => m[1]).join(' '),
      'table rows': String(prose.filter((line) => /^\s*\|/.test(line)).length),
    },
  }
}

const pages = new Map(
  walk(root).map((path) => {
    const file = relative(root, path)
    return [file.replace(/\.mdx$/, ''), parsePage(file)]
  })
)
const isEnglish = (page) => page.startsWith(EN.prefix)
const portuguesePages = [...pages.keys()].filter((p) => !isEnglish(p))
const englishPages = [...pages.keys()].filter(isEnglish)

for (const page of portuguesePages) {
  if (!pages.has(`en/${page}`)) report(`${page}.mdx`, `has no English page at en/${page}.mdx`)
}
for (const page of englishPages) {
  const original = page.slice(EN.prefix.length)
  if (!pages.has(original)) {
    report(`${page}.mdx`, `has no Portuguese page at ${original}.mdx`)
    continue
  }
  const [a, b] = [pages.get(original).shape, pages.get(page).shape]
  for (const key of Object.keys(a)) {
    if (a[key] !== b[key]) report(`${page}.mdx`, `${key} differ from ${original}.mdx\n    pt: ${a[key]}\n    en: ${b[key]}`)
  }
  // A single character in inline code, such as `é` in a percent-encoding example, is not prose.
  const accented = pages.get(page).source.split('\n').findIndex((line) => PORTUGUESE.test(line.replace(/`.`/g, '')))
  if (accented !== -1) report(`${page}.mdx:${accented + 1}`, 'English page with Portuguese text')
}

// ---------------------------------------------------------------- links

const checkLink = (url, { language, prefix }, where, ownPage) => {
  let target = url.startsWith(SITE) ? url.slice(SITE.length) || '/' : url
  if (/^[a-z][a-z+.-]*:/i.test(target)) return
  if (target.startsWith('#') && ownPage) target = `/${ownPage}${target}`
  if (!target.startsWith('/')) return report(where, `relative link "${url}": use a path that starts with /`)

  const [path, anchor] = target.split('?')[0].split('#')
  const bare = path.replace(/^\/|\/$/g, '')
  if (bare && existsSync(join(root, bare)) && /\.\w+$/.test(bare)) {
    if (bare.endsWith('openapi.json') && !(prefix ? bare.startsWith(prefix) : !isEnglish(bare)))
      report(where, `${language} link to the other language's spec: "${url}"`)
    return
  }
  const page = bare === '' ? 'index' : bare === 'en' ? 'en/index' : bare
  if (prefix ? !isEnglish(page) : isEnglish(page)) return report(where, `${language} link to the other language: "${url}"`)
  if (!pages.has(page)) return report(where, `link to a missing page: "${url}"`)
  if (anchor !== undefined && !pages.get(page).anchors.has(decodeURIComponent(anchor)))
    report(where, `link to a missing anchor: "${url}"`)
}

const linksIn = (text) => [...text.matchAll(/\]\(\s*([^)\s]+)[^)]*\)|href=["']([^"']+)["']/g)].map((m) => m[1] ?? m[2])

for (const [page, { text }] of pages) {
  const language = isEnglish(page) ? EN : PT
  for (const url of linksIn(text)) checkLink(url, language, `${page}.mdx`, page)
}

// ---------------------------------------------------------------- navigation

const config = JSON.parse(readFileSync(join(root, 'docs.json'), 'utf8'))
const entries = config.navigation?.languages ?? []

const listed = (node) => {
  if (typeof node === 'string') return [node]
  if (Array.isArray(node)) return node.flatMap(listed)
  if (!node || typeof node !== 'object') return []
  return Object.entries(node).flatMap(([key, value]) =>
    key === 'pages' || key === 'root' || (value && typeof value === 'object') ? listed(value) : []
  )
}

// The navigation without its words: what has to be identical in every language.
const skeleton = (node, prefix, key) => {
  if (Array.isArray(node)) return node.map((n) => skeleton(n, prefix, key))
  if (node && typeof node === 'object')
    return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, skeleton(v, prefix, k)]))
  if (['tab', 'group', 'anchor', 'label'].includes(key)) return 'text'
  return key === 'pages' || key === 'root' ? String(node).replace(new RegExp(`^${prefix}`), '') : node
}

for (const shared of ['global', 'tabs', 'groups', 'anchors']) {
  if (config.navigation?.[shared]) report('docs.json', `navigation.${shared} is shared by every language: move it into each language`)
}
if (config.navbar) report('docs.json', 'the top-level navbar is shared by every language: move it into each language')

const everywhere = []
for (const { language, prefix } of LANGUAGES) {
  const entry = entries.find((e) => e.language === language)
  if (!entry) {
    report('docs.json', `navigation.languages has no "${language}" entry`)
    continue
  }
  if (!entry.navbar) report('docs.json', `${language} has no navbar`)
  const { language: _language, default: _default, ...navigation } = entry
  const list = listed(navigation)
  everywhere.push(...list)
  for (const page of list) {
    if (!pages.has(page)) report('docs.json', `${language} lists "${page}", which has no page`)
    if (prefix ? !isEnglish(page) : isEnglish(page)) report('docs.json', `${language} lists "${page}", a page of the other language`)
  }
  for (const page of prefix ? englishPages : portuguesePages) {
    if (!list.includes(page)) report('docs.json', `"${page}" is not in the ${language} navigation`)
  }
}
for (const page of new Set(everywhere.filter((p, i) => everywhere.indexOf(p) !== i))) {
  report('docs.json', `"${page}" is listed more than once`)
}
if (entries.find((e) => e.default)?.language !== PT.language) report('docs.json', `${PT.language} must be the default language`)
if (entries.length === LANGUAGES.length) {
  const [a, b] = LANGUAGES.map(({ language, prefix }) => {
    const { language: _language, default: _default, ...navigation } = entries.find((e) => e.language === language) ?? {}
    return JSON.stringify(skeleton(navigation, prefix))
  })
  if (a !== b) {
    let at = 0
    while (a[at] === b[at]) at++
    report('docs.json', `the navigation of the two languages differs\n    pt: …${a.slice(at - 60, at + 60)}…\n    en: …${b.slice(at - 60, at + 60)}…`)
  }
}

// ---------------------------------------------------------------- specs

const HTTP_METHODS = ['get', 'post', 'put', 'patch', 'delete']
const specs = LANGUAGES.map((entry) => ({ ...entry, document: JSON.parse(readFileSync(join(root, entry.spec), 'utf8')) }))

// Every string of a spec that a reader sees, with its position.
const strings = (node, at = '') => {
  if (typeof node === 'string') return [[at, node]]
  if (!node || typeof node !== 'object') return []
  return Object.entries(node).flatMap(([key, value]) => strings(value, `${at}/${key}`))
}

// The spec without its words: wording, tag names and the text inside examples.
const structure = (node, key, inExample = false) => {
  if (key === 'tags' && Array.isArray(node)) return node.length
  if (typeof node === 'string') return inExample || ['description', 'summary', 'title', 'source'].includes(key) ? 'text' : node
  if (Array.isArray(node)) return node.map((n) => structure(n, key, inExample))
  if (!node || typeof node !== 'object') return node
  return Object.fromEntries(
    Object.entries(node).map(([k, v]) => [k, structure(v, k, inExample || k === 'example')])
  )
}

const differences = (a, b, at = '') => {
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])]
    return keys.flatMap((key) => differences(a[key], b[key], `${at}/${key}`))
  }
  return a === b ? [] : [at]
}

const operationsOf = (document) =>
  Object.entries(document.paths).flatMap(([path, item]) =>
    HTTP_METHODS.filter((method) => item[method]).map((method) => `${method.toUpperCase()} ${path}`)
  )

const [portugueseSpec, englishSpec] = specs
for (const [one, other] of [
  [portugueseSpec, englishSpec],
  [englishSpec, portugueseSpec],
]) {
  const missing = operationsOf(one.document).filter((op) => !operationsOf(other.document).includes(op))
  for (const operation of missing) report(other.spec, `lacks ${operation}, which ${one.spec} has`)
}
for (const at of differences(structure(portugueseSpec.document), structure(englishSpec.document)).slice(0, 20)) {
  report(englishSpec.spec, `structure differs from ${portugueseSpec.spec} at ${at}`)
}

for (const { language, prefix, spec, document } of specs) {
  for (const [at, value] of strings(document)) {
    const text = value.replace(/`[^`\n]*`/g, '``')
    for (const url of linksIn(text)) checkLink(url, { language, prefix }, `${spec} ${at}`)
    if (prefix && PORTUGUESE.test(value)) report(`${spec} ${at}`, 'English spec with Portuguese text')
  }

  const documented = new Map()
  for (const page of prefix ? englishPages : portuguesePages) {
    const reference = pages.get(page).frontmatter.openapi
    if (!reference) continue
    const [file, ...operation] = reference.split(' ')
    // A bare "openapi.json" on an English page silently renders the Portuguese spec.
    if (file !== spec) report(`${page}.mdx`, `openapi must start with "${spec}", not "${file}"`)
    const key = operation.join(' ')
    if (!operationsOf(document).includes(key)) report(`${page}.mdx`, `${spec} has no operation "${key}"`)
    if (documented.has(key)) report(`${page}.mdx`, `"${key}" already has a page: ${documented.get(key)}.mdx`)
    documented.set(key, page)
  }
  for (const operation of operationsOf(document)) {
    if (!documented.has(operation)) report(spec, `${operation} has no ${language} page`)
  }
}

// ---------------------------------------------------------------- result

if (problems.length) {
  console.error(`${problems.length} problem(s):\n- ${problems.join('\n- ')}`)
  process.exit(1)
}
console.log(
  `Languages match: ${portuguesePages.length} pages and ${operationsOf(portugueseSpec.document).length} operations in each.`
)
