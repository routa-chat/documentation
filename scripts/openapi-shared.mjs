// Language-neutral structure of the public spec, used by build-openapi.mjs for
// every language. Nothing here is prose: the wording lives in openapi-copy.mjs
// (pt-BR) and openapi-copy.en.mjs (en). Examples that a reader would write in
// their own language are built from the `samples` of each copy.

export const SERVER = 'https://api.routa.chat'

// One spec per language, written from the same live document.
export const LANGUAGES = [
  { language: 'pt-BR', copy: './openapi-copy.mjs', output: 'openapi.json' },
  { language: 'en', copy: './openapi-copy.en.mjs', output: 'en/openapi.json' },
]

export const TAGS = [
  'messages',
  'events',
  'webhooks',
  'templates',
  'media',
  'usage',
  'identity',
  'partners',
]

const ID = (prefix) => `${prefix}_01J8ZK9M3Q7XABCDEFGHJKMNPQ`
const TS = '2026-09-04T13:22:41.031Z'
const SENDER = '+5581988888888'
const RECIPIENT = '+5581999999999'
const EXTERNAL_REF = 'lead_123'
const ORDER_NUMBER = '1234'

// Partner lists page by 50 up to 200, not by 20 up to 100.
const PARTNER_LIMIT = { maximum: 200, default: 50 }

const partner = (id, scope, extra = {}) => ({ id, tag: 'partners', auth: 'partner', scope, ...extra })

// Request bodies the live document cannot describe: raw bytes.
const binary = { type: 'string', format: 'binary' }

