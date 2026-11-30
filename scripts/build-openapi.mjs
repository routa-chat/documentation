#!/usr/bin/env node
// Builds one public spec per language, ./openapi.json (pt-BR) and
// ./en/openapi.json (en), from the live Routa OpenAPI document.
//
// Usage:
//   node scripts/build-openapi.mjs [source]
//
// `source` is a URL or a file path. It defaults to http://localhost:3000/docs/json,
// the document `apps/api` serves outside production. The script keeps only the
// public routes (project API key, plus `/v1/partner/*`, which a partner key
// authenticates) and normalizes the Elysia output into plain OpenAPI 3.0.
//
// The structure is built once, from the live document and ./openapi-shared.mjs.
// Each language then gets its words from its copy file. Every text of the API is
// discarded, so a text missing from a copy file never ships in the API's English
// or empty: the build lists every problem, writes nothing and exits with 1.

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  LANGUAGES,
  OPERATIONS,
  SERVER,
  TAGS,
  nodeSamples,
  requestExamples,
  requestFieldExamples,
  schemaExamples,
} from './openapi-shared.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const source = process.argv[2] ?? 'http://localhost:3000/docs/json'

const PUBLIC_PATH =
  /^\/v1\/(messages|whoami|events|webhook_endpoints|templates|media|usage|partner)(\/|$)/
const HTTP_METHODS = ['get', 'post', 'put', 'patch', 'delete']

const problems = []

const load = async () => {
  if (/^https?:\/\//.test(source)) {
    const response = await fetch(source)
    if (!response.ok) throw new Error(`GET ${source} responded ${response.status}`)
    return response.json()
  }
  return JSON.parse(await readFile(resolve(source), 'utf8'))
}

const canonical = (value) =>
  JSON.stringify(value, (_key, v) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b)))
      : v
  )

// Elysia emits JSON Schema flavoured output; OpenAPI 3.0 needs enum/nullable.
const normalize = (node) => {
  if (Array.isArray(node)) return node.map(normalize)
  if (!node || typeof node !== 'object') return node

  if (node.const !== undefined) {
    const { const: value, ...rest } = node
    return normalize({ ...rest, enum: [value] })
  }

  if (node.patternProperties) {
    const { patternProperties, ...rest } = node
    const [valueSchema] = Object.values(patternProperties)
    return normalize({ ...rest, additionalProperties: valueSchema })
  }

  if (Array.isArray(node.anyOf)) {
    // t.Integer in a body: Elysia also accepts the digits as a string, the contract is the integer
    if (node.anyOf.some((v) => v.type === 'string' && v.format === 'integer')) {
      const integer = node.anyOf.find((v) => v.type === 'integer')
      const { anyOf: _coerced, ...rest } = node
      return normalize({ ...rest, ...integer })
    }

    // limit: Numeric string or number
    if (node.anyOf.some((v) => v.format === 'numeric')) {
      const numeric = node.anyOf.find((v) => v.type === 'number') ?? {}
      return {
        type: 'integer',
        minimum: numeric.minimum ?? 1,
        maximum: numeric.maximum ?? 100,
        default: 20,
      }
    }

    const variants = node.anyOf.map(normalize)
    const nonNull = variants.filter((v) => v.type !== 'null')
    const nullable = nonNull.length !== variants.length

    // anyOf of single-value string enums -> one enum
    if (nonNull.length > 0 && nonNull.every((v) => v.type === 'string' && Array.isArray(v.enum) && Object.keys(v).filter((k) => v[k] !== undefined).length === 2)) {
      const merged = { type: 'string', enum: nonNull.flatMap((v) => v.enum) }
      return nullable ? { ...merged, nullable: true } : merged
    }

    const { anyOf: _drop, ...rest } = node
    if (nonNull.length === 1) {
      const only = nonNull[0]
      return nullable ? { ...rest, ...only, nullable: true } : { ...rest, ...only }
    }
    return { ...rest, oneOf: nonNull, ...(nullable ? { nullable: true } : {}) }
  }

  const out = {}
  for (const [key, value] of Object.entries(node)) {
    if (key === 'format' && value === 'numeric') continue
    if (key === 'additionalProperties' && value === false) continue
    // The API's own text is dropped. `undefined` keeps the key's position for the copy that replaces it.
    // A property called `description` is a schema object, so it is not touched.
    if ((key === 'description' || key === 'title') && typeof value === 'string') out[key] = undefined
    else out[key] = normalize(value)
  }
  return out
}

