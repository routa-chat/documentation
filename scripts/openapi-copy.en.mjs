// English (en) copy applied by build-openapi.mjs on top of the generated spec.
// Only wording lives here: the structure is in openapi-shared.mjs. Every key has
// a twin in openapi-copy.mjs, and the build fails otherwise. Internal links point
// to `/en/...`. Keep summaries short: Mintlify uses them as page titles.

// Status copy shared by every `/v1/partner/*` operation. These routes answer to a partner key, not to a project key.
const PARTNER_STATUSES = {
  401: 'The partner key is missing, invalid, revoked, expired or used from outside its IP allowlist (`partner_key_invalid`). A project key also gets this error',
  403: 'The partner key lacks the required scope (`insufficient_scope`)',
  404: 'The resource does not exist, does not belong to your organization or was not created through the Partner API. Also returns `partner_api_not_available` when your plan does not include the Partner API',
  429: 'Rate limit exceeded: 10 requests per second, with bursts of up to 30, per organization. See the `Retry-After` header',
}

const PARTNER_PAGE_PARAMS = {
  limit: 'Number of items per page, from 1 to 200. The default is 50.',
  cursor: 'The `next_cursor` value of the previous page. Treat it as opaque.',
}
const PARTNER_PROJECT_ID = 'Project ID (`proj_...`). Only a project created through the Partner API is accepted.'