// The order of the keys is the order of the operations in the spec.
export const OPERATIONS = {
  'POST /v1/messages': {
    id: 'sendMessage',
    tag: 'messages',
    scope: 'messages:write',
    headers: [
      {
        name: 'Idempotency-Key',
        in: 'header',
        required: false,
        schema: { type: 'string' },
        example: '6f0a9d9e-3c1f-4e56-9a64-2b7f6a5c1d10',
      },
    ],
  },
  'GET /v1/messages': { id: 'listMessages', tag: 'messages', scope: 'messages:read' },
  'GET /v1/messages/{id}': { id: 'retrieveMessage', tag: 'messages', scope: 'messages:read' },
  'POST /v1/messages/{id}/read': { id: 'markMessageAsRead', tag: 'messages', scope: 'messages:write' },
  'GET /v1/events': { id: 'listEvents', tag: 'events', scope: 'events:read' },
  'POST /v1/webhook_endpoints': { id: 'createWebhookEndpoint', tag: 'webhooks', scope: 'webhooks:write' },
  'GET /v1/webhook_endpoints': { id: 'listWebhookEndpoints', tag: 'webhooks', scope: 'webhooks:write' },
  'GET /v1/webhook_endpoints/{id}': { id: 'retrieveWebhookEndpoint', tag: 'webhooks', scope: 'webhooks:write' },
  'PATCH /v1/webhook_endpoints/{id}': { id: 'updateWebhookEndpoint', tag: 'webhooks', scope: 'webhooks:write' },
  'POST /v1/webhook_endpoints/{id}/rotate_secret': {
    id: 'rotateWebhookEndpointSecret',
    tag: 'webhooks',
    scope: 'webhooks:write',
  },
  'POST /v1/webhook_endpoints/{id}/disable': { id: 'disableWebhookEndpoint', tag: 'webhooks', scope: 'webhooks:write' },
  'POST /v1/webhook_endpoints/{id}/enable': { id: 'enableWebhookEndpoint', tag: 'webhooks', scope: 'webhooks:write' },
  'GET /v1/webhook_endpoints/{id}/deliveries': {
    id: 'listWebhookDeliveries',
    tag: 'webhooks',
    scope: 'webhooks:write',
  },
  'POST /v1/webhook_endpoints/{id}/deliveries/{deliveryId}/replay': {
    id: 'replayWebhookDelivery',
    tag: 'webhooks',
    scope: 'webhooks:write',
  },
  'POST /v1/webhook_endpoints/{id}/deliveries/replay': {
    id: 'replayWebhookDeliveries',
    tag: 'webhooks',
    scope: 'webhooks:write',
  },
  // `nodeSample`: replaces the generated code samples, which leave optional arrays out (see `nodeSamples`).
  'POST /v1/templates': { id: 'createTemplate', tag: 'templates', scope: 'templates:write', nodeSample: true },
  'GET /v1/templates': { id: 'listTemplates', tag: 'templates', scope: 'templates:read' },
  'GET /v1/templates/{id}': { id: 'retrieveTemplate', tag: 'templates', scope: 'templates:read' },
  'POST /v1/templates/media': {
    id: 'uploadTemplateMedia',
    tag: 'templates',
    scope: 'templates:write',
    requestBody: {
      required: true,
      content: { 'application/octet-stream': { schema: binary } },
    },
  },
  'POST /v1/media': {
    id: 'uploadMedia',
    tag: 'media',
    scope: 'media:write',
    requestBody: {
      required: true,
      content: {
        'application/json': {
          schema: {
            type: 'object',
            required: ['source_url'],
            properties: { source_url: { type: 'string', format: 'uri' } },
          },
        },
        'application/octet-stream': { schema: binary },
      },
    },
  },
  'GET /v1/media/{id}': { id: 'retrieveMedia', tag: 'media', scope: 'media:read' },
  'GET /v1/usage': { id: 'retrieveUsage', tag: 'usage', scope: 'usage:read' },
  'GET /v1/whoami': { id: 'whoami', tag: 'identity' },
  'POST /v1/partner/projects': partner('createPartnerProject', 'projects:write'),
  'GET /v1/partner/projects': partner('listPartnerProjects', 'projects:read', { limit: PARTNER_LIMIT }),
  'GET /v1/partner/projects/{projectId}': partner('retrievePartnerProject', 'projects:read'),
  'PATCH /v1/partner/projects/{projectId}': partner('updatePartnerProject', 'projects:write'),
  'DELETE /v1/partner/projects/{projectId}': partner('deletePartnerProject', 'projects:delete'),
  'POST /v1/partner/projects/{projectId}/api_keys': partner('createPartnerProjectApiKey', 'api_keys:write'),
  'POST /v1/partner/projects/{projectId}/api_keys/{id}/rotate': partner('rotatePartnerProjectApiKey', 'api_keys:write'),
  'POST /v1/partner/projects/{projectId}/api_keys/{id}/revoke': partner('revokePartnerProjectApiKey', 'api_keys:write'),
  'GET /v1/partner/channels': partner('listPartnerChannels', 'projects:read', { limit: PARTNER_LIMIT }),
  'DELETE /v1/partner/projects/{projectId}/channels/{channelId}': partner('deletePartnerChannel', 'channels:write'),
  'GET /v1/partner/webhook': partner('retrievePartnerWebhook', 'webhooks:write'),
  'PUT /v1/partner/webhook': partner('setPartnerWebhook', 'webhooks:write'),
  'POST /v1/partner/webhook/rotate_secret': partner('rotatePartnerWebhookSecret', 'webhooks:write'),
}

// Language-dependent values, shared by the field examples, the request examples
// and the hand-written samples so that every language shows the same shape.
const derive = (samples) => ({
  webhookUrl: `${samples.siteUrl}/webhooks/routa`,
  partnerWebhookUrl: `${samples.crmUrl}/routa`,
  imageUrl: `${samples.siteUrl}/${samples.imageFile}`,
  trackingUrl: `${samples.siteUrl}/${samples.orderPath}/{{1}}`,
  variableExamples: [samples.firstVariable, ORDER_NUMBER],
})

