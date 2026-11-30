# Routa documentation

Official documentation for [Routa](https://routa.chat), the messaging infrastructure by MultiON. Built with [Mintlify](https://mintlify.com). The content ships in Brazilian Portuguese (default, at the root) and English (under `en/`).

## What is covered

| Tab (pt-BR / en) | Content |
| --- | --- |
| **Documentação** / **Documentation** | Quickstart, API keys and scopes, environments, concepts (data model, messages, events, templates, media), guides, webhooks, reliability (idempotency, rate limits, pagination, delivery guarantees), errors, billing and partners (onboarding, signed link, partner keys, organization webhook). |
| **Referência da API** / **API reference** | Introduction (base URL, formats, limits, conventions) and one page per public endpoint, generated from the spec of the language. |
| **SDK Node.js** / **Node.js SDK** | Installation, configuration, resources, webhooks, pagination, error handling and types for `@routa-chat/sdk`. |

Only the public, API-key-authenticated surface is documented: the project-key routes (`/v1/messages`, `/v1/events`, `/v1/webhook_endpoints`, `/v1/templates`, `/v1/media`, `/v1/usage`, `/v1/whoami`) and the Partner API, which a partner key (`rt_partner_…`) authenticates (`/v1/partner/*`). Dashboard routes (sessions, projects, API keys, channels, members, billing, partner profile and partner key management) are intentionally left out.

## Repository layout

```text
docs.json                 Mintlify configuration and navigation
index.mdx, quickstart.mdx Entry pages
authentication.mdx        API keys and scopes
environments.mdx          Live and test projects
concepts/                 Data model, messages, events, templates, media
guides/                   Task-oriented guides
webhooks/                 Setup, signatures, retries, event types, reconciliation
reliability/              Idempotency, rate limits, pagination, delivery guarantees
errors/                   Error format and code catalog
billing/                  Plans, allowance and usage
api-reference/            Introduction and endpoint pages
sdk/                      Node.js SDK documentation
openapi.json              Public OpenAPI spec in Portuguese (generated, do not edit by hand)
en/                       English pages, same tree and file names, plus en/openapi.json
scripts/                  Spec generator, its copy per language and the parity check
```

## Development

Install the [Mintlify CLI](https://www.npmjs.com/package/mint) and run the preview at the root of the repository, where `docs.json` lives:

```bash
npm i -g mint
mint dev
```

The preview runs at `http://localhost:3000`. If the Routa API is already using that port, pick another one:

```bash
mint dev --port 3333
```

The Portuguese pages are served at the root (`/quickstart`) and the English ones under `/en` (`/en/quickstart`). A page that exists in one language only responds 404 in the other.

Before opening a pull request, run:

```bash
node scripts/check-i18n.mjs
mint validate
mint broken-links --check-anchors
```

`scripts/check-i18n.mjs` fails when the two languages drift apart: a page or an operation missing in one of them, a different navigation, headings, code blocks, components or table rows, a link or an anchor that is broken or crosses languages (in pages and in specs), or accented Portuguese in English text.

## Two languages

Every text changes in both languages, in the same change. When you add a page:

1. Create the page and its twin under `en/`, with the same file name.
2. Add both to `docs.json`, each in the navigation of its language (`navigation.languages`).
3. In the English page, point internal links to `/en/...`.
4. Run the checks above.

Automatic redirection by browser language is a Mintlify dashboard setting (**Language routing**), not part of this repository. Keep it off: the website and the dashboard should link to the address of their reader's language (`https://docs.routa.chat` or `https://docs.routa.chat/en`).

## Updating the API reference

`openapi.json` and `en/openapi.json` are generated from the live OpenAPI document that `apps/api` of the `routa` repository serves outside production. Do not edit them by hand.

1. Start the Routa API locally (it serves `http://localhost:3000/docs/json`).
2. Rebuild both specs:

   ```bash
   node scripts/build-openapi.mjs
   # or from a saved file or another URL
   node scripts/build-openapi.mjs path/to/docs-json.json
   ```

3. Review the diff of both files.
4. If the API gained an operation or a field, the script lists what is missing and writes nothing. Add the structure of the operation (id, tag, scope) to `scripts/openapi-shared.mjs` and its wording to `scripts/openapi-copy.mjs` and `scripts/openapi-copy.en.mjs`. For a new operation, also create the two pages under `api-reference/endpoint/` and `en/api-reference/endpoint/`, and add them to `docs.json`.

The script keeps only the public routes, converts the Elysia output into plain OpenAPI 3.0 and extracts shared schemas into `components`. It builds that structure once and applies the wording of each language to it. The text of the live document is discarded: the build fails when an operation, parameter, field or status has no text in either language, when a copy key exists in only one language, and when a copy key matches nothing in the spec. A dotted path in a copy file picks a `oneOf` variant by its `type` or `kind`, such as `content.[template].header_parameter`.

## Writing guidelines

See [`AGENTS.md`](./AGENTS.md) for terminology, style and content boundaries.

## Publishing

Install the Mintlify GitHub app from the [dashboard](https://dashboard.mintlify.com/settings/organization/github-app). Changes are deployed to production automatically after pushing to the default branch.

## License

[MIT](./LICENSE)
