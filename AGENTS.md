# Documentation project instructions

## About this project

- This is the official documentation site for **Routa**, a MultiON product: messaging infrastructure (WhatsApp first) with a REST API, an official Node.js SDK and webhooks.
- Built on [Mintlify](https://mintlify.com). Pages are MDX files with YAML frontmatter. Configuration lives in `docs.json`.
- The content ships in **Brazilian Portuguese** (default, at the root) and **English** (under `en/`). Commit messages, code comments and this file are in English.
- Sources of truth, in order: the running API and its OpenAPI document (`http://localhost:3000/docs/json`), the `routa` repository (`apps/api`, `packages/*`), then the `routa-nodejs-sdk` repository. The architecture documents in `routa/docs/architecture` describe intent and can be ahead of the code. When they disagree with the code or with a live response, document the code.
- The API reference pages are generated from one spec per language: `openapi.json` and `en/openapi.json`. `scripts/build-openapi.mjs` builds both. Never edit them by hand. Change the files below and rebuild:
  - `scripts/openapi-shared.mjs`: structure shared by both languages (operations, scopes, limits, order, examples).
  - `scripts/openapi-copy.mjs`: Portuguese wording.
  - `scripts/openapi-copy.en.mjs`: English wording.
- Use the Mintlify MCP server, `https://mcp.mintlify.com`, to edit content and settings via MCP.
- Use the Mintlify docs MCP server, `https://www.mintlify.com/docs/mcp`, to query information about using Mintlify via MCP.

## Two languages

- **Every text changes in both languages, in the same change.** This covers pages, spec copy and navigation labels. Never leave a page in one language only: an untranslated page is a 404.
- Both trees have the same file names and the same structure. `concepts/media.mdx` pairs with `en/concepts/media.mdx`.
- Never list the same page path in two languages in `docs.json`. Anchors and the navbar are set inside each language, so keep them out of the shared top level.
- Internal links in English pages and in the English spec point to `/en/...`. An anchor comes from the heading of the target page in that language.
- An endpoint page names its own spec: `openapi: "openapi.json GET /v1/whoami"` in Portuguese and `openapi: "en/openapi.json GET /v1/whoami"` in English. A bare `openapi.json` on an English page silently renders Portuguese.
- Write natural English, not a literal translation. Both pages of a pair keep the same headings, code blocks, components and table rows.
- Field names, identifiers, error codes and code never change. Example values a reader would write (message text, template names, store names, domains, file names) follow the language of the page. Template examples use `pt_BR` in Portuguese and `en_US` in English.
- Where a signed link example in English sets `lang`, use `lang=en`.
- Cryptographic test vectors are identical in both languages: the signatures depend on every character.
- Before opening a pull request, run `node scripts/check-i18n.mjs`, `mint validate` and `mint broken-links --check-anchors`.

## Terminology

Use the same term everywhere, in each language. For a term that is not listed, follow `routa/apps/dashboard/src/lib/i18n/GLOSSARY.md` and the website copy in `routa/apps/www/src/content/`.

| Portuguese | English | Avoid |
| --- | --- | --- |
| chave de API | API key | token, API key (in Portuguese prose) |
| projeto | project | tenant, workspace |
| canal | channel | número, linha, number, line (a channel is a configured address, not a phone line) |
| mensagem | message | SMS, notificação, notification |
| franquia | allowance | cota, quota (in prose) |
| entrega (de webhook) | delivery (webhook) | tentativa, callback |
| endpoint de webhook | webhook endpoint | webhook (when you mean the registered resource) |
| aceita (`accepted`) | accepted | enviada, sent, when the message has not reached the provider |
| painel | dashboard | console, panel; dashboard (in Portuguese prose) |
| chave de parceiro | partner key | partner token, chave de API or API key (when you mean `rt_partner_…`) |
| link assinado | signed link | magic link, invite link, link de convite. The English dashboard calls it "Onboarding link": say so once, on the signed link page |
| cliente (do parceiro) | customer | tenant, usuário final, end user |
| criar template | create template | submeter template, submit template (as the name of the action) |
| provedor | provider | vendor (for the messaging provider) |
| rotacionar | rotate | |
| reenviar (entrega) | replay | resend, retry (which is automatic) |

- Keep API identifiers, field names, error codes and event types in English and in code formatting: `message.delivered`, `channel_inactive`, `Idempotency-Key`. The SDK method `submit()` and the status `submitted` keep their names.
- Write `WhatsApp`, `Routa`, `MultiON`, `Meta` as shown.
- Routa is omnichannel, so the provider is a public concept: the `provider` field in `GET /v1/usage` and its values (for example `whatsapp_cloud`) are part of the contract and may appear in docs. In prose, prefer "provedor" / "provider" unless the channel type matters. Never document provider-specific payloads or error codes.

## Style preferences

- Use active voice and second person ("você", "you").
- Keep sentences concise: one idea per sentence.
- Use sentence case for headings.
- Bold for UI elements: clique em **Configurações**, click **Settings**. Use the label the dashboard shows in that language.
- Code formatting for file names, commands, paths, fields and code references.
- Show `cURL` and Node.js side by side in a `<CodeGroup>` whenever both exist.
- Use `<Note>`, `<Info>`, `<Tip>` and `<Warning>` sparingly. A `<Warning>` is for something that causes data loss, duplicates, security exposure or surprise charges.
- Start every endpoint-related claim by checking the code or a live response. Do not copy numbers (limits, timeouts, retention) from architecture documents without confirming them.

## Content boundaries

Document:

- The public data-plane API authenticated by project API key: messages, events, webhook endpoints, templates, media, usage and `whoami`.
- The Partner API authenticated by partner key (`rt_partner_…`, `/v1/partner/*`), the signed onboarding link and the organization webhook. Say the access is "concedido pela Routa" / "granted by Routa"; never name the plan that grants it. The Node.js SDK's partner client is experimental: say so.
- Behavior a customer can observe: statuses, events, errors, headers, limits and retention that are part of the published contract.
- The official Node.js SDK and its known gaps.

Do not document:

- Control-plane routes authenticated by session cookie (organizations, sessions, projects, API key management, channels, members, invitations, billing checkout), except as "done in the dashboard". This includes partner profile, partner key, signing secret and redirect origin management, and template edit, delete and sync.
- The public `/v1/connect/*` routes: they belong to Routa's own connect page, not to the partner's integration.
- Provider webhook receivers (`/providers/...`), internal queues, workers, database schema, dispatch states and other internals.
- Provider-specific payloads or error codes.
- Prices and plan limits that are marked provisional in the product. Link to the website instead.
- Features that are only planned. If the SDK or API does not support something yet, say so in a "not supported yet" note.