const templateExample = (samples) => {
  const { variableExamples, trackingUrl } = derive(samples)
  return {
    channel: ID('chan'),
    name: samples.templateName,
    language: samples.templateLanguage,
    category: 'utility',
    body_text: samples.templateBody,
    variable_examples: variableExamples,
    components: {
      buttons: [{ kind: 'url', text: samples.buttonText, url: trackingUrl, example: ORDER_NUMBER }],
    },
  }
}

// Full request body shown in the code samples, by operation.
export const requestExamples = (samples) => {
  const { webhookUrl, partnerWebhookUrl } = derive(samples)
  return {
    'POST /v1/messages': {
      channel: ID('chan'),
      to: RECIPIENT,
      text: samples.messageText,
      metadata: { order_id: ORDER_NUMBER },
    },
    'POST /v1/webhook_endpoints': { url: webhookUrl, subscribed_types: ['message.*', 'channel.status_changed'] },
    'PATCH /v1/webhook_endpoints/{id}': { subscribed_types: ['message.delivered', 'message.failed'] },
    'POST /v1/templates': templateExample(samples),
    'POST /v1/partner/projects': { name: samples.customerName, external_ref: EXTERNAL_REF },
    'PATCH /v1/partner/projects/{projectId}': { name: samples.customerNewName },
    'POST /v1/partner/projects/{projectId}/api_keys': {
      name: samples.customerName,
      scopes: ['messages:write', 'messages:read'],
    },
    'PUT /v1/partner/webhook': { url: partnerWebhookUrl, subscribed_types: ['message.*', 'channel.status_changed'] },
  }
}

// Examples of single request fields, by operation and dotted path.
export const requestFieldExamples = (samples) => {
  const { webhookUrl, partnerWebhookUrl, imageUrl } = derive(samples)
  const template = templateExample(samples)
  return {
    'POST /v1/messages': {
      channel: ID('chan'),
      to: RECIPIENT,
      text: samples.messageText,
      'template.id': ID('tmpl'),
      'template.button_parameters.[].index': 0,
      'template.button_parameters.[].text': ORDER_NUMBER,
    },
    'POST /v1/webhook_endpoints': { url: webhookUrl, subscribed_types: ['message.*', 'channel.status_changed'] },
    'PATCH /v1/webhook_endpoints/{id}': { subscribed_types: ['message.delivered', 'message.failed'] },
    'POST /v1/templates': {
      channel: template.channel,
      name: template.name,
      language: template.language,
      body_text: template.body_text,
      variable_examples: template.variable_examples,
    },
    'POST /v1/media': { source_url: imageUrl },
    'POST /v1/partner/projects': { name: samples.customerName, external_ref: EXTERNAL_REF },
    'PATCH /v1/partner/projects/{projectId}': { name: samples.customerNewName },
    'POST /v1/partner/projects/{projectId}/api_keys': {
      name: samples.customerName,
      scopes: ['messages:write', 'messages:read'],
    },
    'PUT /v1/partner/webhook': { url: partnerWebhookUrl, subscribed_types: ['message.*', 'channel.status_changed'] },
  }
}