const jsonOnly = (content) =>
  content?.['application/json'] ? { 'application/json': content['application/json'] } : undefined

// The language-neutral spec: paths and named schemas, without a single word.
const buildStructure = (raw) => {
  const operations = {}

  for (const [path, item] of Object.entries(raw.paths)) {
    if (!PUBLIC_PATH.test(path)) continue
    for (const method of HTTP_METHODS) {
      const op = item[method]
      if (!op) continue
      const key = `${method.toUpperCase()} ${path}`
      const shared = OPERATIONS[key]
      if (!shared) {
        problems.push(`${key}: not listed. Add it to scripts/openapi-shared.mjs and to every copy file`)
        continue
      }

      const parameters = [
        ...(op.parameters ?? []).map((p) => {
          const param = normalize(p)
          if (p.name === 'limit' && shared.limit) {
            param.schema = {
              type: 'integer',
              minimum: 1,
              maximum: shared.limit.maximum,
              default: shared.limit.default,
            }
          }
          return param
        }),
        ...(shared.headers ?? []).map(({ name, in: where, required, ...rest }) => ({
          name,
          in: where,
          required,
          description: undefined,
          ...structuredClone(rest),
        })),
      ]

      let requestBody
      if (shared.requestBody) {
        const { required, content } = structuredClone(shared.requestBody)
        requestBody = { required, description: undefined, content }
      } else if (op.requestBody) {
        requestBody = {
          required: op.requestBody.required ?? true,
          content: normalize(jsonOnly(op.requestBody.content)),
        }
      }

      const responses = {}
      for (const [status, response] of Object.entries(op.responses)) {
        const content = jsonOnly(response.content)
        responses[status] = {
          description: undefined,
          ...(content ? { content: normalize(content) } : {}),
        }
      }

      operations[key] = { path, method, parameters, requestBody, responses }
    }
  }

  for (const key of Object.keys(OPERATIONS)) {
    if (!operations[key]) problems.push(`${key}: listed in scripts/openapi-shared.mjs but not served by the API`)
  }

  // Name the reusable schemas, then replace every identical inline copy by a $ref.
  const pick = (key, status) => operations[key]?.responses[status]?.content?.['application/json']?.schema
  const registry = {
    Error: pick('POST /v1/messages', '401'),
    Message: pick('POST /v1/messages', '202'),
    MessageList: pick('GET /v1/messages', '200'),
    Event: pick('GET /v1/events', '200')?.properties?.data?.items,
    EventList: pick('GET /v1/events', '200'),
    Template: pick('POST /v1/templates', '201'),
    TemplateList: pick('GET /v1/templates', '200'),
    WebhookEndpoint: pick('GET /v1/webhook_endpoints/{id}', '200'),
    WebhookEndpointWithSecret: pick('POST /v1/webhook_endpoints', '201'),
    WebhookEndpointList: pick('GET /v1/webhook_endpoints', '200'),
    WebhookDelivery: pick('GET /v1/webhook_endpoints/{id}/deliveries', '200')?.properties?.data?.items,
    WebhookDeliveryList: pick('GET /v1/webhook_endpoints/{id}/deliveries', '200'),
    ReplayResult: pick('POST /v1/webhook_endpoints/{id}/deliveries/replay', '200'),
    Media: pick('GET /v1/media/{id}', '200'),
    TemplateMedia: pick('POST /v1/templates/media', '201'),
    Usage: pick('GET /v1/usage', '200'),
    Whoami: pick('GET /v1/whoami', '200'),
    PartnerProject: pick('POST /v1/partner/projects', '201'),
    PartnerProjectList: pick('GET /v1/partner/projects', '200'),
    PartnerProjectDetail: pick('GET /v1/partner/projects/{projectId}', '200'),
    PartnerProjectDeleting: pick('DELETE /v1/partner/projects/{projectId}', '202'),
    PartnerChannelList: pick('GET /v1/partner/channels', '200'),
    PartnerProjectApiKey: pick('POST /v1/partner/projects/{projectId}/api_keys/{id}/revoke', '200'),
    PartnerProjectApiKeyWithSecret: pick('POST /v1/partner/projects/{projectId}/api_keys', '201'),
  }
  const named = {}
  for (const [name, schema] of Object.entries(registry)) {
    if (!schema) throw new Error(`Could not locate the source schema for ${name}`)
    named[name] = structuredClone(schema)
  }
  const byShape = new Map(Object.entries(named).map(([name, s]) => [canonical(s), name]))

  const refify = (node, selfName) => {
    if (Array.isArray(node)) return node.map((n) => refify(n, selfName))
    if (!node || typeof node !== 'object') return node
    const hit = byShape.get(canonical(node))
    if (hit && hit !== selfName) return { $ref: `#/components/schemas/${hit}` }
    return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, refify(v, selfName)]))
  }

  for (const op of Object.values(operations)) {
    for (const response of Object.values(op.responses)) {
      if (response.content) response.content = refify(response.content)
    }
    if (op.requestBody?.content) op.requestBody.content = refify(op.requestBody.content)
  }

  const schemas = {}
  for (const [name, schema] of Object.entries(named)) {
    // A component's own top level must stay inline; only its nested parts become refs.
    schemas[name] = Object.fromEntries(Object.entries(schema).map(([k, v]) => [k, refify(v, name)]))
  }

  return { operations, schemas }
}