export const COPY = {
  // Values a reader would write in their own language. Template names keep to `a-z`, digits and `_`.
  samples: {
    messageText: 'Hi! Your order is confirmed.',
    templateName: 'order_confirmation',
    templateLanguage: 'en_US',
    templateBody: 'Hi {{1}}! Your order {{2}} is confirmed.',
    firstVariable: 'Ana',
    buttonText: 'Track order',
    siteUrl: 'https://example.com',
    crmUrl: 'https://crm.example.com',
    orderPath: 'orders',
    imageFile: 'image.png',
    customerName: 'Acme Store',
    customerNewName: 'Acme Store Ltd',
  },

  info: {
    title: 'Routa API',
    description:
      'REST API to send and receive WhatsApp messages, track delivery and receive normalized events through webhooks.',
  },

  server: 'Production',

  security: {
    bearerAuth:
      'Project API key, in the format `rt_live_...` or `rt_test_...`, sent as `Authorization: Bearer <key>`.',
    partnerAuth:
      'Partner key, in the format `rt_partner_...`, sent as `Authorization: Bearer <key>`. It only works on the `/v1/partner/*` routes. A project key does not work on them, and a partner key does not work on any other route.',
  },

  tags: {
    messages: { name: 'Messages', description: 'Send, retrieve and list messages.' },
    events: { name: 'Events', description: 'Query the log of normalized events.' },
    webhooks: { name: 'Webhooks', description: 'Manage webhook endpoints, secrets and deliveries.' },
    templates: { name: 'Templates', description: 'Create and retrieve WhatsApp templates.' },
    media: { name: 'Media', description: 'Upload and download media files.' },
    usage: { name: 'Usage', description: 'Query the metered usage of the project.' },
    identity: { name: 'Identity', description: 'Identify the API key in use.' },
    partners: {
      name: 'Partners',
      description:
        'Create one project per customer, issue the key of each project, follow the channels and receive the events of every customer on a single webhook. These routes use a partner key (`rt_partner_...`). See [Partner API](/en/partners/overview).',
    },
  },

  statuses: {
    200: 'Success',
    201: 'Resource created',
    202: 'Accepted. Processing is asynchronous',
    204: 'No content. The operation is complete',
    401: 'The API key is missing, invalid, revoked or expired (`api_key_invalid`)',
    402: 'Plan allowance or limit used up (`message_quota_exceeded`, `free_messages_exhausted`, `subscription_required`, `payment_failed`)',
    403: 'The key lacks the required scope (`insufficient_scope`)',
    404: 'The resource does not exist or belongs to another project',
    409: 'Idempotency or state conflict',
    422: 'Invalid request',
    429: 'Rate limit exceeded. See the `Retry-After` header',
  },

  params: {
    id: 'Resource ID.',
    limit: 'Number of items per page, from 1 to 100. The default is 20.',
    cursor: 'The `next_cursor` value of the previous page. Treat it as opaque.',
    after: 'Resumes the listing after this event ID (`evt_...`).',
    type: 'Filters by event type.',
    direction: 'Filters by message direction: `inbound` (received) or `outbound` (sent).',
    channel: 'Filters by channel ID (`chan_...`).',
    state: 'Filters by delivery state.',
    deliveryId: 'Delivery ID (`whd_...`).',
    from: 'Start date in UTC, in `YYYY-MM-DD` format, inclusive.',
    to: 'End date in UTC, in `YYYY-MM-DD` format, exclusive. The range spans 92 days at most.',
  },

  operations: {
    'POST /v1/messages': {
      summary: 'Send message',
      statuses: {
        404: 'The resource does not exist or belongs to another project (`channel_not_found`, `template_not_found`, `media_not_found`)',
        422: 'Invalid request (`request_invalid`, `channel_inactive`, `capability_unsupported`, `invalid_recipient`, `content_rejected`, `template_not_approved`, `template_paused`, `template_not_sendable`, `media_not_ready`, `media_content_type_rejected`)',
      },
      description:
        'Sends a text or template message through a channel.\n\nThe response is `202 Accepted`: the message is durably stored, but **not delivered yet**. Follow `sent`, `delivered`, `read` and `failed` through [webhooks](/en/webhooks/overview) or `GET /v1/messages/{id}`.\n\nProvide `text` or `template`. With neither, the API returns `content_rejected`. With both, it sends the template and ignores `text`. Send the `Idempotency-Key` header to retry the request safely. See [Idempotency](/en/reliability/idempotency).\n\nA template send carries exactly what the template asks for: one value in `body_parameters` for each body variable, `header_parameter` when the header is text with a variable or is media, and one item in `button_parameters` for each URL button with a variable. A missing, extra, mismatched or empty parameter returns `422 content_rejected`, and so does a value that WhatsApp refuses. See [Header and buttons](/en/guides/send-template-message#header-and-buttons).\n\nThe channel, the recipient, the template and the header file are validated when the message is accepted, so the error comes back right away. A refused request stores no message and uses none of your allowance. An imported, read-only template returns `template_not_sendable`.',
      headers: {
        'Idempotency-Key': 'A unique key per logical message (a UUID v4, for example). Repeating the request with the same key and the same body returns the original response, with the `Idempotent-Replay: true` header. A key reused with a different body returns `409 idempotency_key_reuse`. The record is kept for 24 hours.',
      },
      request: {
        channel: 'ID of the channel to send through (`chan_...`).',
        to: 'Recipient in E.164 format, for example `+5581999999999`. The leading `+` is optional. The number as WhatsApp identifies it (the `from` of an inbound message) is accepted as it came, for example a Brazilian mobile without its ninth digit, `558192311225`. A value outside this format returns `request_invalid`; a number that cannot exist in its country returns `invalid_recipient`.',
        text: 'Body of the text message, up to 4096 characters. It is ignored when the request also carries `template`.',
        template: 'Approved template to send, instead of `text`.',
        'template.id': 'Template ID (`tmpl_...`). The template must be `approved`.',
        'template.body_parameters': 'Positional values for the `{{1}}`, `{{2}}`, … placeholders of the template body, in order. The count must match the number of variables in the template. A value cannot hold a line break, a tab or 5 spaces in a row.',
        'template.header_parameter': 'The value of the template header. Send `text` when the text header has a variable, or `media_id` when the header is media, on **every** send. Omit it when the header asks for nothing: there is no header, or its text is fixed.',
        'template.header_parameter.text': 'The value of the header variable. Text headers only. It cannot hold a line break, a tab or 5 spaces in a row.',
        'template.header_parameter.media_id': 'The file of the media header: the `id` (`med_...`) returned by `POST /v1/media`, of a type the header format accepts (`image`: JPEG or PNG; `video`: MP4; `document`: PDF). A file received from a contact is refused. Media headers only.',
        'template.header_parameter.filename': 'The file name the recipient sees. Optional, and for document headers only.',
        'template.button_parameters': 'One item for each URL button whose URL has a variable. Other buttons take no item.',
        'template.button_parameters.[].index': 'The position of the button in `components.buttons`, as returned by `GET /v1/templates/{id}`, starting at 0. Every button counts, of any kind.',
        'template.button_parameters.[].text': 'The value that replaces `{{1}}` in the button URL. Routa passes it on exactly as it arrives, so percent-encode it first: spaces, line breaks, accented letters, emoji and any other character outside visible ASCII are refused.',
        metadata: 'Up to 20 text key-value pairs that you own, 1 KB in total. Returned when you retrieve the message and in its events.',
      },
    },
    'GET /v1/messages': {
      summary: 'List messages',
      description:
        'Lists the messages of the project, newest first, with cursor pagination. Filter by `direction` to see only inbound or only outbound messages.\n\nOn a number connected in coexistence mode, the list includes the messages the business sent from the WhatsApp Business app (`origin: business_app`) and the imported history. A message whose content is older than your plan retains comes with `content: null` and `content_redacted_at`.',
    },
    'GET /v1/messages/{id}': {
      summary: 'Retrieve message',
      description:
        'Returns a message with its current status and the time of each step (`sent_at`, `delivered_at`, `read_at`, `failed_at`).',
      params: { id: 'Message ID (`msg_...`).' },
    },
    'POST /v1/messages/{id}/read': {
      summary: 'Mark message as read',
      description:
        'Marks an **inbound** message as read and sends the read receipt to its sender. For a message you sent, it returns `422` with the `message_direction_invalid` code.',
      params: { id: 'ID of the inbound message (`msg_...`).' },
    },
    'GET /v1/events': {
      summary: 'List events',
      description:
        'Lists the events of the project in ascending `sequence` order, oldest first. This is the **reconciliation** path when you miss webhook deliveries: store the `id` of the last event you processed and pass it in `after`.\n\nEvents are available for 90 days. See [Reconcile events](/en/webhooks/reconciliation).\n\nEach event carries the `external_ref` of the project, which is `null` when the project has none.',
      params: { type: 'Filters by event type, for example `message.delivered` or `template.deleted`.' },
    },
    'POST /v1/webhook_endpoints': {
      summary: 'Create webhook endpoint',
      description:
        'Registers a URL to receive events. The response includes the signing `secret`, **shown only once**. Store it to [verify signatures](/en/webhooks/signatures).\n\nThe URL must use HTTPS and cannot point to private addresses. `http://localhost` is accepted only in test projects. Each project can have up to 5 endpoints.',
      request: {
        url: 'HTTPS URL that receives the events. `http://` is accepted only for localhost in test projects.',
        subscribed_types: 'Event types or per-resource wildcards (`message.*`, `channel.*`, `template.*`). At least one.',
      },
    },
    'GET /v1/webhook_endpoints': {
      summary: 'List webhook endpoints',
      description:
        'Lists the webhook endpoints of the project (5 at most). Listings never return the `secret`.',
    },
    'GET /v1/webhook_endpoints/{id}': {
      summary: 'Retrieve webhook endpoint',
      description:
        'Returns an endpoint, including `status`, `consecutive_failures` and the times of the last success and the last failure.',
      params: { id: 'Endpoint ID (`whe_...`).' },
    },
    'PATCH /v1/webhook_endpoints/{id}': {
      summary: 'Update subscribed types',
      description:
        'Replaces the list of event types the endpoint subscribes to. The list cannot be empty and accepts wildcards such as `message.*`.',
      request: {
        subscribed_types: 'New list of types or wildcards. It replaces the current list.',
      },
      params: { id: 'Endpoint ID (`whe_...`).' },
    },
    'POST /v1/webhook_endpoints/{id}/rotate_secret': {
      summary: 'Rotate secret',
      description:
        'Generates a new signing secret and returns it. The previous secret stays valid for **24 hours**, and during that time deliveries are signed with both. See [Verify signatures](/en/webhooks/signatures).',
      params: { id: 'Endpoint ID (`whe_...`).' },
    },
    'POST /v1/webhook_endpoints/{id}/disable': {
      summary: 'Disable endpoint',
      description:
        'Pauses deliveries to the endpoint (`status: disabled_by_user`). Events are still recorded in the log.',
      params: { id: 'Endpoint ID (`whe_...`).' },
    },
    'POST /v1/webhook_endpoints/{id}/enable': {
      summary: 'Re-enable endpoint',
      description:
        'Re-enables a disabled endpoint and **replays every exhausted delivery in a batch**. The response reports how many were replayed in `replayed_count`.',
      params: { id: 'Endpoint ID (`whe_...`).' },
      responses: {
        200: {
          id: 'Endpoint ID.',
          url: 'URL that receives the events.',
          subscribed_types: 'Subscribed event types, including wildcards such as `message.*`.',
          api_version: 'API version pinned when the endpoint was created.',
          status: 'Endpoint state: `enabled`, `disabled_by_user` or `disabled_by_system`.',
          consecutive_failures: 'Consecutive delivery failures. Resets on every success.',
          last_success_at: 'Last successful delivery, or `null`.',
          last_failure_at: 'Last failed delivery, or `null`.',
          created_at: 'When the endpoint was created.',
          replayed_count: 'Number of exhausted deliveries replayed when the endpoint was re-enabled.',
        },
      },
    },
    'GET /v1/webhook_endpoints/{id}/deliveries': {
      summary: 'List deliveries',
      description:
        'Lists the deliveries of an endpoint, newest first. Filter by `state=exhausted` to see the deliveries that ran out of attempts. Deliveries can be queried for 30 days.',
      params: { id: 'Endpoint ID (`whe_...`).' },
    },
    'POST /v1/webhook_endpoints/{id}/deliveries/{deliveryId}/replay': {
      summary: 'Replay a delivery',
      description:
        'Replays a delivery in the `exhausted` state. A delivery in any other state returns `409` with the `webhook_delivery_not_replayable` code.',
      params: { id: 'Endpoint ID (`whe_...`).' },
    },
    'POST /v1/webhook_endpoints/{id}/deliveries/replay': {
      summary: 'Replay all exhausted deliveries',
      description:
        'Replays every exhausted delivery of the endpoint at once. Returns how many were replayed.',
      params: { id: 'Endpoint ID (`whe_...`).' },
    },
    'POST /v1/templates': {
      summary: 'Create template',
      statuses: {
        404: 'The resource does not exist or belongs to another project (`channel_not_found`, `template_media_not_found`)',
        422: 'Invalid request (`request_invalid`, `capability_unsupported`, `template_name_invalid`, `template_variables_invalid`, `template_components_invalid`)',
      },
      description:
        'Creates a template and sends it to WhatsApp for approval. The provider decides on approval, in its own time. Follow it through the `template.*` events or by retrieving the template.\n\nOnly `approved` templates can be used in `POST /v1/messages`. See [Templates](/en/concepts/templates).\n\n**Every variable needs an example**, which WhatsApp reads when it reviews the template: `variable_examples` for the body, `components.header.example` for the variable of a text header and `components.buttons[].example` for each URL button with a variable (only the value that replaces `{{1}}`). No recipient receives the examples, but they are stored, returned by the API and sent in events and webhooks: **do not use real personal data or tokens**.\n\nRouta refuses **right away**, with `422`, what WhatsApp is already known to refuse. The error then points at the right field, instead of leaving you with a `failed` template minutes later. The `error.param` field says which part of the request failed.\n\n| Rule | Error and `error.param` |\n| --- | --- |\n| The name uses only `a-z`, `0-9` and `_`, up to 512 characters | `template_name_invalid`, `name` |\n| The body has up to 1024 characters | `template_components_invalid`, `body_text` |\n| Variables are numbered in sequence starting at `{{1}}` | `template_variables_invalid` |\n| The body does not start or end with a `{{n}}` variable | `template_variables_invalid` |\n| The text header has up to 60 characters and one variable | `template_components_invalid`, `components.header` |\n| The footer has up to 60 characters | `template_components_invalid`, `components.footer` |\n| At most 10 buttons, 1 phone button and 2 URL buttons | `template_components_invalid`, `components.buttons` |\n| Quick reply buttons stay together, with no other button between them | `template_components_invalid`, `components.buttons` |\n| Button text has up to 25 characters, the URL up to 2000 and the phone number up to 20 | `template_components_invalid`, `components.buttons` |\n| The `{{1}}` variable of a URL goes at its end, and the URL does not point to `api.whatsapp.com` | `template_components_invalid`, `components.buttons` |\n| An `authentication` template takes no buttons of its own | `template_components_invalid`, `components.buttons` |\n| Every body variable has an example | `template_variables_invalid`, `variable_examples` or `variable_examples.<position>` |\n| The header variable and the variable of each URL button have an example, and whatever has no variable takes no example | `template_variables_invalid`, `components.header.example` or `components.buttons.<position>.example` |\n\nWhatsApp decides on approval. A rule Routa does not check can still lead to `rejected` or `failed`.',
      request: {
        channel: 'Channel the template belongs to (`chan_...`).',
        name: 'Template name: only lowercase letters, digits and `_` (`a-z`, `0-9`, `_`), up to 512 characters.',
        language: 'The language of the template, in the code WhatsApp uses, such as `pt_BR`, `en_US` or `en`. The region is joined with an underscore (`en_US`, not `en-US`).',
        category: 'Template category: `marketing`, `utility` or `authentication`.',
        body_text: 'Template body, with positional placeholders `{{1}}`, `{{2}}`, …, up to 1024 characters. It cannot start or end with a variable.',
        variable_examples: 'One example for each variable of `body_text`, the first one for `{{1}}`: the order of the numbers counts, not the order in the text. **Required when the body has a variable**, with exactly one item per variable, none empty or blank. Do not use real personal data or tokens.',
        components: 'Optional components: a text or media header, a footer and up to 10 buttons. Omit the field for a text-only template.',
        'components.header': 'Text header (up to 60 characters and one variable) or media header (a `media_id` from `POST /v1/templates/media`).',
        'components.header.[text].kind': 'Use `text` for a text header.',
        'components.header.[text].text': 'Header text, up to 60 characters and at most one `{{1}}` variable.',
        'components.header.[text].example': 'Example of the header `{{1}}`. **Required when the text has the variable**. Refused when it does not, and when empty or blank.',
        'components.header.[media].kind': 'Use `media` for a media header.',
        'components.header.[media].media_id': 'ID (`tmedia_...`) of the file uploaded beforehand with `POST /v1/templates/media`.',
        'components.header.[media].example': 'Refused here: a media header has no variable (`422 template_variables_invalid`).',
        'components.footer': 'Text footer, up to 60 characters.',
        'components.footer.text': 'Footer text, up to 60 characters.',
        'components.buttons': 'Up to 10 buttons: at most 1 `phone_number` and 2 `url`. The `quick_reply` buttons stay together, before or after the others. Each button text has up to 25 characters. The URL of a `url` button has up to 2000 characters and can have one `{{1}}` variable, only at the end of the URL.',
        'components.buttons.[].[quick_reply].kind': 'Use `quick_reply` for a quick reply button.',
        'components.buttons.[].[quick_reply].text': 'Button text, up to 25 characters.',
        'components.buttons.[].[quick_reply].example': 'Refused here: this button has no variable (`422 template_variables_invalid`).',
        'components.buttons.[].[phone_number].kind': 'Use `phone_number` for a button that calls a number.',
        'components.buttons.[].[phone_number].text': 'Button text, up to 25 characters.',
        'components.buttons.[].[phone_number].phone_number': 'The number the button calls, up to 20 characters.',
        'components.buttons.[].[phone_number].example': 'Refused here: this button has no variable (`422 template_variables_invalid`).',
        'components.buttons.[].[url].kind': 'Use `url` for a button that opens an address.',
        'components.buttons.[].[url].text': 'Button text, up to 25 characters.',
        'components.buttons.[].[url].url': 'Destination URL. It can have a single `{{1}}` variable, at the end.',
        'components.buttons.[].[url].example': 'Example of what replaces `{{1}}`: **only that value**, not the whole URL. **Required when the URL has the variable**. Refused when it does not, and when empty or blank.',
      },
    },
    'GET /v1/templates': {
      summary: 'List templates',
      description:
        'Lists the templates of the project with cursor pagination. Filter by channel with `channel`. The list includes templates imported from WhatsApp (`origin: provider`), including read-only ones (`read_only: true`), which cannot be used to send. You edit and delete a template in the dashboard.',
    },
    'GET /v1/templates/{id}': {
      summary: 'Retrieve template',
      description:
        'Returns a template with its current approval `status`. If it was rejected, `rejection_reason` gives the reason. If Routa could not send it to WhatsApp (`status: failed`), `failure_code` gives the reason and `failure_detail` carries the provider\'s own sentence, when it gave one. Through the API, you have to create the template again. In the dashboard, a `failed` or `rejected` template can be edited and sent again.\n\nWhile a deletion requested in the dashboard is in progress, `deletion_requested` is `true` and the template cannot be used to send.',
      params: { id: 'Template ID (`tmpl_...`).' },
    },
    'POST /v1/templates/media': {
      summary: 'Upload header media',
      description:
        'Uploads an image, a video or a document to use as a template header. Send the file bytes **directly in the body**, with the `Content-Type` of the file. The format is inferred from the type.\n\n| Format | Accepted types | Maximum size |\n| --- | --- | --- |\n| `image` | `image/jpeg`, `image/png` | 5 MB |\n| `video` | `video/mp4` | 16 MB |\n| `document` | `application/pdf` | 100 MB |\n\nUse the returned `id` in `components.header.media_id` when you create the template.\n\nThis file is the sample WhatsApp reviews. It is not reused when you send: each message carries its own file, uploaded with [`POST /v1/media`](/en/api-reference/endpoint/media/upload).',
      body: 'The file bytes, with the `Content-Type` of the file (for example `image/png`).',
    },
    'POST /v1/media': {
      summary: 'Upload or host media',
      description:
        'Stores a media file in Routa\'s custody. There are two ways, chosen by the `Content-Type`:\n\n- **Bytes:** send the file in the body, with the `Content-Type` of the file.\n- **URL:** send `application/json` with `{ "source_url": "https://..." }` and Routa downloads the file. The URL must be public.\n\nAccepted types and sizes follow the WhatsApp limits. See [Media](/en/concepts/media).\n\nThe returned `id` is what you pass in `template.header_parameter.media_id` to send a template with a media header.',
      request: {
        source_url: 'Public URL of the file Routa should download.',
      },
      binary: 'The file bytes. Use the real `Content-Type` of the file, for example `image/jpeg`.',
    },
    'GET /v1/media/{id}': {
      summary: 'Retrieve media',
      description:
        'Returns the media object with a **fresh signed URL**, valid for 15 minutes, when `status` is `ready`. If it is `pending`, retrieve it again in a moment.',
      params: { id: 'Media ID (`med_...`).' },
    },
    'GET /v1/usage': {
      summary: 'Retrieve usage',
      description:
        'Returns the metered usage of the project over a period, with one row per combination of metric, channel type and provider. The current day, still open, is read live. The range spans 92 days at most.',
    },
    'GET /v1/whoami': {
      summary: 'Identify the API key',
      description:
        'Resolves the API key in use to its organization, project and scopes. It has no side effects and accepts any valid key, which makes it ideal for checking a key.',
    },

    'POST /v1/partner/projects': {
      statuses: {
        200: 'A project with this `external_ref` already existed. It is returned unchanged',
        201: 'Project created',
        402: 'Your plan\'s project limit is reached (`project_limit_exceeded`, with `error.details.limit`)',
        ...PARTNER_STATUSES,
        422: 'Invalid request (`request_invalid`, `invalid_project_name`, `invalid_external_ref`)',
      },
      summary: 'Create a customer project',
      description:
        'Creates the project of one of your customers. Use **one project per customer**.\n\nThe `external_ref` is **your** ID for the customer. It is unique in the organization and never changes. Repeating the call with the same `external_ref` does not create a second project: the API returns the existing one with `200`, and the `name` you send is ignored. The first call returns `201`.\n\nCreating the project is optional: a customer\'s first [signed link](/en/partners/signed-link) also creates it. The project is always created as live (`environment: live`).\n\nYour plan limits the number of projects. When you reach the limit, the API returns `402 project_limit_exceeded`. Deleting the project of a customer who left frees the slot.',
      request: {
        name: 'Project name, from 1 to 200 characters. The customer sees it on the connection page. It is a display name, not an identity.',
        external_ref: 'Your ID for the customer: 1 to 128 characters among `A-Z`, `a-z`, `0-9`, `.`, `_`, `:` and `-`. Never use an email address, phone number or name. It is unique in the organization and set once.',
      },
    },
    'GET /v1/partner/projects': {
      statuses: { ...PARTNER_STATUSES, 422: 'Invalid request (`request_invalid`, `invalid_cursor`, `invalid_external_ref`)' },
      summary: 'List projects',
      description:
        'Lists the projects created through the Partner API, with cursor pagination. Projects your team created in the dashboard do not appear.\n\nFilter by `external_ref` to find a customer\'s project, or by `has_channel` to separate those who already connected a number from those who have not.',
      params: {
        external_ref: 'Returns only the project with this `external_ref`. An empty page when no project has it.',
        has_channel: 'Use `false` for projects with no channel at all and `true` for those with at least one, in any state. A project that only has disabled channels is **not** a project without a channel. Any other value returns `422`.',
        ...PARTNER_PAGE_PARAMS,
      },
    },
    'GET /v1/partner/projects/{projectId}': {
      statuses: { ...PARTNER_STATUSES },
      summary: 'Retrieve project',
      description:
        'Returns the project with its `external_ref` and its channels (`id` and `status`).\n\nIt is **this** request, and not the redirect of the signed link, that confirms a connection. The redirect is only a hint: anyone can forge a request to your `redirect_url`. See the [onboarding guide](/en/partners/onboarding).',
      params: { projectId: PARTNER_PROJECT_ID },
    },
    'PATCH /v1/partner/projects/{projectId}': {
      statuses: { ...PARTNER_STATUSES, 422: 'Invalid request (`request_invalid`, `invalid_project_name`, `external_ref_immutable`)' },
      summary: 'Rename project',
      description:
        'Renames the project. The `external_ref` **cannot change**: sending its current value is accepted, and any other value returns `422 external_ref_immutable`.',
      request: {
        name: 'New display name, from 1 to 200 characters.',
        external_ref: 'Accepted only to be refused. Send the current value or omit the field.',
      },
      params: { projectId: PARTNER_PROJECT_ID },
    },
    'DELETE /v1/partner/projects/{projectId}': {
      statuses: {
        202: 'The deletion is not finished yet. Repeat the call until you get `204`',
        204: 'The project is deleted',
        ...PARTNER_STATUSES,
        409: 'The project cannot be deleted (`project_not_deletable`). `error.details.reason` is `has_enabled_channel` or `last_project`',
      },
      summary: 'Delete project',
      description:
        'Deletes a customer\'s project and everything in it, to free its slot in your plan\'s project limit. An abandoned link or a customer who left keeps counting until you delete the project.\n\nRequires the `projects:delete` scope, which a new key does **not** have. Only a project created through the Partner API is accepted.\n\nThe API deletes the project\'s messages, templates, events, contacts, keys, webhook endpoints, media files and **disabled** channels. The numbers of those channels become free. The plan, the allowance, the audit log and the partner keys of the organization do not change. Nothing changes on WhatsApp.\n\nThe project cannot be deleted while it still has a channel that is not disabled (`has_enabled_channel`) or when it is the last project of the organization (`last_project`). In both cases the response is `409 project_not_deletable`.\n\nThe response is `204` once the project is gone. On a large project, a call can delete only part of it and return `202` with `status: deleting`. The project is still there, partly deleted. **Repeat the same call until you get `204`.**',
      params: { projectId: PARTNER_PROJECT_ID },
    },
    'POST /v1/partner/projects/{projectId}/api_keys': {
      statuses: {
        201: 'Key created. The `secret` is shown only once',
        ...PARTNER_STATUSES,
        422: 'Invalid request (`request_invalid`, `invalid_api_key_name`)',
      },
      summary: 'Issue project API key',
      description:
        'Issues the API key of a project. **This** key, not the partner key, is what the customer\'s traffic uses on `/v1/messages`, `/v1/templates` and the other routes. The partner key never sends messages.\n\nThe `secret` is shown **only once**, in the response. Store it safely.\n\nRequires the `api_keys:write` scope, which a new partner key does **not** have. A leaked partner key with this scope can issue keys that send messages for any of your customers. Restrict it to the addresses of your servers and set an expiry.\n\nAsk for the smallest set of scopes that works. The scopes of a project key are listed in [Authentication](/en/authentication). Unknown values are ignored, and `scopes: []` creates a key that cannot do anything.',
      request: {
        name: 'What you call this key, for example `Backend of customer 123`. At most 80 characters, after trimming the surrounding spaces.',
        scopes: 'Scopes of the project key. Ask only for the ones you need.',
        expires_at: 'When the key expires, in ISO 8601. Without this field, the key does not expire.',
        ip_allowlist: 'IPv4 addresses or IPv4 CIDR blocks allowed to use the key. IPv6 addresses are compared as exact text. An empty list applies no restriction.',
      },
      params: { projectId: PARTNER_PROJECT_ID },
    },
    'POST /v1/partner/projects/{projectId}/api_keys/{id}/rotate': {
      statuses: { 201: 'New key created. The `secret` is shown only once', ...PARTNER_STATUSES },
      summary: 'Rotate project API key',
      description:
        'Creates a replacement for the given key. The original key **stays active** until you revoke it, so you can swap the key in your system without interrupting sends. The response carries the `secret` of the new key, shown only once.',
      params: {
        projectId: PARTNER_PROJECT_ID,
        id: 'ID of the project API key (`key_...`).',
      },
    },
    'POST /v1/partner/projects/{projectId}/api_keys/{id}/revoke': {
      statuses: { 200: 'Key revoked. `revoked_at` says when', ...PARTNER_STATUSES },
      summary: 'Revoke project API key',
      description:
        'Revokes the key. It stops working immediately. Use it after you [rotate](/en/api-reference/endpoint/partner/rotate-project-api-key) a key, or when a customer leaves.',
      params: {
        projectId: PARTNER_PROJECT_ID,
        id: 'ID of the project API key (`key_...`).',
      },
    },
    'GET /v1/partner/channels': {
      statuses: { ...PARTNER_STATUSES, 422: 'Invalid request (`request_invalid` for an unknown `status`, `invalid_cursor`, `invalid_external_ref`)' },
      summary: 'List customer channels',
      description:
        'Lists, in one call, the channels of all your customers, in any state (`pending`, `active`, `degraded` and `disabled`). Each channel carries the `external_ref` of its project.\n\nA `disabled` channel keeps the project from being deleted and still holds the number. To free the number, [delete the channel](/en/api-reference/endpoint/partner/delete-channel).\n\nThe item carries no credentials and no provider data.',
      params: {
        status: 'Returns only the channels in this state: `pending`, `active`, `degraded` or `disabled`. Any other value returns `422`.',
        project_id: 'Returns only the channels of this project (`proj_...`). An empty page when the organization does not have the project.',
        external_ref: 'Returns only the channels of the project with this `external_ref`. An empty page when no project has it.',
        ...PARTNER_PAGE_PARAMS,
      },
    },
    'DELETE /v1/partner/projects/{projectId}/channels/{channelId}': {
      statuses: {
        204: 'The channel is deleted',
        ...PARTNER_STATUSES,
        409: 'The channel is not disabled (`channel_not_disabled`)',
      },
      summary: 'Delete disabled channel',
      description:
        'Deletes a **disabled** channel of one of your projects, to free the number so the customer can connect it again.\n\nRequires the `channels:write` scope, which a new partner key does **not** have. A channel in any other state returns `409 channel_not_disabled`.\n\nThe API deletes the channel, its credential and its templates. Messages, usage and events keep referring to the channel. Nothing changes on WhatsApp.',
      params: {
        projectId: PARTNER_PROJECT_ID,
        channelId: 'Channel ID (`chan_...`).',
      },
    },
    'GET /v1/partner/webhook': {
      statuses: { 200: 'Success', ...PARTNER_STATUSES, 404: 'The organization has not set up the webhook yet (`webhook_endpoint_not_found`), or the plan does not include the Partner API (`partner_api_not_available`)' },
      summary: 'Retrieve organization webhook',
      description:
        'Returns the single webhook endpoint of the organization, with `status`, `consecutive_failures` and the times of the last success and the last failure. The secret is never returned.\n\nThere is no read-only scope: this route uses `webhooks:write`.',
    },
    'PUT /v1/partner/webhook': {
      statuses: {
        200: 'Endpoint updated and re-enabled. The response does not include the secret',
        201: 'Endpoint created. The `secret` is shown only once',
        ...PARTNER_STATUSES,
        422: 'Invalid request (`request_invalid`, `invalid_webhook_url`, `invalid_subscribed_types`)',
      },
      summary: 'Set organization webhook',
      description:
        'Sets the **only** webhook endpoint of the organization, which receives the events of **all** your customers. Each event carries the `project_id` and the `external_ref` of the project, so you route by your own ID without keeping a lookup table.\n\nThe first call creates the endpoint and returns `201` with the signing `secret`, **shown only once**. Later calls (`200`) replace the URL and the subscribed types, re-enable the endpoint and do not return the secret.\n\nSignatures and attempts follow the rules of a project\'s [webhooks](/en/webhooks/overview). You can also keep endpoints on individual projects: in that case, you receive both deliveries.\n\nAn endpoint that carries many customers is the bottleneck of all of them. It has at most 32 concurrent deliveries (8 on a project endpoint), so answer fast and queue the work on your side. See [Organization webhook](/en/partners/webhook).',
      request: {
        url: 'HTTPS URL that receives the events of every project in the organization. The address must resolve to a public host.',
        subscribed_types: 'Event types or per-resource wildcards (`message.*`, `channel.*`, `template.*`). At least one. The bare `*` wildcard is not accepted.',
      },
    },
    'POST /v1/partner/webhook/rotate_secret': {
      statuses: { 201: 'New secret generated. It is shown only once', ...PARTNER_STATUSES, 404: 'The organization has not set up the webhook yet (`webhook_endpoint_not_found`), or the plan does not include the Partner API (`partner_api_not_available`)' },
      summary: 'Rotate webhook secret',
      description:
        'Generates a new signing secret and returns it, **only once**. The previous secret keeps signing deliveries for **24 hours**, so you can swap the secret in your system without losing events. See [Verify signatures](/en/webhooks/signatures).',
    },
  },

  schemas: {
    Error: {
      error: 'Error details.',
      'error.type': 'Error category: `invalid_request_error`, `authentication_error`, `permission_error`, `not_found_error`, `conflict_error`, `rate_limit_error`, `billing_error` or `api_error`.',
      'error.code': 'Stable, machine-readable code. See [Error codes](/en/errors/error-codes).',
      'error.message': 'Human-readable text, in English. It can change, so do not parse it.',
      'error.param': 'The request field at fault, when it applies. It is filled in on `request_invalid` (the field outside the schema, such as `template.button_parameters.0.index`) and on template errors: `name` in `template_name_invalid`; `body_text`, `components.header`, `components.footer` or `components.buttons` in `template_components_invalid`; and `variable_examples`, `variable_examples.<position>`, `components.header.example` or `components.buttons.<position>.example` when `template_variables_invalid` refuses an example.',
      'error.doc_url': 'Link to the documentation of the code, when available.',
      'error.details': 'Actionable values, such as `limit`, `used` and `resets_at` in `message_quota_exceeded`, or `reason`, which tells apart the causes behind one code, in errors such as `invalid_recipient` and `template_variables_invalid`. See [Actionable details](/en/errors/overview#actionable-details).',
      'error.request_id': 'Request ID. Quote it when you contact support.',
    },
    Message: {
      id: 'Message ID.',
      channel: 'ID of the channel used.',
      direction: 'Message direction: `outbound` (left the channel\'s number, through the API or the WhatsApp Business app) or `inbound` (received).',
      origin: 'Where an `outbound` message came from: `api` (sent through Routa) or `business_app` (the business sent it from the WhatsApp Business app, on a number connected in coexistence mode). A `business_app` message is not billed and does not count as usage. It is `null` on an `inbound` message.',
      from: 'Sender address, in E.164.',
      to: 'Recipient address, in E.164. On a `business_app` message, it can be a provider identifier when the recipient\'s number is unknown.',
      content: 'Message content. The `type` field gives the format. It is `null` once retention removes the content; `content_redacted_at` then gives the time of the removal.',
      'content.[text].type': 'Always `text` on a text message.',
      'content.[text].body': 'Body of the text.',
      'content.[image].type': 'Always `image` on an image.',
      'content.[image].media_id': 'ID (`med_...`) of the file stored by Routa. Call `GET /v1/media/{id}` to get a signed URL.',
      'content.[image].caption': 'Caption. Absent when there is none.',
      'content.[document].type': 'Always `document` on a document.',
      'content.[document].media_id': 'ID (`med_...`) of the file stored by Routa. Call `GET /v1/media/{id}` to get a signed URL.',
      'content.[document].filename': 'File name. Absent when there is none.',
      'content.[document].caption': 'Caption. Absent when there is none.',
      'content.[audio].type': 'Always `audio` on an audio message.',
      'content.[audio].media_id': 'ID (`med_...`) of the file stored by Routa. Call `GET /v1/media/{id}` to get a signed URL.',
      'content.[video].type': 'Always `video` on a video.',
      'content.[video].media_id': 'ID (`med_...`) of the file stored by Routa. Call `GET /v1/media/{id}` to get a signed URL.',
      'content.[video].caption': 'Caption. Absent when there is none.',
      'content.[sticker].type': 'Always `sticker` on a sticker.',
      'content.[sticker].media_id': 'ID (`med_...`) of the file stored by Routa. Call `GET /v1/media/{id}` to get a signed URL.',
      'content.[location].type': 'Always `location` on a location.',
      'content.[location].latitude': 'Latitude of the place.',
      'content.[location].longitude': 'Longitude of the place.',
      'content.[location].name': 'Name of the place. Absent when there is none.',
      'content.[location].address': 'Address of the place. Absent when there is none.',
      'content.[reaction].type': 'Always `reaction` on a reaction.',
      'content.[reaction].target_message_id': 'ID (`msg_...`) of the message that was reacted to.',
      'content.[reaction].emoji': 'The reaction emoji. An empty string means an earlier reaction was removed.',
      'content.[template].type': 'Always `template` on a template send.',
      'content.[template].template_id': 'ID (`tmpl_...`) of the template sent.',
      'content.[template].body_parameters': 'The values of the `{{n}}` variables of the body, in order.',
      'content.[template].header_parameter': 'What was sent to the template header: `text`, the value of its variable, or `media_id` (with `filename`, on a document). Absent when the header asks for nothing.',
      'content.[template].header_parameter.0.text': 'The value of the variable in the text header.',
      'content.[template].header_parameter.1.media_id': 'ID (`med_...`) of the file sent in the media header.',
      'content.[template].header_parameter.1.filename': 'File name of a document header. Absent when none was given.',
      'content.[template].button_parameters': 'The values sent to the URL buttons with a variable, as received. `index` is the position of the button in `components.buttons`, starting at 0. Absent when the template asks for none.',
      'content.[template].button_parameters.[].index': 'The position of the button in `components.buttons`, starting at 0.',
      'content.[template].button_parameters.[].text': 'The value that replaced `{{1}}` in the button URL.',
      'content.[unsupported].type': 'Always `unsupported`: received content that Routa does not represent yet.',
      content_redacted_at: 'When retention removed the message content. `null` while the message still has it.',
      status: 'Current state in the lifecycle. The status never goes back.',
      failure_code: 'Reason for the failure, from a closed set of Routa codes, never a provider code. `null` until the message fails.',
      metadata: 'Up to 20 text key-value pairs that you own.',
      accepted_at: 'When Routa accepted the message.',
      sent_at: 'When the provider accepted the message. `null` if it has not happened yet.',
      delivered_at: 'When delivery was confirmed. `null` if it has not happened yet.',
      read_at: 'When the recipient read it. `null` if it has not happened yet.',
      failed_at: 'When the message failed. `null` if it did not fail.',
    },
    MessageList: {
      data: 'Messages on this page.',
      has_more: 'Whether there are more pages.',
      next_cursor: 'Cursor of the next page, or `null` on the last one.',
    },
    Event: {
      id: 'Event ID. This is the deduplication key.',
      type: 'Event type, in the format `resource.past_tense_action`.',
      api_version: 'Version of the public format of the resource in `data`.',
      schema_version: 'Version of the event envelope.',
      project_id: 'Project that owns the event.',
      external_ref: 'The `external_ref` of the project (the customer\'s ID on the partner platform), or `null` on a project that has none. Set once and never changes.',
      sequence: 'Monotonic number, useful to detect gaps. It is not a promise of delivery order.',
      occurred_at: 'When the fact happened.',
      recorded_at: 'When Routa recorded the event.',
      data: 'The full resource in its current state, not a diff. For message events it is the message; for template events, the template.',
    },
    EventList: {
      data: 'Events on this page.',
      has_more: 'Whether there are more events.',
      next_cursor: 'ID of the last event on the page, or `null` on the last one. Use it in `after`.',
    },
    Template: {
      id: 'Template ID.',
      channel: 'Channel the template belongs to.',
      name: 'Template name.',
      language: 'The WhatsApp language code, such as `pt_BR` or `en_US`.',
      category: 'Category: `marketing`, `utility` or `authentication`.',
      body_text: 'The template body, with the `{{1}}`, `{{2}}`, … placeholders. It is `null` only on an imported, read-only template (`read_only`), which Routa cannot reproduce.',
      variables: 'Positional placeholders of the body (`{{1}}`, `{{2}}`, …).',
      'variables.[].index': 'The number of the variable, starting at 1.',
      'variables.[].example': 'The example written for the variable. Absent when the template has none for it, such as an imported template or one created before examples were required.',
      components: 'Header, footer and buttons of the template. The field is omitted, not empty, on a body-only template.',
      'components.header': 'Template header: text (`kind: text`) or media (`kind: media`). Absent when the template has no header.',
      'components.header.[text].kind': 'Always `text` on a text header.',
      'components.header.[text].text': 'Header text.',
      'components.header.[text].example': 'The example of the header variable. Absent when there is no variable or no example.',
      'components.header.[media].kind': 'Always `media` on a media header.',
      'components.header.[media].format': 'Media format: `image`, `video` or `document`.',
      'components.header.[media].media_id': 'ID (`tmedia_...`) of the header sample file.',
      'components.footer': 'Template footer. Absent when the template has none.',
      'components.footer.text': 'Footer text.',
      'components.buttons': 'Template buttons, in order. Absent when the template has none.',
      'components.buttons.[].[quick_reply].kind': 'Always `quick_reply`: a quick reply button.',
      'components.buttons.[].[quick_reply].text': 'Button text.',
      'components.buttons.[].[phone_number].kind': 'Always `phone_number`: a button that calls a number.',
      'components.buttons.[].[phone_number].text': 'Button text.',
      'components.buttons.[].[phone_number].phone_number': 'The number the button calls.',
      'components.buttons.[].[url].kind': 'Always `url`: a button that opens an address.',
      'components.buttons.[].[url].text': 'Button text.',
      'components.buttons.[].[url].url': 'Address the button opens. It can have the `{{1}}` variable, at the end.',
      'components.buttons.[].[url].example': 'The example of the URL\'s `{{1}}`. Absent when there is no variable or no example.',
      status: 'Approval state. Only `approved` allows sending. `rejected` means the provider reviewed the template and refused it. `failed` means Routa could not send it to the provider. A `failed` or `rejected` template can be edited and sent again in the dashboard, and then goes back to `submitted`.',
      rejection_reason: 'Reason for the rejection, when `status` is `rejected`.',
      failure_code: 'Why it could not be sent for approval, when `status` is `failed`. `null` in every other status.',
      failure_detail: 'Only when `status` is `failed` and the provider explained why: its own sentence, written for a person and often in the language of the account. It is informational text. Never compare against it; use `failure_code`. `null` otherwise.',
      deletion_requested: '`true` from the moment a deletion is accepted (made in the dashboard) until Routa finishes deleting the template on WhatsApp. In between, the template cannot be used to send, and a message that cites it returns `422 template_not_sendable`. `false` otherwise.',
      deletion_failure_detail: 'Why the last deletion ended without deleting the template, in the provider\'s own sentence when it gave one. It is informational text. `null` when no deletion failed.',
      origin: 'Who created the template: `routa` for a template created by Routa, `provider` for one that already existed on WhatsApp and was imported.',
      read_only: '`true` for an imported template that Routa cannot reproduce. Sending a message with it returns `422 template_not_sendable`. Always `false` when `origin` is `routa`.',
      unsupported_components: 'Components of an imported template that Routa cannot reproduce. Empty when `read_only` is `false`.',
      created_at: 'When the template was created.',
      updated_at: 'When the template was last updated.',
    },
    TemplateList: {
      data: 'Templates on this page.',
      has_more: 'Whether there are more pages.',
      next_cursor: 'Cursor of the next page, or `null` on the last one.',
    },
    WebhookEndpoint: {
      id: 'Endpoint ID.',
      url: 'URL that receives the events.',
      subscribed_types: 'Subscribed event types, including wildcards such as `message.*`.',
      api_version: 'API version pinned when the endpoint was created.',
      status: 'Endpoint state: `enabled`, `disabled_by_user` or `disabled_by_system`.',
      consecutive_failures: 'Consecutive delivery failures. Resets on every success.',
      last_success_at: 'Last successful delivery, or `null`.',
      last_failure_at: 'Last failed delivery, or `null`.',
      created_at: 'When the endpoint was created.',
    },
    WebhookEndpointWithSecret: {
      id: 'Endpoint ID.',
      url: 'URL that receives the events.',
      subscribed_types: 'Subscribed event types, including wildcards such as `message.*`.',
      api_version: 'API version pinned when the endpoint was created.',
      status: 'Endpoint state: `enabled`, `disabled_by_user` or `disabled_by_system`.',
      consecutive_failures: 'Consecutive delivery failures. Resets on every success.',
      last_success_at: 'Last successful delivery, or `null`.',
      last_failure_at: 'Last failed delivery, or `null`.',
      created_at: 'When the endpoint was created.',
      secret: 'Signing secret. Shown only on creation and rotation. Store it safely.',
    },
    WebhookEndpointList: {
      data: 'Endpoints of the project.',
      has_more: 'Whether there are more pages. Always `false` today.',
      next_cursor: 'Always `null`. The listing returns every endpoint at once.',
    },
    WebhookDelivery: {
      id: 'Delivery ID.',
      event_id: 'Event delivered.',
      event_type: 'Type of the event delivered.',
      state: 'Delivery state: `pending`, `in_flight`, `retrying`, `succeeded` or `exhausted`.',
      attempt_count: 'Attempts made.',
      next_attempt_at: 'When the next attempt happens.',
      last_response_status: 'HTTP status of the last response from your server, or `null`.',
      last_error_code: 'Code of the last error, such as a timeout or a connection failure, or `null`.',
      succeeded_at: 'When the delivery succeeded, or `null`.',
      exhausted_at: 'When it ran out of attempts, or `null`.',
      created_at: 'When the delivery was created.',
    },
    WebhookDeliveryList: {
      data: 'Deliveries on this page.',
      has_more: 'Whether there are more pages.',
      next_cursor: 'Cursor of the next page, or `null` on the last one.',
    },
    ReplayResult: {
      replayed_count: 'Number of deliveries replayed.',
    },
    Media: {
      id: 'Media ID.',
      content_type: 'MIME type of the file.',
      status: 'State: `pending`, `ready` or `unavailable`.',
      url: 'Signed URL, valid for 15 minutes. Present only when `status` is `ready`.',
    },
    TemplateMedia: {
      id: 'ID of the header media. Use it in `components.header.media_id`.',
      format: 'Format: `image`, `video` or `document`.',
      size_bytes: 'File size, in bytes.',
      content_type: 'MIME type of the file.',
      created_at: 'When the file was uploaded.',
    },
    Usage: {
      from_date: 'Start of the period (inclusive).',
      to_date: 'End of the period (exclusive).',
      data: 'One row per combination of metric, channel type and provider.',
      'data.[].metric': 'Metric measured.',
      'data.[].channel_type': 'Channel type, or `null`.',
      'data.[].provider': 'Provider, or `null`.',
      'data.[].quantity': 'Quantity in the period.',
      'data.[].unit': 'Unit of the metric.',
    },
    Whoami: {
      organization_id: 'Organization that owns the key.',
      project_id: 'Project the key belongs to.',
      api_key_id: 'Key ID.',
      scopes: 'Scopes granted to the key.',
    },
    PartnerProject: {
      id: 'Project ID.',
      name: 'Display name of the project.',
      external_ref: 'Your ID for the customer. Unique in the organization and set once.',
      environment: 'Project environment. Partner API projects are always `live`.',
      created_at: 'When the project was created.',
    },
    PartnerProjectList: {
      data: 'Projects on this page.',
      has_more: 'Whether there are more pages.',
      next_cursor: 'Cursor of the next page, or `null` on the last one.',
    },
    PartnerProjectDetail: {
      id: 'Project ID.',
      name: 'Display name of the project.',
      external_ref: 'Your ID for the customer.',
      environment: 'Project environment.',
      created_at: 'When the project was created.',
      channels: 'Channels of the project, in any state. An `active` channel means the customer finished connecting.',
      'channels.[].id': 'Channel ID.',
      'channels.[].status': 'Channel state: `pending`, `active`, `degraded` or `disabled`.',
    },
    PartnerProjectDeleting: {
      project_id: 'Project being deleted.',
      status: 'Always `deleting`. The project is still there, partly deleted. Repeat the call until you get `204`.',
    },
    PartnerChannelList: {
      data: 'Channels on this page.',
      has_more: 'Whether there are more pages.',
      next_cursor: 'Cursor of the next page, or `null` on the last one.',
      'data.[].id': 'Channel ID.',
      'data.[].project_id': 'Project that owns the channel.',
      'data.[].external_ref': 'The `external_ref` of the project.',
      'data.[].address': 'Channel address, in E.164.',
      'data.[].status': 'Channel state: `pending`, `active`, `degraded` or `disabled`.',
      'data.[].status_reason_code': 'Why the channel is `degraded` or `disabled`: `provider_auth_repeated_failure` (`degraded`), `disconnected_by_customer` or `offboarded` (`disabled`). `null` otherwise.',
      'data.[].connection_mode': 'How the number was connected: `cloud_api` or `coexistence` (the number stays in the WhatsApp Business app).',
      'data.[].disconnection_reason': 'The reason the provider gave for the disconnection: `account_disconnected`, `business_downgrade`, `change_number`, `companion_inactivity`, `primary_inactivity`, `user_re_registered` or `unknown`. `null` when there was no disconnection.',
      'data.[].created_at': 'When the channel was created.',
    },
    PartnerProjectApiKey: {
      id: 'Key ID.',
      project_id: 'Project the key belongs to.',
      name: 'The name you gave the key, or `null`.',
      key_prefix: 'First characters of the key, safe to display.',
      last_four: 'Last four characters of the key.',
      scopes: 'Scopes granted to the project key.',
      expires_at: 'When the key expires, or `null` if it does not.',
      ip_allowlist: 'Allowed IP addresses or CIDR blocks. An empty list applies no restriction.',
      created_at: 'When the key was created.',
      revoked_at: 'When the key was revoked, or `null` while it is active.',
      last_used_at: 'Last use of the key, rounded to the minute, or `null`.',
    },
    PartnerProjectApiKeyWithSecret: {
      id: 'Key ID.',
      project_id: 'Project the key belongs to.',
      name: 'The name you gave the key, or `null`.',
      key_prefix: 'First characters of the key, safe to display.',
      last_four: 'Last four characters of the key.',
      scopes: 'Scopes granted to the project key.',
      expires_at: 'When the key expires, or `null` if it does not.',
      ip_allowlist: 'Allowed IP addresses or CIDR blocks. An empty list applies no restriction.',
      created_at: 'When the key was created.',
      revoked_at: 'When the key was revoked, or `null` while it is active.',
      last_used_at: 'Last use of the key, rounded to the minute, or `null`.',
      secret: 'The full API key. Shown **only now**. Store it safely.',
    },
  },
}