// Examples of response fields, by component schema and dotted path.
export const schemaExamples = (samples) => {
  const { webhookUrl } = derive(samples)

  const webhookEndpoint = { id: ID('whe'), url: webhookUrl, created_at: TS }
  const partnerProject = {
    id: ID('proj'),
    name: samples.customerName,
    external_ref: EXTERNAL_REF,
    environment: 'live',
    created_at: TS,
  }
  const partnerApiKey = {
    id: ID('key'),
    project_id: ID('proj'),
    name: samples.customerName,
    key_prefix: 'rt_live_abc',
    last_four: 'k3xQ',
    created_at: TS,
  }

  return {
    Error: {
      'error.type': 'invalid_request_error',
      'error.code': 'channel_inactive',
      // The API writes `message` in English whatever the language of the reader.
      'error.message': 'Channel chan_01J8... is not active and cannot send messages.',
      'error.param': 'components.buttons.0.example',
      'error.request_id': ID('req'),
    },
    Message: {
      id: ID('msg'),
      channel: ID('chan'),
      origin: 'api',
      from: SENDER,
      to: RECIPIENT,
      content_redacted_at: null,
      failure_code: null,
      accepted_at: TS,
      sent_at: TS,
      delivered_at: TS,
      read_at: null,
      failed_at: null,
    },
    Event: {
      id: ID('evt'),
      api_version: 'v1',
      schema_version: 1,
      project_id: ID('proj'),
      external_ref: null,
      occurred_at: TS,
      recorded_at: TS,
    },
    Template: {
      id: ID('tmpl'),
      channel: ID('chan'),
      name: samples.templateName,
      language: samples.templateLanguage,
      body_text: samples.templateBody,
      'variables.[].index': 1,
      'variables.[].example': samples.firstVariable,
      failure_code: null,
      failure_detail: null,
      deletion_requested: false,
      deletion_failure_detail: null,
      origin: 'routa',
      read_only: false,
      unsupported_components: [],
      created_at: TS,
      updated_at: TS,
    },
    WebhookEndpoint: webhookEndpoint,
    WebhookEndpointWithSecret: { ...webhookEndpoint, secret: 'whsec_...' },
    WebhookDelivery: { id: ID('whd'), event_id: ID('evt'), event_type: 'message.delivered', created_at: TS },
    ReplayResult: { replayed_count: 12 },
    Media: { id: ID('med'), content_type: 'image/jpeg' },
    TemplateMedia: { id: ID('tmedia'), content_type: 'image/png', created_at: TS },
    Usage: {
      from_date: '2026-09-01',
      to_date: '2026-10-01',
      'data.[].metric': 'message.sent',
      'data.[].channel_type': 'whatsapp',
      'data.[].provider': 'whatsapp_cloud',
      'data.[].quantity': 1840,
      'data.[].unit': 'message',
    },
    Whoami: { organization_id: ID('org'), project_id: ID('proj'), api_key_id: ID('key') },
    PartnerProject: partnerProject,
    PartnerProjectDetail: { ...partnerProject, 'channels.[].id': ID('chan'), 'channels.[].status': 'active' },
    PartnerProjectDeleting: { project_id: ID('proj'), status: 'deleting' },
    PartnerChannelList: {
      'data.[].id': ID('chan'),
      'data.[].project_id': ID('proj'),
      'data.[].external_ref': EXTERNAL_REF,
      'data.[].address': SENDER,
      'data.[].status': 'active',
      'data.[].status_reason_code': null,
      'data.[].connection_mode': 'cloud_api',
      'data.[].disconnection_reason': null,
      'data.[].created_at': TS,
    },
    PartnerProjectApiKey: partnerApiKey,
    PartnerProjectApiKeyWithSecret: { ...partnerApiKey, secret: 'rt_live_...' },
  }
}

// Hand-written Node.js samples. The cURL one is generated from the request example.
export const nodeSamples = (samples) => {
  const template = templateExample(samples)
  const [button] = template.components.buttons
  const quote = (text) => `'${text.replaceAll('\\', '\\\\').replaceAll("'", "\\'")}'`
  return {
    'POST /v1/templates': `import { Routa } from '@routa-chat/sdk'

const routa = new Routa({ apiKey: process.env['ROUTA_API_KEY']! })

const template = await routa.templates.submit({
  channel: ${quote(template.channel)},
  name: ${quote(template.name)},
  language: ${quote(template.language)},
  category: ${quote(template.category)},
  bodyText: ${quote(template.body_text)},
  variableExamples: [${template.variable_examples.map(quote).join(', ')}],
  components: {
    buttons: [
      { kind: ${quote(button.kind)}, text: ${quote(button.text)}, url: ${quote(button.url)}, example: ${quote(button.example)} },
    ],
  },
})`,
  }
}