// Walks a dotted path such as "data.[].metric". `[]` enters an array, `[url]`
// picks the `oneOf` variant whose `type` or `kind` is `url`, and a number picks a
// variant by position, for the unions that have neither.
const locate = (schema, dotted) => {
  let target = schema
  for (const segment of dotted.split('.')) {
    if (!target) return undefined
    const variant = segment.match(/^\[(\w+)\]$/)?.[1]
    if (segment === '[]') target = target.items
    else if (variant) {
      target = target.oneOf?.find((v) =>
        [v.properties?.type, v.properties?.kind].some((d) => d?.enum?.length === 1 && d.enum[0] === variant)
      )
    } else if (/^\d+$/.test(segment)) target = target.oneOf?.[Number(segment)]
    else target = target.properties?.[segment]
  }
  return target && !('$ref' in target) ? target : undefined
}

// Writes `value` into `field` of every dotted path of `entries`.
const annotate = (schema, entries, field, where) => {
  for (const [dotted, value] of Object.entries(entries ?? {})) {
    const target = locate(schema, dotted)
    if (!target) problems.push(`${where}: no inline property at "${dotted}"`)
    else target[field] = value
  }
}

// Reports keys of a copy section that match nothing in the spec.
const unknown = (section, allowed, where) => {
  for (const key of Object.keys(section ?? {})) {
    if (!allowed.includes(String(key))) problems.push(`${where}: "${key}" matches nothing in the spec`)
  }
}

// Every parameter and every property must end up with a text.
const requireDescriptions = (node, where) => {
  if (!node || typeof node !== 'object' || node.$ref) return
  for (const [name, property] of Object.entries(node.properties ?? {})) {
    if (!property.$ref && !property.description) problems.push(`${where}: no text for "${name}"`)
    requireDescriptions(property, `${where}.${name}`)
  }
  requireDescriptions(node.items, `${where}.[]`)
  requireDescriptions(node.additionalProperties, `${where}.{}`)
  for (const union of ['oneOf', 'allOf', 'anyOf']) {
    ;(node[union] ?? []).forEach((variant, i) => requireDescriptions(variant, `${where}.${i}`))
  }
}

