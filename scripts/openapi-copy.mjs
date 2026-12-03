// Portuguese (pt-BR) copy applied by build-openapi.mjs on top of the generated
// spec. Only wording lives here: the structure is in openapi-shared.mjs.
// Every key has a twin in openapi-copy.en.mjs, and the build fails otherwise.
// Keep summaries short: Mintlify uses them as page titles.

// Status copy shared by every `/v1/partner/*` operation. These routes answer to a partner key, not to a project key.
const PARTNER_STATUSES = {
  401: 'Chave de parceiro ausente, inválida, revogada, expirada ou fora da lista de IPs permitidos (`partner_key_invalid`). Uma chave de projeto também recebe este erro',
  403: 'A chave de parceiro não tem o escopo necessário (`insufficient_scope`)',
  404: 'O recurso não existe, não pertence à sua organização ou não foi criado pela API de parceiro. Também retorna `partner_api_not_available` quando o plano não inclui a API de parceiro',
  429: 'Limite de taxa excedido: 10 requisições por segundo, com rajadas de até 30, por organização. Veja o header `Retry-After`',
}

const PARTNER_PAGE_PARAMS = {
  limit: 'Quantidade de itens por página, de 1 a 200. O padrão é 50.',
  cursor: 'Valor de `next_cursor` da página anterior. Trate-o como opaco.',
}
const PARTNER_PROJECT_ID = 'Identificador do projeto (`proj_...`). Só vale para um projeto criado pela API de parceiro.'