const localize = (structure, copy, language) => {
  const { operations, schemas } = structuredClone(structure)
  const requests = requestExamples(copy.samples)
  const fields = requestFieldExamples(copy.samples)
  const examples = schemaExamples(copy.samples)
  const code = nodeSamples(copy.samples)
  const text = (value, where) => {
    if (!value) problems.push(`${where}: no text`)
    return value
  }

  unknown(copy.operations, Object.keys(operations), `${language} operations`)
  unknown(copy.schemas, Object.keys(schemas), `${language} schemas`)
  unknown(copy.tags, TAGS, `${language} tags`)
  unknown(examples, Object.keys(schemas), 'openapi-shared.mjs schema examples')
  unknown(requests, Object.keys(operations), 'openapi-shared.mjs request examples')
  unknown(fields, Object.keys(operations), 'openapi-shared.mjs field examples')

  const paths = {}
  for (const [key, shared] of Object.entries(OPERATIONS)) {
    const op = operations[key]
    if (!op) continue
    const words = copy.operations[key] ?? {}
    const at = `${language} ${key}`
    const names = (where) => op.parameters.filter((p) => (p.in === 'header') === where).map((p) => p.name)

    unknown(words.params, names(false), `${at} params`)
    unknown(words.headers, names(true), `${at} headers`)
    unknown(words.statuses, Object.keys(op.responses), `${at} statuses`)
    unknown(words.responses, Object.keys(op.responses), `${at} responses`)

    for (const param of op.parameters) {
      const own = param.in === 'header' ? words.headers?.[param.name] : words.params?.[param.name]
      param.description = text(own ?? copy.params[param.name], `${at} parameter ${param.name}`)
    }

    const body = op.requestBody
    const json = body?.content?.['application/json']
    const binary = body?.content?.['application/octet-stream']
    if (words.body) {
      if (body && 'description' in body) body.description = words.body
      else problems.push(`${at}: "body" matches nothing in the spec`)
    }
    if (words.binary) {
      if (binary) binary.schema.description = words.binary
      else problems.push(`${at}: "binary" matches nothing in the spec`)
    }
    if (json) {
      annotate(json.schema, words.request, 'description', `${at} request`)
      annotate(json.schema, fields[key], 'example', `openapi-shared.mjs ${key} field example`)
      if (requests[key]) json.example = requests[key]
      requireDescriptions(json.schema, `${at} request`)
    } else if (words.request) {
      problems.push(`${at}: "request" matches nothing in the spec`)
    }

    for (const [status, response] of Object.entries(op.responses)) {
      response.description = text(words.statuses?.[status] ?? copy.statuses[status], `${at} status ${status}`)
      const schema = response.content?.['application/json']?.schema
      if (words.responses?.[status]) annotate(schema, words.responses[status], 'description', `${at} ${status}`)
      requireDescriptions(schema, `${at} ${status}`)
    }

    // Hand-written samples replace the generated ones. The cURL one comes from the same example as the body.
    const codeSamples = shared.nodeSample
      ? [
          { lang: 'bash', label: 'cURL', source: curlSample(op.method, op.path, requests[key]) },
          { lang: 'typescript', label: 'Node.js', source: code[key] },
        ]
      : undefined

    paths[op.path] = paths[op.path] ?? {}
    paths[op.path][op.method] = {
      operationId: shared.id,
      tags: [text(copy.tags[shared.tag]?.name, `${language} tag ${shared.tag}`)],
      summary: text(words.summary, `${at} summary`),
      description: text(words.description, `${at} description`),
      ...(op.parameters.length ? { parameters: op.parameters } : {}),
      ...(body ? { requestBody: body } : {}),
      responses: op.responses,
      security: [
        { [shared.auth === 'partner' ? 'partnerAuth' : 'bearerAuth']: shared.scope ? [shared.scope] : [] },
      ],
      ...(shared.scope ? { 'x-required-scope': shared.scope } : {}),
      ...(codeSamples ? { 'x-codeSamples': codeSamples } : {}),
    }
  }

  for (const [name, schema] of Object.entries(schemas)) {
    const at = `${language} schema ${name}`
    annotate(schema, copy.schemas[name], 'description', at)
    annotate(schema, examples[name], 'example', `openapi-shared.mjs ${name} example`)
    requireDescriptions(schema, at)
  }

  const securityScheme = (name) => ({
    type: 'http',
    scheme: 'bearer',
    description: text(copy.security[name], `${language} security ${name}`),
  })

  return {
    openapi: '3.0.3',
    info: {
      title: text(copy.info.title, `${language} info.title`),
      description: text(copy.info.description, `${language} info.description`),
      version: '1',
    },
    servers: [{ url: SERVER, description: text(copy.server, `${language} server`) }],
    tags: TAGS.map((tag) => ({
      name: text(copy.tags[tag]?.name, `${language} tag ${tag} name`),
      description: text(copy.tags[tag]?.description, `${language} tag ${tag} description`),
    })),
    security: [{ bearerAuth: [] }],
    paths,
    components: {
      securitySchemes: { bearerAuth: securityScheme('bearerAuth'), partnerAuth: securityScheme('partnerAuth') },
      schemas,
    },
  }
}

const curlSample = (method, path, body) =>
  [
    `curl --request ${method.toUpperCase()} ${SERVER}${path}`,
    '--header "Authorization: Bearer $ROUTA_API_KEY"',
    '--header "Content-Type: application/json"',
    `--data '${JSON.stringify(body, null, 2).replaceAll("'", "'\\''")}'`,
  ].join(' \\\n  ')

// "statuses.200", "operations.GET /v1/whoami.summary": one entry per text.
const textKeys = (node, prefix = '') =>
  Object.entries(node).flatMap(([key, value]) => {
    const at = prefix ? `${prefix} › ${key}` : key
    if (value && typeof value === 'object') return textKeys(value, at)
    if (typeof value !== 'string' || !value.trim()) problems.push(`empty text at ${at}`)
    return [at]
  })

// A key that exists in one copy file and not in another would silently fall back to a generic text.
const compareCopies = (copies) => {
  const keys = copies.map(({ language, copy }) => ({ language, keys: new Set(textKeys(copy)) }))
  for (const one of keys) {
    for (const other of keys) {
      for (const key of other.keys) {
        if (!one.keys.has(key)) problems.push(`${one.language}: missing "${key}", which ${other.language} has`)
      }
    }
  }
}

const main = async () => {
  const structure = buildStructure(await load())
  const copies = await Promise.all(
    LANGUAGES.map(async (entry) => ({ ...entry, copy: (await import(entry.copy)).COPY }))
  )
  compareCopies(copies)
  const specs = copies.map(({ language, copy, output }) => ({
    output,
    spec: localize(structure, copy, language),
  }))

  if (problems.length) {
    const unique = [...new Set(problems)]
    console.error(`${unique.length} problem(s). No spec was written.\n- ${unique.join('\n- ')}`)
    process.exit(1)
  }

  for (const { output, spec } of specs) {
    await mkdir(dirname(resolve(root, output)), { recursive: true })
    await writeFile(resolve(root, output), `${JSON.stringify(spec, null, 2)}\n`)
    const count = Object.values(spec.paths).reduce((n, item) => n + Object.keys(item).length, 0)
    console.log(`${output} written: ${count} operations, ${Object.keys(spec.components.schemas).length} schemas`)
  }
}

await main()