export const COPY = {
  // Values a reader would write in their own language. Template names keep to `a-z`, digits and `_`.
  samples: {
    messageText: 'Olá! Seu pedido foi confirmado.',
    templateName: 'confirmacao_pedido',
    templateLanguage: 'pt_BR',
    templateBody: 'Olá {{1}}! Seu pedido {{2}} foi confirmado.',
    firstVariable: 'Ana',
    buttonText: 'Acompanhar',
    siteUrl: 'https://exemplo.com',
    crmUrl: 'https://crm.exemplo.com',
    orderPath: 'pedidos',
    imageFile: 'imagem.png',
    customerName: 'Loja do Zé',
    customerNewName: 'Loja do Zé Ltda',
  },

  info: {
    title: 'API da Routa',
    description:
      'API REST para enviar e receber mensagens de WhatsApp, acompanhar a entrega e receber eventos normalizados por webhook.',
  },

  server: 'Produção',

  security: {
    bearerAuth:
      'Chave de API do projeto, no formato `rt_live_...` ou `rt_test_...`, enviada como `Authorization: Bearer <chave>`.',
    partnerAuth:
      'Chave de parceiro, no formato `rt_partner_...`, enviada como `Authorization: Bearer <chave>`. Vale apenas para as rotas `/v1/partner/*`. Uma chave de projeto não funciona nelas, e uma chave de parceiro não funciona nas demais rotas.',
  },

  tags: {
    messages: { name: 'Mensagens', description: 'Envie, consulte e liste mensagens.' },
    events: { name: 'Eventos', description: 'Consulte o log de eventos normalizados.' },
    webhooks: { name: 'Webhooks', description: 'Gerencie endpoints de webhook, segredos e entregas.' },
    templates: { name: 'Templates', description: 'Crie e consulte templates de WhatsApp.' },
    media: { name: 'Mídia', description: 'Envie e obtenha arquivos de mídia.' },
    usage: { name: 'Uso', description: 'Consulte o uso medido do projeto.' },
    identity: { name: 'Identidade', description: 'Identifique a chave de API em uso.' },
    partners: {
      name: 'Parceiros',
      description:
        'Crie um projeto por cliente, emita a chave de cada projeto, acompanhe os canais e receba os eventos de todos os clientes em um só webhook. Estas rotas usam uma chave de parceiro (`rt_partner_...`). Veja [API de parceiro](/partners/overview).',
    },
  },

  statuses: {
    200: 'Sucesso',
    201: 'Recurso criado',
    202: 'Aceito. O processamento é assíncrono',
    204: 'Sem conteúdo. A operação foi concluída',
    401: 'Chave de API ausente, inválida, revogada ou expirada (`api_key_invalid`)',
    402: 'Franquia ou limite do plano esgotado (`message_quota_exceeded`, `free_messages_exhausted`, `subscription_required`, `payment_failed`)',
    403: 'A chave não tem o escopo necessário (`insufficient_scope`)',
    404: 'O recurso não existe ou pertence a outro projeto',
    409: 'Conflito de idempotência ou de estado',
    422: 'Requisição inválida',
    429: 'Limite de taxa excedido. Veja o header `Retry-After`',
  },

  params: {
    id: 'Identificador do recurso.',
    limit: 'Quantidade de itens por página, de 1 a 100. O padrão é 20.',
    cursor: 'Valor de `next_cursor` da página anterior. Trate-o como opaco.',
    after: 'Retoma a listagem depois deste id de evento (`evt_...`).',
    type: 'Filtra por tipo de evento.',
    direction: 'Filtra pela direção da mensagem: `inbound` (recebida) ou `outbound` (enviada).',
    channel: 'Filtra pelo id do canal (`chan_...`).',
    state: 'Filtra pelo estado da entrega.',
    deliveryId: 'Identificador da entrega (`whd_...`).',
    from: 'Data UTC inicial, no formato `YYYY-MM-DD`, inclusiva.',
    to: 'Data UTC final, no formato `YYYY-MM-DD`, exclusiva. O intervalo tem no máximo 92 dias.',
  },

  operations: {
    'POST /v1/messages': {
      summary: 'Enviar mensagem',
      statuses: {
        404: 'O recurso não existe ou pertence a outro projeto (`channel_not_found`, `template_not_found`, `media_not_found`)',
        422: 'Requisição inválida (`request_invalid`, `channel_inactive`, `capability_unsupported`, `invalid_recipient`, `content_rejected`, `template_not_approved`, `template_paused`, `template_not_sendable`, `media_not_ready`, `media_content_type_rejected`)',
      },
      description:
        'Envia uma mensagem de texto ou de template por um canal.\n\nA resposta é `202 Accepted`: a mensagem foi gravada de forma durável, mas **ainda não foi entregue**. Acompanhe `sent`, `delivered`, `read` e `failed` por [webhooks](/webhooks/overview) ou por `GET /v1/messages/{id}`.\n\nInforme `text` ou `template`. Sem nenhum dos dois, a API retorna `content_rejected`. Com os dois, ela envia o template e ignora `text`. Envie o header `Idempotency-Key` para repetir a requisição com segurança. Veja [Idempotência](/reliability/idempotency).\n\nUm envio de template leva exatamente o que o template pede: um valor em `body_parameters` para cada variável do corpo, `header_parameter` quando o cabeçalho é um texto com variável ou uma mídia, e um item em `button_parameters` para cada botão de URL com variável. Um parâmetro ausente, sobrando, mal combinado ou vazio retorna `422 content_rejected`, assim como um valor que o WhatsApp recusa. Veja [Cabeçalho e botões](/guides/send-template-message#cabeçalho-e-botões).\n\nA validação do canal, do destinatário, do template e do arquivo do cabeçalho acontece no aceite e retorna o erro imediatamente. Uma requisição recusada não grava a mensagem nem consome franquia. Um template importado e somente leitura retorna `template_not_sendable`.',
      headers: {
        'Idempotency-Key': 'Chave única por mensagem lógica (um UUID v4, por exemplo). Repetir a requisição com a mesma chave e o mesmo corpo devolve a resposta original, com o header `Idempotent-Replay: true`. Uma chave reutilizada com outro corpo retorna `409 idempotency_key_reuse`. O registro é mantido por 24 horas.',
      },
      request: {
        channel: 'Identificador do canal pelo qual enviar (`chan_...`).',
        to: 'Destinatário em formato E.164, por exemplo `+5581999999999`. O `+` inicial é opcional. O número como o WhatsApp o identifica (o `from` de uma mensagem recebida) é aceito como veio, por exemplo um celular brasileiro sem o nono dígito, `558192311225`. Um valor fora desse formato retorna `request_invalid`; um número que não pode existir no país indicado retorna `invalid_recipient`.',
        text: 'Corpo da mensagem de texto, com até 4096 caracteres. É ignorado quando a requisição também traz `template`.',
        template: 'Template aprovado a enviar, no lugar de `text`.',
        'template.id': 'Identificador do template (`tmpl_...`). O template precisa estar `approved`.',
        'template.body_parameters': 'Valores posicionais para os placeholders `{{1}}`, `{{2}}`, … do corpo do template, na ordem. A quantidade precisa bater com a de variáveis do template. Um valor não pode ter quebra de linha, tabulação nem 5 espaços seguidos.',
        'template.header_parameter': 'O valor do cabeçalho do template. Envie `text` quando o cabeçalho de texto tem variável, ou `media_id` quando o cabeçalho é de mídia, em **todo** envio. Omita quando o cabeçalho não pede nada: não existe ou é um texto fixo.',
        'template.header_parameter.text': 'O valor da variável do cabeçalho. Só para cabeçalho de texto. Não pode ter quebra de linha, tabulação nem 5 espaços seguidos.',
        'template.header_parameter.media_id': 'O arquivo do cabeçalho de mídia: o `id` (`med_...`) devolvido por `POST /v1/media`, de um tipo que o formato do cabeçalho aceita (`image`: JPEG ou PNG; `video`: MP4; `document`: PDF). Um arquivo recebido de um contato é recusado. Só para cabeçalho de mídia.',
        'template.header_parameter.filename': 'O nome do arquivo que o destinatário vê. Opcional e só para cabeçalho de documento.',
        'template.button_parameters': 'Um item para cada botão de URL cuja URL tem variável. Os demais botões não recebem item.',
        'template.button_parameters.[].index': 'A posição do botão em `components.buttons`, como `GET /v1/templates/{id}` devolve, a partir de 0. Todos os botões contam, de qualquer tipo.',
        'template.button_parameters.[].text': 'O valor que substitui `{{1}}` na URL do botão. A Routa o repassa exatamente como veio, então aplique antes o *percent-encoding*: espaço, quebra de linha, letra acentuada, emoji e qualquer outro caractere fora do ASCII visível são recusados.',
        metadata: 'Até 20 pares chave-valor de texto, de propriedade do cliente, com 1 KB no total. É devolvido na consulta e nos eventos.',
      },
    },
    'GET /v1/messages': {
      summary: 'Listar mensagens',
      description:
        'Lista as mensagens do projeto, da mais recente para a mais antiga, com paginação por cursor. Filtre por `direction` para ver só as recebidas ou só as enviadas.\n\nEm um número conectado em modo de coexistência, a lista inclui as mensagens que a empresa enviou pelo app do WhatsApp Business (`origin: business_app`) e o histórico importado. Uma mensagem com conteúdo mais antigo que a retenção do plano vem com `content: null` e `content_redacted_at`.',
    },
    'GET /v1/messages/{id}': {
      summary: 'Consultar mensagem',
      description:
        'Retorna uma mensagem com o status atual e os horários de cada etapa (`sent_at`, `delivered_at`, `read_at`, `failed_at`).',
      params: { id: 'Identificador da mensagem (`msg_...`).' },
    },
    'POST /v1/messages/{id}/read': {
      summary: 'Marcar mensagem como lida',
      description:
        'Marca uma mensagem **recebida** (`inbound`) como lida e envia a confirmação de leitura ao remetente. Para uma mensagem enviada por você, retorna `422` com o código `message_direction_invalid`.',
      params: { id: 'Identificador da mensagem recebida (`msg_...`).' },
    },
    'GET /v1/events': {
      summary: 'Listar eventos',
      description:
        'Lista os eventos do projeto em ordem crescente de `sequence`, do mais antigo para o mais recente. É o caminho de **reconciliação** para quem perdeu entregas de webhook: guarde o `id` do último evento processado e passe-o em `after`.\n\nOs eventos ficam disponíveis por 90 dias. Veja [Reconciliar eventos](/webhooks/reconciliation).\n\nCada evento traz o `external_ref` do projeto, que é `null` quando o projeto não tem um.',
      params: { type: 'Filtra por tipo de evento, por exemplo `message.delivered` ou `template.deleted`.' },
    },
    'POST /v1/webhook_endpoints': {
      summary: 'Criar endpoint de webhook',
      description:
        'Registra uma URL para receber eventos. A resposta inclui o `secret` de assinatura, **exibido uma única vez**. Guarde-o para [verificar as assinaturas](/webhooks/signatures).\n\nA URL deve usar HTTPS e não pode apontar para endereços privados. `http://localhost` é aceito apenas em projetos de teste. Cada projeto pode ter até 5 endpoints.',
      request: {
        url: 'URL HTTPS que recebe os eventos. `http://` é aceito apenas para localhost em projetos de teste.',
        subscribed_types: 'Tipos de evento ou curingas por recurso (`message.*`, `channel.*`, `template.*`). Pelo menos um.',
      },
    },
    'GET /v1/webhook_endpoints': {
      summary: 'Listar endpoints de webhook',
      description:
        'Lista os endpoints de webhook do projeto (no máximo 5). O `secret` nunca é retornado nas listagens.',
    },
    'GET /v1/webhook_endpoints/{id}': {
      summary: 'Consultar endpoint de webhook',
      description:
        'Retorna um endpoint, incluindo `status`, `consecutive_failures` e os horários do último sucesso e da última falha.',
      params: { id: 'Identificador do endpoint (`whe_...`).' },
    },
    'PATCH /v1/webhook_endpoints/{id}': {
      summary: 'Atualizar tipos assinados',
      description:
        'Substitui a lista de tipos de evento assinados pelo endpoint. A lista não pode ser vazia e aceita curingas como `message.*`.',
      request: {
        subscribed_types: 'Nova lista de tipos ou curingas. Substitui a lista atual.',
      },
      params: { id: 'Identificador do endpoint (`whe_...`).' },
    },
    'POST /v1/webhook_endpoints/{id}/rotate_secret': {
      summary: 'Rotacionar segredo',
      description:
        'Gera um novo segredo de assinatura e o retorna. O segredo anterior continua válido por **24 horas**, e durante esse período as entregas são assinadas com os dois. Veja [Verificar assinaturas](/webhooks/signatures).',
      params: { id: 'Identificador do endpoint (`whe_...`).' },
    },
    'POST /v1/webhook_endpoints/{id}/disable': {
      summary: 'Desativar endpoint',
      description:
        'Pausa as entregas para o endpoint (`status: disabled_by_user`). Os eventos continuam sendo gravados no log.',
      params: { id: 'Identificador do endpoint (`whe_...`).' },
    },
    'POST /v1/webhook_endpoints/{id}/enable': {
      summary: 'Reativar endpoint',
      description:
        'Reativa um endpoint desativado e **reenvia em lote** todas as entregas esgotadas. A resposta informa quantas foram reenviadas em `replayed_count`.',
      params: { id: 'Identificador do endpoint (`whe_...`).' },
      responses: {
        200: {
          id: 'Identificador do endpoint.',
          url: 'URL que recebe os eventos.',
          subscribed_types: 'Tipos de evento assinados, incluindo curingas como `message.*`.',
          api_version: 'Versão da API fixada na criação do endpoint.',
          status: 'Estado do endpoint: `enabled`, `disabled_by_user` ou `disabled_by_system`.',
          consecutive_failures: 'Falhas consecutivas de entrega. Zera a cada sucesso.',
          last_success_at: 'Último sucesso de entrega, ou `null`.',
          last_failure_at: 'Última falha de entrega, ou `null`.',
          created_at: 'Quando o endpoint foi criado.',
          replayed_count: 'Quantidade de entregas esgotadas reenviadas na reativação.',
        },
      },
    },
    'GET /v1/webhook_endpoints/{id}/deliveries': {
      summary: 'Listar entregas',
      description:
        'Lista as entregas de um endpoint, da mais recente para a mais antiga. Filtre por `state=exhausted` para ver as entregas que esgotaram as tentativas. As entregas ficam consultáveis por 30 dias.',
      params: { id: 'Identificador do endpoint (`whe_...`).' },
    },
    'POST /v1/webhook_endpoints/{id}/deliveries/{deliveryId}/replay': {
      summary: 'Reenviar uma entrega',
      description:
        'Reenvia uma entrega no estado `exhausted`. Uma entrega em outro estado retorna `409` com o código `webhook_delivery_not_replayable`.',
      params: { id: 'Identificador do endpoint (`whe_...`).' },
    },
    'POST /v1/webhook_endpoints/{id}/deliveries/replay': {
      summary: 'Reenviar todas as entregas esgotadas',
      description:
        'Reenvia, de uma vez, todas as entregas esgotadas do endpoint. Retorna a quantidade reenviada.',
      params: { id: 'Identificador do endpoint (`whe_...`).' },
    },
    'POST /v1/templates': {
      summary: 'Criar template',
      statuses: {
        404: 'O recurso não existe ou pertence a outro projeto (`channel_not_found`, `template_media_not_found`)',
        422: 'Requisição inválida (`request_invalid`, `capability_unsupported`, `template_name_invalid`, `template_variables_invalid`, `template_components_invalid`)',
      },
      description:
        'Cria um template e o envia ao WhatsApp para aprovação. A aprovação é decidida pelo provedor, no tempo dele. Acompanhe pelos eventos `template.*` ou consultando o template.\n\nSomente templates `approved` podem ser usados em `POST /v1/messages`. Veja [Templates](/concepts/templates).\n\n**Toda variável precisa de um exemplo**, que o WhatsApp lê ao analisar o template: `variable_examples` para o corpo, `components.header.example` para a variável do cabeçalho de texto e `components.buttons[].example` para cada botão de URL com variável (só o valor que entra no lugar de `{{1}}`). Nenhum destinatário recebe os exemplos, mas eles são guardados, devolvidos pela API e enviados em eventos e webhooks: **não use dado pessoal nem token real**.\n\nA Routa recusa **na hora**, com `422`, o que o WhatsApp já é conhecido por recusar. Assim o erro chega no campo certo, em vez de um template `failed` minutos depois. O campo `error.param` diz qual parte da requisição falhou.\n\n| Regra | Erro e `error.param` |\n| --- | --- |\n| O nome usa só `a-z`, `0-9` e `_`, até 512 caracteres | `template_name_invalid`, `name` |\n| O corpo tem até 1024 caracteres | `template_components_invalid`, `body_text` |\n| As variáveis são numeradas em sequência a partir de `{{1}}` | `template_variables_invalid` |\n| O corpo não começa nem termina com uma variável `{{n}}` | `template_variables_invalid` |\n| O cabeçalho de texto tem até 60 caracteres e uma variável | `template_components_invalid`, `components.header` |\n| O rodapé tem até 60 caracteres | `template_components_invalid`, `components.footer` |\n| No máximo 10 botões, 1 de telefone e 2 de URL | `template_components_invalid`, `components.buttons` |\n| Os botões de resposta rápida ficam juntos, sem outros botões no meio | `template_components_invalid`, `components.buttons` |\n| O texto do botão tem até 25 caracteres, a URL até 2000 e o telefone até 20 | `template_components_invalid`, `components.buttons` |\n| A variável `{{1}}` de uma URL fica no fim dela, e a URL não aponta para `api.whatsapp.com` | `template_components_invalid`, `components.buttons` |\n| Um template `authentication` não aceita botões próprios | `template_components_invalid`, `components.buttons` |\n| Cada variável do corpo tem um exemplo | `template_variables_invalid`, `variable_examples` ou `variable_examples.<posição>` |\n| A variável do cabeçalho e a de cada botão de URL têm um exemplo, e quem não tem variável não leva exemplo | `template_variables_invalid`, `components.header.example` ou `components.buttons.<posição>.example` |\n\nO WhatsApp decide a aprovação. Uma regra que a Routa não verifica ainda pode levar a `rejected` ou `failed`.',
      request: {
        channel: 'Canal ao qual o template pertence (`chan_...`).',
        name: 'Nome do template: só letras minúsculas, dígitos e `_` (`a-z`, `0-9`, `_`), até 512 caracteres.',
        language: 'O idioma do template, no código que o WhatsApp usa, como `pt_BR`, `en_US` ou `en`. A região é unida com sublinhado (`pt_BR`, não `pt-BR`).',
        category: 'Categoria do template: `marketing`, `utility` ou `authentication`.',
        body_text: 'Corpo do template, com placeholders posicionais `{{1}}`, `{{2}}`, …, até 1024 caracteres. Não pode começar nem terminar com uma variável.',
        variable_examples: 'Um exemplo para cada variável de `body_text`, o primeiro para `{{1}}`: vale a ordem dos números, não a ordem no texto. **Obrigatório quando o corpo tem variável**, com exatamente um item por variável, nenhum vazio ou só com espaços. Não use dado pessoal nem token real.',
        components: 'Componentes opcionais: cabeçalho de texto ou de mídia, rodapé e até 10 botões. Omita o campo para um template só de texto.',
        'components.header': 'Cabeçalho de texto (até 60 caracteres e uma variável) ou de mídia (um `media_id` de `POST /v1/templates/media`).',
        'components.header.[text].kind': 'Use `text` para um cabeçalho de texto.',
        'components.header.[text].text': 'Texto do cabeçalho, com até 60 caracteres e no máximo uma variável `{{1}}`.',
        'components.header.[text].example': 'Exemplo do `{{1}}` do cabeçalho. **Obrigatório quando o texto tem a variável**. Recusado quando não tem, e quando vazio ou só com espaços.',
        'components.header.[media].kind': 'Use `media` para um cabeçalho de mídia.',
        'components.header.[media].media_id': 'Id (`tmedia_...`) do arquivo enviado antes por `POST /v1/templates/media`.',
        'components.header.[media].example': 'Recusado aqui: um cabeçalho de mídia não tem variável (`422 template_variables_invalid`).',
        'components.footer': 'Rodapé em texto, com até 60 caracteres.',
        'components.footer.text': 'Texto do rodapé, com até 60 caracteres.',
        'components.buttons': 'Até 10 botões: no máximo 1 `phone_number` e 2 `url`. Os `quick_reply` ficam juntos, antes ou depois dos outros. O texto de cada botão tem até 25 caracteres. A URL de um botão `url` tem até 2000 caracteres e pode ter uma variável `{{1}}`, que só pode ficar no fim da URL.',
        'components.buttons.[].[quick_reply].kind': 'Use `quick_reply` para um botão de resposta rápida.',
        'components.buttons.[].[quick_reply].text': 'Texto do botão, com até 25 caracteres.',
        'components.buttons.[].[quick_reply].example': 'Recusado aqui: este botão não tem variável (`422 template_variables_invalid`).',
        'components.buttons.[].[phone_number].kind': 'Use `phone_number` para um botão que disca um número.',
        'components.buttons.[].[phone_number].text': 'Texto do botão, com até 25 caracteres.',
        'components.buttons.[].[phone_number].phone_number': 'O número que o botão disca, com até 20 caracteres.',
        'components.buttons.[].[phone_number].example': 'Recusado aqui: este botão não tem variável (`422 template_variables_invalid`).',
        'components.buttons.[].[url].kind': 'Use `url` para um botão que abre um endereço.',
        'components.buttons.[].[url].text': 'Texto do botão, com até 25 caracteres.',
        'components.buttons.[].[url].url':'URL de destino. Pode ter uma única variável `{{1}}`, no fim.',
        'components.buttons.[].[url].example': 'Exemplo do que entra no lugar de `{{1}}`: **só esse valor**, não a URL inteira. **Obrigatório quando a URL tem a variável**. Recusado quando não tem, e quando vazio ou só com espaços.',
      },
    },
    'GET /v1/templates': {
      summary: 'Listar templates',
      description:
        'Lista os templates do projeto com paginação por cursor. Filtre por canal com `channel`. A listagem inclui os templates importados do WhatsApp (`origin: provider`), inclusive os somente leitura (`read_only: true`), que não podem ser usados para enviar. Editar e excluir um template é feito no painel.',
    },
    'GET /v1/templates/{id}': {
      summary: 'Consultar template',
      description:
        'Retorna um template com o `status` de aprovação atual. Se ele foi rejeitado, `rejection_reason` indica o motivo. Se a Routa não conseguiu submetê-lo (`status: failed`), `failure_code` indica o motivo e `failure_detail` traz a frase do provedor, quando ele a deu. Pela API, é preciso criar o template de novo. No painel, um template `failed` ou `rejected` pode ser editado e reenviado.\n\nQuando uma exclusão feita no painel está em andamento, `deletion_requested` é `true` e o template não pode ser usado para enviar.',
      params: { id: 'Identificador do template (`tmpl_...`).' },
    },
    'POST /v1/templates/media': {
      summary: 'Enviar mídia de cabeçalho',
      description:
        'Envia uma imagem, um vídeo ou um documento para usar como cabeçalho de um template. Envie os bytes do arquivo **diretamente no corpo**, com o `Content-Type` do arquivo. O formato é deduzido do tipo.\n\n| Formato | Tipos aceitos | Tamanho máximo |\n| --- | --- | --- |\n| `image` | `image/jpeg`, `image/png` | 5 MB |\n| `video` | `video/mp4` | 16 MB |\n| `document` | `application/pdf` | 100 MB |\n\nUse o `id` retornado em `components.header.media_id` ao criar o template.\n\nEste arquivo é a amostra que o WhatsApp analisa. Ele não é reaproveitado no envio: cada mensagem leva o próprio arquivo, enviado por [`POST /v1/media`](/api-reference/endpoint/media/upload).',
      body: 'Os bytes do arquivo, com o `Content-Type` do arquivo (por exemplo `image/png`).',
    },
    'POST /v1/media': {
      summary: 'Enviar ou hospedar mídia',
      description:
        'Armazena um arquivo de mídia sob custódia da Routa. Há duas formas, escolhidas pelo `Content-Type`:\n\n- **Bytes:** envie o arquivo no corpo, com o `Content-Type` do arquivo.\n- **URL:** envie `application/json` com `{ "source_url": "https://..." }` e a Routa baixa o arquivo. A URL precisa ser pública.\n\nOs tipos e os tamanhos aceitos seguem os limites do WhatsApp. Veja [Mídia](/concepts/media).\n\nO `id` devolvido é o que você passa em `template.header_parameter.media_id` para enviar um template com cabeçalho de mídia.',
      request: {
        source_url: 'URL pública do arquivo que a Routa deve baixar.',
      },
      binary: 'Os bytes do arquivo. Use o `Content-Type` real do arquivo, por exemplo `image/jpeg`.',
    },
    'GET /v1/media/{id}': {
      summary: 'Consultar mídia',
      description:
        'Retorna o objeto de mídia com uma **URL assinada nova**, válida por 15 minutos, quando `status` é `ready`. Se estiver `pending`, repita a consulta em instantes.',
      params: { id: 'Identificador da mídia (`med_...`).' },
    },
    'GET /v1/usage': {
      summary: 'Consultar uso',
      description:
        'Retorna o uso medido do projeto no período, com uma linha por combinação de métrica, tipo de canal e provedor. O dia corrente ainda aberto é lido ao vivo. O intervalo tem no máximo 92 dias.',
    },
    'GET /v1/whoami': {
      summary: 'Identificar a chave de API',
      description:
        'Resolve a chave de API em uso para a organização, o projeto e os escopos que ela possui. Não tem efeitos colaterais e aceita qualquer chave válida, o que o torna ideal para verificar uma chave.',
    },

    'POST /v1/partner/projects': {
      statuses: {
        200: 'Já existia um projeto com este `external_ref`. Ele é devolvido sem alteração',
        201: 'Projeto criado',
        402: 'O limite de projetos do plano foi atingido (`project_limit_exceeded`, com `error.details.limit`)',
        ...PARTNER_STATUSES,
        422: 'Requisição inválida (`request_invalid`, `invalid_project_name`, `invalid_external_ref`)',
      },
      summary: 'Criar projeto de um cliente',
      description:
        'Cria o projeto de um cliente seu. Use **um projeto por cliente**.\n\nO `external_ref` é o **seu** identificador do cliente. Ele é único na organização e não muda depois. Repetir a chamada com o mesmo `external_ref` não cria um segundo projeto: a API devolve o existente com `200`, e o `name` enviado é ignorado. A primeira chamada retorna `201`.\n\nCriar o projeto é opcional: o primeiro [link assinado](/partners/signed-link) de um cliente também o cria. O projeto sempre nasce em produção (`environment: live`).\n\nO plano limita o número de projetos. Ao atingir o limite, a API retorna `402 project_limit_exceeded`. Apagar um projeto de um cliente que saiu devolve a vaga.',
      request: {
        name: 'Nome do projeto, de 1 a 200 caracteres. Aparece para o cliente na página de conexão. É um nome de exibição, não uma identidade.',
        external_ref: 'Seu identificador do cliente: de 1 a 128 caracteres entre `A-Z`, `a-z`, `0-9`, `.`, `_`, `:` e `-`. Nunca use e-mail, telefone ou nome. É único na organização e definido uma vez.',
      },
    },
    'GET /v1/partner/projects': {
      statuses: { ...PARTNER_STATUSES, 422: 'Requisição inválida (`request_invalid`, `invalid_cursor`, `invalid_external_ref`)' },
      summary: 'Listar projetos',
      description:
        'Lista os projetos criados pela API de parceiro, com paginação por cursor. Os projetos que a sua equipe criou no painel não aparecem.\n\nFiltre por `external_ref` para achar o projeto de um cliente, ou por `has_channel` para separar quem já conectou um número de quem ainda não conectou.',
      params: {
        external_ref: 'Devolve só o projeto que tem este `external_ref`. Uma página vazia quando nenhum projeto o tem.',
        has_channel: 'Use `false` para os projetos sem nenhum canal e `true` para os que têm algum, em qualquer estado. Um projeto que só tem canais desativados **não** é um projeto sem canal. Qualquer outro valor retorna `422`.',
        ...PARTNER_PAGE_PARAMS,
      },
    },
    'GET /v1/partner/projects/{projectId}': {
      statuses: { ...PARTNER_STATUSES },
      summary: 'Consultar projeto',
      description:
        'Retorna o projeto com o seu `external_ref` e os canais dele (`id` e `status`).\n\nÉ **esta** consulta, e não o redirecionamento do link assinado, que confirma uma conexão. O redirecionamento é apenas uma dica: qualquer pessoa pode forjar uma requisição para o seu `redirect_url`. Veja o [guia de onboarding](/partners/onboarding).',
      params: { projectId: PARTNER_PROJECT_ID },
    },
    'PATCH /v1/partner/projects/{projectId}': {
      statuses: { ...PARTNER_STATUSES, 422: 'Requisição inválida (`request_invalid`, `invalid_project_name`, `external_ref_immutable`)' },
      summary: 'Renomear projeto',
      description:
        'Renomeia o projeto. O `external_ref` **não pode mudar**: enviar o valor atual é aceito, e qualquer outro valor retorna `422 external_ref_immutable`.',
      request: {
        name: 'Novo nome de exibição, de 1 a 200 caracteres.',
        external_ref: 'Aceito só para ser recusado. Envie o valor atual ou omita o campo.',
      },
      params: { projectId: PARTNER_PROJECT_ID },
    },
    'DELETE /v1/partner/projects/{projectId}': {
      statuses: {
        202: 'A exclusão ainda não terminou. Repita a chamada até receber `204`',
        204: 'O projeto foi apagado',
        ...PARTNER_STATUSES,
        409: 'O projeto não pode ser apagado (`project_not_deletable`). `error.details.reason` é `has_enabled_channel` ou `last_project`',
      },
      summary: 'Apagar projeto',
      description:
        'Apaga o projeto de um cliente e tudo o que ele contém, para devolver a vaga ao limite de projetos do plano. Um link abandonado ou um cliente que saiu continuam contando até você apagar o projeto.\n\nExige o escopo `projects:delete`, que **não** vem em uma chave nova. Vale só para um projeto criado pela API de parceiro.\n\nA API apaga mensagens, templates, eventos, contatos, chaves, endpoints de webhook, arquivos de mídia e os canais **desativados** do projeto. Os números desses canais ficam livres. O plano, a franquia, o registro de auditoria e as chaves de parceiro da organização não mudam. Nada muda no WhatsApp.\n\nO projeto não pode ser apagado quando ainda tem um canal que não está desativado (`has_enabled_channel`) nem quando é o último projeto da organização (`last_project`). Nos dois casos a resposta é `409 project_not_deletable`.\n\nA resposta é `204` quando o projeto sumiu. Em um projeto grande, a chamada pode apagar só uma parte e retornar `202` com `status: deleting`. O projeto continua lá, parcialmente apagado. **Repita a mesma chamada até receber `204`.**',
      params: { projectId: PARTNER_PROJECT_ID },
    },
    'POST /v1/partner/projects/{projectId}/api_keys': {
      statuses: {
        201: 'Chave criada. O `secret` aparece uma única vez',
        ...PARTNER_STATUSES,
        422: 'Requisição inválida (`request_invalid`, `invalid_api_key_name`)',
      },
      summary: 'Emitir chave de API do projeto',
      description:
        'Emite a chave de API de um projeto. É **esta** chave, e não a chave de parceiro, que o tráfego do cliente usa em `/v1/messages`, `/v1/templates` e nas demais rotas. A chave de parceiro nunca envia mensagens.\n\nO `secret` é exibido **uma única vez**, na resposta. Guarde-o com segurança.\n\nExige o escopo `api_keys:write`, que **não** vem em uma chave de parceiro nova. Uma chave de parceiro vazada com esse escopo pode emitir chaves que enviam mensagens para qualquer cliente seu. Restrinja-a aos endereços dos seus servidores e defina uma expiração.\n\nPeça o menor conjunto de escopos que funciona. Os escopos de uma chave de projeto estão em [Autenticação](/authentication). Valores desconhecidos são ignorados, e `scopes: []` gera uma chave que não pode fazer nada.',
      request: {
        name: 'Como você chama esta chave, por exemplo `Backend do cliente 123`. No máximo 80 caracteres, depois de remover os espaços das pontas.',
        scopes: 'Escopos da chave do projeto. Peça apenas os necessários.',
        expires_at: 'Quando a chave expira, em ISO 8601. Sem este campo, a chave não expira.',
        ip_allowlist: 'Endereços IPv4 ou blocos CIDR IPv4 que podem usar a chave. Endereços IPv6 são comparados como texto exato. Uma lista vazia não restringe.',
      },
      params: { projectId: PARTNER_PROJECT_ID },
    },
    'POST /v1/partner/projects/{projectId}/api_keys/{id}/rotate': {
      statuses: { 201: 'Chave nova criada. O `secret` aparece uma única vez', ...PARTNER_STATUSES },
      summary: 'Rotacionar chave de API do projeto',
      description:
        'Cria uma chave de substituição para a chave informada. A chave original **continua ativa** até você revogá-la, então dá para trocar a chave no seu sistema sem interromper o envio. A resposta traz o `secret` da chave nova, exibido uma única vez.',
      params: {
        projectId: PARTNER_PROJECT_ID,
        id: 'Identificador da chave de API do projeto (`key_...`).',
      },
    },
    'POST /v1/partner/projects/{projectId}/api_keys/{id}/revoke': {
      statuses: { 200: 'Chave revogada. O `revoked_at` indica quando', ...PARTNER_STATUSES },
      summary: 'Revogar chave de API do projeto',
      description:
        'Revoga a chave. Ela deixa de funcionar na hora. Use depois de [rotacionar](/api-reference/endpoint/partner/rotate-project-api-key) uma chave, ou quando um cliente sair.',
      params: {
        projectId: PARTNER_PROJECT_ID,
        id: 'Identificador da chave de API do projeto (`key_...`).',
      },
    },
    'GET /v1/partner/channels': {
      statuses: { ...PARTNER_STATUSES, 422: 'Requisição inválida (`request_invalid` para um `status` desconhecido, `invalid_cursor`, `invalid_external_ref`)' },
      summary: 'Listar canais dos clientes',
      description:
        'Lista, em uma chamada, os canais de todos os seus clientes, em qualquer estado (`pending`, `active`, `degraded` e `disabled`). Cada canal traz o `external_ref` do projeto dele.\n\nUm canal `disabled` impede que o projeto seja apagado e continua ocupando o número. Para liberar o número, [apague o canal](/api-reference/endpoint/partner/delete-channel).\n\nO item não traz credenciais nem dados do provedor.',
      params: {
        status: 'Devolve só os canais neste estado: `pending`, `active`, `degraded` ou `disabled`. Qualquer outro valor retorna `422`.',
        project_id: 'Devolve só os canais deste projeto (`proj_...`). Uma página vazia quando a organização não tem o projeto.',
        external_ref: 'Devolve só os canais do projeto que tem este `external_ref`. Uma página vazia quando nenhum projeto o tem.',
        ...PARTNER_PAGE_PARAMS,
      },
    },
    'DELETE /v1/partner/projects/{projectId}/channels/{channelId}': {
      statuses: {
        204: 'O canal foi apagado',
        ...PARTNER_STATUSES,
        409: 'O canal não está desativado (`channel_not_disabled`)',
      },
      summary: 'Apagar canal desativado',
      description:
        'Apaga um canal **desativado** de um projeto seu, para liberar o número e o cliente poder conectá-lo de novo.\n\nExige o escopo `channels:write`, que **não** vem em uma chave de parceiro nova. Um canal em qualquer outro estado retorna `409 channel_not_disabled`.\n\nA API apaga o canal, a credencial e os templates dele. As mensagens, o uso e os eventos continuam citando o canal. Nada muda no WhatsApp.',
      params: {
        projectId: PARTNER_PROJECT_ID,
        channelId: 'Identificador do canal (`chan_...`).',
      },
    },
    'GET /v1/partner/webhook': {
      statuses: { 200: 'Sucesso', ...PARTNER_STATUSES, 404: 'A organização ainda não configurou o webhook (`webhook_endpoint_not_found`), ou o plano não inclui a API de parceiro (`partner_api_not_available`)' },
      summary: 'Consultar webhook da organização',
      description:
        'Retorna o único endpoint de webhook da organização, com `status`, `consecutive_failures` e os horários do último sucesso e da última falha. O segredo nunca é retornado.\n\nNão existe um escopo só de leitura: a rota usa `webhooks:write`.',
    },
    'PUT /v1/partner/webhook': {
      statuses: {
        200: 'Endpoint atualizado e reativado. A resposta não traz o segredo',
        201: 'Endpoint criado. O `secret` aparece uma única vez',
        ...PARTNER_STATUSES,
        422: 'Requisição inválida (`request_invalid`, `invalid_webhook_url`, `invalid_subscribed_types`)',
      },
      summary: 'Configurar webhook da organização',
      description:
        'Configura o **único** endpoint de webhook da organização, que recebe os eventos de **todos** os seus clientes. Cada evento traz o `project_id` e o `external_ref` do projeto, então você roteia pelo seu próprio identificador, sem manter uma tabela.\n\nA primeira chamada cria o endpoint e retorna `201` com o `secret` de assinatura, **exibido uma única vez**. As chamadas seguintes (`200`) substituem a URL e os tipos assinados, reativam o endpoint e não retornam o segredo.\n\nAs assinaturas e as tentativas seguem as regras dos [webhooks](/webhooks/overview) de um projeto. Você pode manter também endpoints em projetos individuais: nesse caso, recebe as duas entregas.\n\nUm endpoint que carrega muitos clientes é o gargalo de todos eles. Ele tem no máximo 32 entregas simultâneas (8 em um endpoint de projeto), então responda rápido e enfileire o trabalho do seu lado. Veja [Webhook da organização](/partners/webhook).',
      request: {
        url: 'URL HTTPS que recebe os eventos de todos os projetos da organização. O endereço precisa resolver para um host público.',
        subscribed_types: 'Tipos de evento ou curingas por recurso (`message.*`, `channel.*`, `template.*`). Pelo menos um. O curinga `*` sozinho não é aceito.',
      },
    },
    'POST /v1/partner/webhook/rotate_secret': {
      statuses: { 201: 'Segredo novo gerado. Ele aparece uma única vez', ...PARTNER_STATUSES, 404: 'A organização ainda não configurou o webhook (`webhook_endpoint_not_found`), ou o plano não inclui a API de parceiro (`partner_api_not_available`)' },
      summary: 'Rotacionar segredo do webhook',
      description:
        'Gera um novo segredo de assinatura e o retorna, **uma única vez**. O segredo anterior continua assinando as entregas por **24 horas**, então você troca o segredo no seu sistema sem perder eventos. Veja [Verificar assinaturas](/webhooks/signatures).',
    },
  },

  schemas: {
    Error: {
      error: 'Detalhes do erro.',
      'error.type': 'Categoria do erro: `invalid_request_error`, `authentication_error`, `permission_error`, `not_found_error`, `conflict_error`, `rate_limit_error`, `billing_error` ou `api_error`.',
      'error.code': 'Código estável e legível por máquina. Veja [Códigos de erro](/errors/error-codes).',
      'error.message': 'Texto para humanos, em inglês. Pode mudar, então não faça parse dele.',
      'error.param': 'O campo da requisição com problema, quando se aplica. Vem preenchido em `request_invalid` (o campo fora do schema, como `template.button_parameters.0.index`) e em erros de template: `name` em `template_name_invalid`; `body_text`, `components.header`, `components.footer` ou `components.buttons` em `template_components_invalid`; e `variable_examples`, `variable_examples.<posição>`, `components.header.example` ou `components.buttons.<posição>.example` quando `template_variables_invalid` recusa um exemplo.',
      'error.doc_url': 'Link para a documentação do código, quando disponível.',
      'error.details': 'Valores acionáveis, como `limit`, `used` e `resets_at` em `message_quota_exceeded`, ou `reason`, que distingue as causas de um mesmo código, em erros como `invalid_recipient` e `template_variables_invalid`. Veja [Detalhes acionáveis](/errors/overview#detalhes-acionáveis).',
      'error.request_id': 'Identificador da requisição. Informe-o ao falar com o suporte.',
    },
    Message: {
      id: 'Identificador da mensagem.',
      channel: 'Identificador do canal usado.',
      direction: 'Direção da mensagem: `outbound` (saiu do número do canal, pela API ou pelo app do WhatsApp Business) ou `inbound` (recebida).',
      origin: 'De onde veio uma mensagem `outbound`: `api` (enviada pela Routa) ou `business_app` (a empresa enviou pelo app do WhatsApp Business, em um número conectado em modo de coexistência). Uma mensagem `business_app` não é cobrada nem entra no uso. É `null` em uma mensagem `inbound`.',
      from: 'Endereço de origem, em E.164.',
      to: 'Endereço de destino, em E.164. Em uma mensagem `business_app`, pode ser um identificador do provedor quando o número do destinatário não é conhecido.',
      content: 'Conteúdo da mensagem. O campo `type` indica o formato. É `null` depois que a retenção remove o conteúdo; nesse caso `content_redacted_at` traz o momento da remoção.',
      'content.[text].type': 'Sempre `text` em uma mensagem de texto.',
      'content.[text].body': 'Corpo do texto.',
      'content.[image].type': 'Sempre `image` em uma imagem.',
      'content.[image].media_id': 'Id (`med_...`) do arquivo guardado pela Routa. Consulte `GET /v1/media/{id}` para obter uma URL assinada.',
      'content.[image].caption': 'Legenda. Ausente quando não há.',
      'content.[document].type': 'Sempre `document` em um documento.',
      'content.[document].media_id': 'Id (`med_...`) do arquivo guardado pela Routa. Consulte `GET /v1/media/{id}` para obter uma URL assinada.',
      'content.[document].filename': 'Nome do arquivo. Ausente quando não há.',
      'content.[document].caption': 'Legenda. Ausente quando não há.',
      'content.[audio].type': 'Sempre `audio` em um áudio.',
      'content.[audio].media_id': 'Id (`med_...`) do arquivo guardado pela Routa. Consulte `GET /v1/media/{id}` para obter uma URL assinada.',
      'content.[video].type': 'Sempre `video` em um vídeo.',
      'content.[video].media_id': 'Id (`med_...`) do arquivo guardado pela Routa. Consulte `GET /v1/media/{id}` para obter uma URL assinada.',
      'content.[video].caption': 'Legenda. Ausente quando não há.',
      'content.[sticker].type': 'Sempre `sticker` em uma figurinha.',
      'content.[sticker].media_id': 'Id (`med_...`) do arquivo guardado pela Routa. Consulte `GET /v1/media/{id}` para obter uma URL assinada.',
      'content.[location].type': 'Sempre `location` em uma localização.',
      'content.[location].latitude': 'Latitude do local.',
      'content.[location].longitude': 'Longitude do local.',
      'content.[location].name': 'Nome do local. Ausente quando não há.',
      'content.[location].address': 'Endereço do local. Ausente quando não há.',
      'content.[reaction].type': 'Sempre `reaction` em uma reação.',
      'content.[reaction].target_message_id': 'Id (`msg_...`) da mensagem que recebeu a reação.',
      'content.[reaction].emoji': 'O emoji da reação. Uma string vazia indica que uma reação anterior foi removida.',
      'content.[template].type': 'Sempre `template` em um envio de template.',
      'content.[template].template_id': 'Id (`tmpl_...`) do template enviado.',
      'content.[template].body_parameters': 'Os valores das variáveis `{{n}}` do corpo, na ordem.',
      'content.[template].header_parameter': 'O que foi enviado ao cabeçalho do template: `text`, o valor da variável, ou `media_id` (com `filename`, em um documento). Ausente quando o cabeçalho não pede nada.',
      'content.[template].header_parameter.0.text': 'O valor da variável do cabeçalho de texto.',
      'content.[template].header_parameter.1.media_id': 'Id (`med_...`) do arquivo enviado no cabeçalho de mídia.',
      'content.[template].header_parameter.1.filename': 'Nome do arquivo de um cabeçalho de documento. Ausente quando não foi informado.',
      'content.[template].button_parameters': 'Os valores enviados aos botões de URL com variável, como vieram. `index` é a posição do botão em `components.buttons`, a partir de 0. Ausente quando o template não pede nenhum.',
      'content.[template].button_parameters.[].index': 'A posição do botão em `components.buttons`, a partir de 0.',
      'content.[template].button_parameters.[].text': 'O valor que substituiu `{{1}}` na URL do botão.',
      'content.[unsupported].type': 'Sempre `unsupported`: um conteúdo recebido que a Routa ainda não representa.',
      content_redacted_at: 'Quando a retenção removeu o conteúdo da mensagem. `null` enquanto a mensagem ainda tem o conteúdo.',
      status: 'Estado atual no ciclo de vida. O status nunca retrocede.',
      failure_code: 'Motivo da falha, de um conjunto fechado de códigos da Routa, nunca um código do provedor. `null` até a mensagem falhar.',
      metadata: 'Até 20 pares chave-valor de texto, de propriedade do cliente.',
      accepted_at: 'Quando a Routa aceitou a mensagem.',
      sent_at: 'Quando o provedor aceitou a mensagem. `null` se ainda não ocorreu.',
      delivered_at: 'Quando a entrega foi confirmada. `null` se ainda não ocorreu.',
      read_at: 'Quando o destinatário leu. `null` se ainda não ocorreu.',
      failed_at: 'Quando a mensagem falhou. `null` se não falhou.',
    },
    MessageList: {
      data: 'Mensagens da página.',
      has_more: 'Indica se existem mais páginas.',
      next_cursor: 'Cursor da próxima página, ou `null` na última.',
    },
    Event: {
      id: 'Identificador do evento. É a chave de deduplicação.',
      type: 'Tipo do evento, no formato `recurso.ação_no_passado`.',
      api_version: 'Versão do formato público do recurso em `data`.',
      schema_version: 'Versão do envelope do evento.',
      project_id: 'Projeto dono do evento.',
      external_ref: 'O `external_ref` do projeto (o identificador do cliente na plataforma parceira), ou `null` em um projeto que não tem um. Definido uma vez e nunca muda.',
      sequence: 'Número monotônico, útil para detectar lacunas. Não é uma promessa de ordem de entrega.',
      occurred_at: 'Quando o fato ocorreu.',
      recorded_at: 'Quando a Routa registrou o evento.',
      data: 'O recurso completo no estado atual, não um diff. Para eventos de mensagem é a mensagem, para eventos de template é o template.',
    },
    EventList: {
      data: 'Eventos da página.',
      has_more: 'Indica se existem mais eventos.',
      next_cursor: 'Id do último evento da página, ou `null` na última. Use-o em `after`.',
    },
    Template: {
      id: 'Identificador do template.',
      channel: 'Canal ao qual o template pertence.',
      name: 'Nome do template.',
      language: 'O código de idioma do WhatsApp, como `pt_BR` ou `en_US`.',
      category: 'Categoria: `marketing`, `utility` ou `authentication`.',
      body_text: 'O corpo do template, com os placeholders `{{1}}`, `{{2}}`, … É `null` só em um template importado e somente leitura (`read_only`), que a Routa não consegue reproduzir.',
      variables: 'Placeholders posicionais do corpo (`{{1}}`, `{{2}}`, …).',
      'variables.[].index': 'O número da variável, a partir de 1.',
      'variables.[].example': 'O exemplo escrito para a variável. Ausente quando o template não tem um para ela, como um importado ou um criado antes de os exemplos serem obrigatórios.',
      components: 'Cabeçalho, rodapé e botões do template. O campo é omitido, não vazio, em um template só com corpo.',
      'components.header': 'Cabeçalho do template: texto (`kind: text`) ou mídia (`kind: media`). Ausente quando o template não tem cabeçalho.',
      'components.header.[text].kind': 'Sempre `text` em um cabeçalho de texto.',
      'components.header.[text].text': 'Texto do cabeçalho.',
      'components.header.[text].example': 'O exemplo da variável do cabeçalho. Ausente quando não há variável ou exemplo.',
      'components.header.[media].kind': 'Sempre `media` em um cabeçalho de mídia.',
      'components.header.[media].format': 'Formato da mídia: `image`, `video` ou `document`.',
      'components.header.[media].media_id': 'Id (`tmedia_...`) do arquivo de amostra do cabeçalho.',
      'components.footer': 'Rodapé do template. Ausente quando o template não tem um.',
      'components.footer.text': 'Texto do rodapé.',
      'components.buttons': 'Botões do template, na ordem. Ausente quando o template não tem botões.',
      'components.buttons.[].[quick_reply].kind': 'Sempre `quick_reply`: um botão de resposta rápida.',
      'components.buttons.[].[quick_reply].text': 'Texto do botão.',
      'components.buttons.[].[phone_number].kind': 'Sempre `phone_number`: um botão que disca um número.',
      'components.buttons.[].[phone_number].text': 'Texto do botão.',
      'components.buttons.[].[phone_number].phone_number': 'O número que o botão disca.',
      'components.buttons.[].[url].kind': 'Sempre `url`: um botão que abre um endereço.',
      'components.buttons.[].[url].text': 'Texto do botão.',
      'components.buttons.[].[url].url': 'Endereço que o botão abre. Pode ter a variável `{{1}}`, no fim.',
      'components.buttons.[].[url].example': 'O exemplo do `{{1}}` da URL. Ausente quando não há variável ou exemplo.',
      status: 'Estado de aprovação. Somente `approved` permite enviar. `rejected` indica que o provedor analisou e recusou o template. `failed` indica que a Routa não conseguiu submetê-lo. Um template `failed` ou `rejected` pode ser editado e reenviado no painel, e então volta a `submitted`.',
      rejection_reason: 'Motivo da rejeição, quando `status` é `rejected`.',
      failure_code: 'Motivo da falha de submissão, quando `status` é `failed`. `null` nos demais status.',
      failure_detail: 'Só quando `status` é `failed` e o provedor explicou o motivo: a frase dele, escrita para uma pessoa e muitas vezes no idioma da conta. É texto informativo. Nunca compare com ele, use `failure_code`. `null` nos demais casos.',
      deletion_requested: '`true` desde que uma exclusão foi aceita (feita no painel) até a Routa terminar de apagar o template no WhatsApp. Nesse intervalo o template não pode ser usado para enviar e uma mensagem que o cita retorna `422 template_not_sendable`. `false` nos demais casos.',
      deletion_failure_detail: 'Por que a última exclusão terminou sem apagar o template, na frase do provedor quando ele a deu. É texto informativo. `null` quando nenhuma exclusão falhou.',
      origin: 'Quem criou o template: `routa` para um template criado pela Routa, `provider` para um que já existia no WhatsApp e foi importado.',
      read_only: '`true` para um template importado que a Routa não consegue reproduzir. Enviar uma mensagem com ele retorna `422 template_not_sendable`. Sempre `false` quando `origin` é `routa`.',
      unsupported_components: 'Componentes de um template importado que a Routa não consegue reproduzir. Vazia quando `read_only` é `false`.',
      created_at: 'Quando o template foi criado.',
      updated_at: 'Quando o template foi atualizado pela última vez.',
    },
    TemplateList: {
      data: 'Templates da página.',
      has_more: 'Indica se existem mais páginas.',
      next_cursor: 'Cursor da próxima página, ou `null` na última.',
    },
    WebhookEndpoint: {
      id: 'Identificador do endpoint.',
      url: 'URL que recebe os eventos.',
      subscribed_types: 'Tipos de evento assinados, incluindo curingas como `message.*`.',
      api_version: 'Versão da API fixada na criação do endpoint.',
      status: 'Estado do endpoint: `enabled`, `disabled_by_user` ou `disabled_by_system`.',
      consecutive_failures: 'Falhas consecutivas de entrega. Zera a cada sucesso.',
      last_success_at: 'Último sucesso de entrega, ou `null`.',
      last_failure_at: 'Última falha de entrega, ou `null`.',
      created_at: 'Quando o endpoint foi criado.',
    },
    WebhookEndpointWithSecret: {
      id: 'Identificador do endpoint.',
      url: 'URL que recebe os eventos.',
      subscribed_types: 'Tipos de evento assinados, incluindo curingas como `message.*`.',
      api_version: 'Versão da API fixada na criação do endpoint.',
      status: 'Estado do endpoint: `enabled`, `disabled_by_user` ou `disabled_by_system`.',
      consecutive_failures: 'Falhas consecutivas de entrega. Zera a cada sucesso.',
      last_success_at: 'Último sucesso de entrega, ou `null`.',
      last_failure_at: 'Última falha de entrega, ou `null`.',
      created_at: 'Quando o endpoint foi criado.',
      secret: 'Segredo de assinatura. Exibido apenas na criação e na rotação. Guarde-o com segurança.',
    },
    WebhookEndpointList: {
      data: 'Endpoints do projeto.',
      has_more: 'Indica se existem mais páginas. Hoje é sempre `false`.',
      next_cursor: 'Sempre `null`. A listagem retorna todos os endpoints de uma vez.',
    },
    WebhookDelivery: {
      id: 'Identificador da entrega.',
      event_id: 'Evento entregue.',
      event_type: 'Tipo do evento entregue.',
      state: 'Estado da entrega: `pending`, `in_flight`, `retrying`, `succeeded` ou `exhausted`.',
      attempt_count: 'Tentativas realizadas.',
      next_attempt_at: 'Quando ocorre a próxima tentativa.',
      last_response_status: 'Status HTTP da última resposta do seu servidor, ou `null`.',
      last_error_code: 'Código do último erro, como timeout ou falha de conexão, ou `null`.',
      succeeded_at: 'Quando a entrega teve sucesso, ou `null`.',
      exhausted_at: 'Quando esgotou as tentativas, ou `null`.',
      created_at: 'Quando a entrega foi criada.',
    },
    WebhookDeliveryList: {
      data: 'Entregas da página.',
      has_more: 'Indica se existem mais páginas.',
      next_cursor: 'Cursor da próxima página, ou `null` na última.',
    },
    ReplayResult: {
      replayed_count: 'Quantidade de entregas reenviadas.',
    },
    Media: {
      id: 'Identificador da mídia.',
      content_type: 'Tipo MIME do arquivo.',
      status: 'Estado: `pending`, `ready` ou `unavailable`.',
      url: 'URL assinada com validade de 15 minutos. Presente apenas quando `status` é `ready`.',
    },
    TemplateMedia: {
      id: 'Identificador da mídia de cabeçalho. Use-o em `components.header.media_id`.',
      format: 'Formato: `image`, `video` ou `document`.',
      size_bytes: 'Tamanho do arquivo, em bytes.',
      content_type: 'Tipo MIME do arquivo.',
      created_at: 'Quando o arquivo foi enviado.',
    },
    Usage: {
      from_date: 'Início do período (inclusivo).',
      to_date: 'Fim do período (exclusivo).',
      data: 'Uma linha por combinação de métrica, tipo de canal e provedor.',
      'data.[].metric': 'Métrica medida.',
      'data.[].channel_type': 'Tipo do canal, ou `null`.',
      'data.[].provider': 'Provedor, ou `null`.',
      'data.[].quantity': 'Quantidade no período.',
      'data.[].unit': 'Unidade da métrica.',
    },
    Whoami: {
      organization_id: 'Organização dona da chave.',
      project_id: 'Projeto ao qual a chave pertence.',
      api_key_id: 'Identificador da chave.',
      scopes: 'Escopos concedidos à chave.',
    },
    PartnerProject: {
      id: 'Identificador do projeto.',
      name: 'Nome de exibição do projeto.',
      external_ref: 'Seu identificador do cliente. Único na organização e definido uma vez.',
      environment: 'Ambiente do projeto. Os projetos da API de parceiro sempre são `live`.',
      created_at: 'Quando o projeto foi criado.',
    },
    PartnerProjectList: {
      data: 'Projetos da página.',
      has_more: 'Indica se existem mais páginas.',
      next_cursor: 'Cursor da próxima página, ou `null` na última.',
    },
    PartnerProjectDetail: {
      id: 'Identificador do projeto.',
      name: 'Nome de exibição do projeto.',
      external_ref: 'Seu identificador do cliente.',
      environment: 'Ambiente do projeto.',
      created_at: 'Quando o projeto foi criado.',
      channels: 'Canais do projeto, em qualquer estado. Um canal `active` indica que o cliente concluiu a conexão.',
      'channels.[].id': 'Identificador do canal.',
      'channels.[].status': 'Estado do canal: `pending`, `active`, `degraded` ou `disabled`.',
    },
    PartnerProjectDeleting: {
      project_id: 'Projeto que está sendo apagado.',
      status: 'Sempre `deleting`. O projeto continua lá, parcialmente apagado. Repita a chamada até receber `204`.',
    },
    PartnerChannelList: {
      data: 'Canais da página.',
      has_more: 'Indica se existem mais páginas.',
      next_cursor: 'Cursor da próxima página, ou `null` na última.',
      'data.[].id': 'Identificador do canal.',
      'data.[].project_id': 'Projeto dono do canal.',
      'data.[].external_ref': 'O `external_ref` do projeto.',
      'data.[].address': 'Endereço do canal, em E.164.',
      'data.[].status': 'Estado do canal: `pending`, `active`, `degraded` ou `disabled`.',
      'data.[].status_reason_code': 'Por que o canal está `degraded` ou `disabled`: `provider_auth_repeated_failure` (`degraded`), `disconnected_by_customer` ou `offboarded` (`disabled`). `null` nos demais casos.',
      'data.[].connection_mode': 'Como o número foi conectado: `cloud_api` ou `coexistence` (o número continua no app do WhatsApp Business).',
      'data.[].disconnection_reason': 'O motivo que o provedor deu para a desconexão: `account_disconnected`, `business_downgrade`, `change_number`, `companion_inactivity`, `primary_inactivity`, `user_re_registered` ou `unknown`. `null` quando não houve desconexão.',
      'data.[].created_at': 'Quando o canal foi criado.',
    },
    PartnerProjectApiKey: {
      id: 'Identificador da chave.',
      project_id: 'Projeto ao qual a chave pertence.',
      name: 'Nome que você deu à chave, ou `null`.',
      key_prefix: 'Primeiros caracteres da chave, seguros para exibir.',
      last_four: 'Últimos quatro caracteres da chave.',
      scopes: 'Escopos concedidos à chave do projeto.',
      expires_at: 'Quando a chave expira, ou `null` se ela não expira.',
      ip_allowlist: 'Endereços IP ou blocos CIDR permitidos. Uma lista vazia não restringe.',
      created_at: 'Quando a chave foi criada.',
      revoked_at: 'Quando a chave foi revogada, ou `null` enquanto está ativa.',
      last_used_at: 'Último uso da chave, arredondado para o minuto, ou `null`.',
    },
    PartnerProjectApiKeyWithSecret: {
      id: 'Identificador da chave.',
      project_id: 'Projeto ao qual a chave pertence.',
      name: 'Nome que você deu à chave, ou `null`.',
      key_prefix: 'Primeiros caracteres da chave, seguros para exibir.',
      last_four: 'Últimos quatro caracteres da chave.',
      scopes: 'Escopos concedidos à chave do projeto.',
      expires_at: 'Quando a chave expira, ou `null` se ela não expira.',
      ip_allowlist: 'Endereços IP ou blocos CIDR permitidos. Uma lista vazia não restringe.',
      created_at: 'Quando a chave foi criada.',
      revoked_at: 'Quando a chave foi revogada, ou `null` enquanto está ativa.',
      last_used_at: 'Último uso da chave, arredondado para o minuto, ou `null`.',
      secret: 'A chave de API completa. Exibida **apenas agora**. Guarde-a com segurança.',
    },
  },
}
