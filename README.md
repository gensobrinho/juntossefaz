# Juntossefaz

Loja virtual com checkout, pagamento por Pix ou cartão em ambiente de testes e painel administrativo. Foi desenvolvida como solução do desafio **Desenvolvedor Fullstack Pleno**.

O objetivo é demonstrar um fluxo de compra completo: escolher um produto, informar os dados, iniciar o pagamento e acompanhar o pedido até a entrega, com front-end, API e banco de dados próprios.

> **Ambiente de testes:** o gateway usado é o [staging da JuntoSeFaz](https://www.juntosefaz.com.br/gateway/docs). As cobranças são simuladas e nenhum valor é cobrado. Use apenas dados fictícios.

## Sumário

- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Instalação e execução](#instalação-e-execução)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Arquitetura](#arquitetura)
- [Fluxo de pagamento](#fluxo-de-pagamento)
- [Simulador de pagamento](#simulador-de-pagamento)
- [Documentação da API](#documentação-da-api)
- [Testes](#testes)
- [Segurança](#segurança)
- [Decisões técnicas](#decisões-técnicas)
- [Limitações conhecidas](#limitações-conhecidas)
- [Futuras funcionalidades](#futuras-funcionalidades)
- [Uso de inteligência artificial](#uso-de-inteligência-artificial)
- [Deploy](#deploy)

## Funcionalidades

### Fluxo principal

- Catálogo com busca, filtro por categoria, ordenação e paginação.
- Página do produto e carrinho.
- Checkout com validação dos dados no front-end e na API.
- Pagamento por Pix, com QR Code e código para copiar, ou por cartão de teste.
- Telas para pagamento pendente, aprovado, recusado, vencido, cancelado e estornado.
- Nova tentativa depois de uma recusa e cancelamento pelo comprador.

### Funcionalidades adicionais

- **E-mails do pedido:** o comprador recebe um e-mail quando o pagamento é aprovado e outro quando o pedido é enviado, com o link de acompanhamento. O envio usa o [Brevo](https://www.brevo.com/) e é opcional. Se ele falhar, o pedido não é afetado.
- **Página do pedido:** em `/pedido/:token`, o comprador acompanha a situação, o histórico e o código de rastreio sem criar conta.
- **Painel administrativo:** em `/admin`, com login. Veja [como acessar](#acessar-o-painel-administrativo):
  - visão geral com receita, ticket médio, produtos mais vendidos, estoque baixo e pedidos a tratar;
  - cadastro, edição e exclusão de produtos, com envio de imagens;
  - pedidos com busca, filtro, paginação, histórico e mudança de situação.
- **Controle de estoque:** os produtos são reservados na criação do pedido e devolvidos quando ele vence ou é cancelado.
- **Prazo de pagamento:** pedidos não pagos vencem em 30 minutos.
- **Estorno:** ao cancelar um pedido pago, a API pede o estorno ao gateway.
- **Idempotência:** repetir a criação de um pedido ou um aviso de pagamento não duplica nada.
- **Simulador de pagamento:** painel para testar os estados que o gateway não produz sozinho. Veja [Simulador de pagamento](#simulador-de-pagamento).
- **Swagger/OpenAPI:** documentação interativa em `/docs`.

## Tecnologias

| Parte | Tecnologias |
|---|---|
| Front-end | React 18, TypeScript, Vite, Emotion, TanStack Query, Zustand, React Router, Axios |
| API | Node.js, TypeScript, Express 5, Prisma 6, Zod 4, JWT, bcrypt |
| Banco de dados | PostgreSQL 16, com Docker Compose |
| Testes | Jest e Testing Library |
| Serviços externos | JuntoSeFaz (pagamento) e Brevo (e-mail) |
| Repositório | Monorepo com pnpm workspaces |

## Instalação e execução

### Pré-requisitos

- [Node.js](https://nodejs.org/) 24, versão usada no desenvolvimento
- [pnpm](https://pnpm.io/) 12
- [Docker](https://www.docker.com/) em execução

### 1. Instale as dependências

```bash
git clone https://github.com/gensobrinho/juntossefaz.git
cd juntossefaz
pnpm install
```

### 2. Crie os arquivos de ambiente

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

### 3. Configure o pagamento

Em `apps/api/.env`, preencha:

- `JUNTOSEFAZ_TOKEN`: token criado em [juntosefaz.com.br/gateway/conta](https://www.juntosefaz.com.br/gateway/conta).
- `JUNTOSEFAZ_WEBHOOK_SECRET`: um segredo longo e aleatório. Para gerar um:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Sem o token, o pedido é criado, mas a tela avisa que não foi possível gerar o pagamento. Sem o segredo, os avisos de pagamento são recusados e o botão "Já paguei" não funciona.

### 4. Inicie o projeto

```bash
pnpm dev:all
```

O comando inicia o PostgreSQL, aplica as migrations, cria os dados iniciais e inicia a API e o front-end.

| Endereço | Conteúdo |
|---|---|
| http://localhost:5173 | Loja |
| http://localhost:5173/admin | Painel administrativo |
| http://localhost:8000 | API |
| http://localhost:8000/docs | Swagger |

### Acessar o painel administrativo

1. Abra http://localhost:5173/admin ou use o link do administrador no rodapé da loja. Sem uma sessão ativa, a página de login é exibida.
2. Entre com o usuário `demo` e a senha `template123!`.
3. Use o menu do painel para abrir a visão geral, os produtos e os pedidos.

O usuário e a senha vêm de `ADMIN_USERNAME` e `ADMIN_PASSWORD`, em `apps/api/.env`, e são criados na primeira execução. Os valores acima são os do `.env.example` e servem só para uso local. Depois que o usuário existe, mudar a senha no `.env` não altera a senha dele.

### Outros comandos

| Comando | O que faz |
|---|---|
| `pnpm dev` | Inicia a API e o front-end, com o banco já em execução |
| `pnpm build` | Gera a versão de produção da API e do front-end |
| `pnpm db:up` | Inicia o PostgreSQL na porta 5433 |
| `pnpm db:setup` | Aplica as migrations e cria os dados iniciais |
| `pnpm db:down` | Para o banco e mantém os dados |
| `pnpm db:reset` | **Apaga todos os dados** e recria o banco |
| `pnpm --filter @juntossefaz/api dev` | Inicia só a API |
| `pnpm --filter @juntossefaz/web dev` | Inicia só o front-end |

## Variáveis de ambiente

### API (`apps/api/.env`)

| Variável | Descrição |
|---|---|
| `PORT` | Porta da API. Padrão: `8000` |
| `API_URL` | Endereço público da API. É usado nas imagens e no envio dos avisos de pagamento |
| `DATABASE_URL` | Conexão com o PostgreSQL. **Obrigatória** |
| `JWT_SECRET` | Segredo que assina a sessão do administrador. **Obrigatória** |
| `JWT_EXPIRES_IN` | Duração da sessão. Padrão: `8h` |
| `BCRYPT_SALT_ROUNDS` | Custo do hash das senhas. Padrão: `10` |
| `JUNTOSEFAZ_API_URL` | Endereço da API da JuntoSeFaz |
| `JUNTOSEFAZ_TOKEN` | Token do gateway |
| `JUNTOSEFAZ_WEBHOOK_SECRET` | Segredo que assina os avisos de pagamento |
| `WEB_URL` | Endereço da loja, usado nos links dos e-mails |
| `BREVO_API_KEY` | Chave do Brevo. Vazia, nenhum e-mail é enviado |
| `BREVO_SENDER_EMAIL` | E-mail confirmado como remetente no Brevo |
| `PAYMENT_SIMULATOR` | Com `true`, mostra o simulador e o cartão de teste. É ignorada com `NODE_ENV=production` |
| `ADMIN_USERNAME`, `ADMIN_NAME`, `ADMIN_PASSWORD` | Administrador criado por `pnpm db:setup` |

### Front-end (`apps/web/.env`)

| Variável | Descrição |
|---|---|
| `VITE_API_URL` | Endereço da API |

Variáveis `VITE_` ficam visíveis no navegador. Por isso, todas as credenciais ficam somente na API.

## Arquitetura

A arquitetura e a organização de pastas vêm do [monorepo-template](https://github.com/gensobrinho/monorepo-template), um template já existente no GitHub do autor. A loja, os pedidos, os pagamentos e o painel foram desenvolvidos sobre essa base.

```text
apps/
├── api/
│   ├── prisma/          schema, migrations e dados iniciais
│   ├── scripts/         envio manual de aviso de pagamento
│   └── src/
│       ├── adapters/    serviços externos: JuntoSeFaz, Brevo, JWT, bcrypt e Prisma
│       ├── features/    orders, payments, products, notifications, dashboard...
│       ├── i18n/        textos da API
│       └── container.ts injeção de dependências
└── web/
    └── src/
        ├── _app/        rotas e layout
        ├── features/    Products, Cart, Checkout, Payment, OrderTracking, Orders...
        └── shared/      componentes, tema, textos e cliente HTTP
```

**API:** cada feature segue o caminho `route → controller → service → repository`. As regras de negócio ficam nos services e nos arquivos `*.rules.ts`. O acesso ao banco fica nos repositories.

**Front-end:** cada feature separa telas, hooks e serviços. As telas não chamam a API diretamente: usam um hook, que chama o `Manager`, que usa o `Repository`.

**Integrações:** os services dependem das interfaces `PaymentAdapter` e `EmailAdapter`. Para trocar de gateway, cria-se outra classe que implementa `PaymentAdapter` e altera-se o `container.ts`. A assinatura e o formato do webhook pertencem ao adapter. A página do Swagger que descreve esse formato também precisa ser atualizada.

### Modelo de dados

| Tabela | Conteúdo |
|---|---|
| `Product`, `Image` | Catálogo, estoque e imagens |
| `Order`, `OrderItem` | Pedido, comprador, endereço e itens com o preço do momento da compra |
| `Payment` | Uma linha por tentativa de pagamento |
| `OrderEvent` | Histórico de situações do pedido |
| `WebhookEvent` | Avisos já processados, para evitar repetição |
| `User` | Administradores |

## Fluxo de pagamento

O gateway escolhido foi a **JuntoSeFaz**, no ambiente de staging. O front-end nunca fala com o gateway: todas as chamadas partem da API.

```mermaid
sequenceDiagram
    actor C as Comprador
    participant W as Front-end
    participant A as API
    participant G as JuntoSeFaz

    C->>W: Finaliza o checkout
    W->>A: POST /orders
    A->>A: Valida, calcula o total e reserva o estoque
    A->>G: POST /payments
    G-->>A: Cobrança pendente e código Pix
    A-->>W: Número e token do pedido
    C->>W: Clica em "Já paguei"
    W->>A: POST /orders/:token/confirm
    A->>G: POST /payments/:id/approve
    G-->>A: approved
    A->>A: Aviso assinado em POST /webhooks/payments
    A->>A: Confere assinatura e valor e marca como pago
    A-->>W: Pagamento aprovado
```

### Estados do pedido

```mermaid
stateDiagram-v2
    [*] --> awaiting_payment
    awaiting_payment --> paid: pagamento aprovado
    awaiting_payment --> cancelled: prazo vencido ou cancelamento
    paid --> preparing
    preparing --> shipped
    shipped --> completed
    paid --> cancelled: estorno
    preparing --> cancelled: estorno
```

Uma recusa não cancela o pedido. O comprador pode tentar de novo enquanto o prazo de 30 minutos não termina.

### O que é simulado

A documentação da JuntoSeFaz informa que as operações do staging são simuladas e não são gravadas. Na prática:

| Situação do gateway | Solução neste projeto |
|---|---|
| Não envia webhook automático | O `JuntoSeFazPaymentAdapter` envia o aviso assinado para a própria API, no lugar do gateway |
| Não confirma se houve um pagamento real | O botão "Já paguei" pede a aprovação ao gateway, que sempre a concede |
| Gera um código Pix que não pode ser pago | O QR Code é apenas demonstrativo |
| Não recebe dados de cartão | O formulário aceita somente cartões de teste, e os dados não saem do navegador |

As chamadas para criar, aprovar, recusar, vencer, cancelar e estornar são feitas na API real do staging. O formato e a assinatura do webhook foram definidos neste projeto, porque a documentação do gateway não os descreve.

## Simulador de pagamento

A API da JuntoSeFaz não oferece webhook automático nem um meio de validar diretamente se um pagamento foi feito. Por isso, foi criado um painel na etapa de pagamento do checkout, para validar como a loja reage a cada estado.

O painel e o formulário de cartão aparecem com `PAYMENT_SIMULATOR=true` em `apps/api/.env`. Reinicie a API depois de alterar o valor.

| Estado | Pix | Cartão |
|---|---|---|
| Aprovado | Botão "Já paguei" | Cartão `4242 4242 4242 4242` |
| Recusado | Botão "Recusar" do painel | Cartão `4000 0000 0000 0002` |
| Vencido | Botão "Vencer prazo" do painel | Botão "Vencer prazo" do painel |
| Cancelado | Botão "Cancelar compra" | Botão "Cancelar compra" |
| Estornado | Cancelar no painel administrativo um pedido pago | Cancelar no painel administrativo um pedido pago |

O painel não altera o pedido diretamente. A API pede a ação ao gateway e aplica a situação que ele devolve.

O botão "Já paguei" não depende dessa variável e continua disponível com o simulador desligado.

### Enviar um aviso pelo terminal

Também é possível enviar um aviso assinado, com a API em execução:

```bash
pnpm --filter @juntossefaz/api webhook:send 1001 approved
```

O primeiro valor é o número do pedido. O segundo é a situação: `approved`, `declined`, `expired`, `cancelled` ou `refunded`.

## Documentação da API

Com a API em execução:

- Swagger: http://localhost:8000/docs
- OpenAPI: http://localhost:8000/openapi.json

Principais rotas:

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/products` | Lista produtos, com busca, filtro, ordenação e paginação |
| `GET` | `/products/:slug` | Consulta um produto |
| `POST` | `/orders` | Cria o pedido e inicia o pagamento |
| `GET` | `/orders/:token` | Consulta o pedido e o pagamento |
| `POST` | `/orders/:token/payments` | Faz uma nova tentativa de pagamento |
| `POST` | `/orders/:token/confirm` | Pede a confirmação do pagamento |
| `POST` | `/orders/:token/cancel` | Cancela a compra |
| `POST` | `/webhooks/payments` | Recebe os avisos de pagamento |
| `POST` | `/auth/login` | Inicia a sessão do administrador |
| `GET` | `/admin/orders` | Lista pedidos (requer login) |
| `PATCH` | `/admin/orders/:id/status` | Muda a situação do pedido (requer login) |

Os valores são inteiros em centavos. A exceção é o aviso de pagamento, que usa reais, como o gateway.

### Exemplo: criar um pedido

```http
POST /orders
Content-Type: application/json
Idempotency-Key: 6f1c2b7e-3a54-4f0e-9d58-0c9f3b1e7a21

{
  "customer": {
    "name": "Ana Exemplo",
    "email": "ana@exemplo.com",
    "phone": "11900000000",
    "document": "11144477735"
  },
  "address": {
    "zipCode": "01001000",
    "street": "Rua Central",
    "number": "10",
    "complement": "",
    "district": "Centro",
    "city": "São Paulo",
    "state": "SP"
  },
  "items": [{ "productId": "prod-1", "quantity": 1 }],
  "paymentMethod": "pix"
}
```

Resposta `201`:

```json
{
  "number": 1001,
  "trackingToken": "466389a6-bc93-4150-9592-f10cc6547b8e"
}
```

### Exemplo: consultar o pedido

`GET /orders/466389a6-bc93-4150-9592-f10cc6547b8e`

Resposta `200`, resumida:

```json
{
  "number": 1001,
  "totalInCents": 20980,
  "status": "awaiting_payment",
  "payment": {
    "method": "pix",
    "status": "pending",
    "amountInCents": 20980,
    "pixCode": "SIMULATED_PIX_NOT_PAYABLE_payments_0123456789abcdef",
    "isReady": true,
    "expiresAt": "2026-12-31T22:44:49.247Z",
    "paidAt": null
  }
}
```

### Exemplo: erro de validação

Resposta `400`:

```json
{
  "code": "400",
  "message": "Dados inválidos",
  "details": {
    "paymentMethod": "Invalid option: expected one of \"pix\"|\"credit_card\""
  },
  "timestamp": "2026-12-31T22:28:39.149Z",
  "id": "validation_error"
}
```

## Testes

```bash
pnpm test    # API e front-end
pnpm lint
```

Para executar só uma parte:

```bash
pnpm --filter @juntossefaz/api test
pnpm --filter @juntossefaz/web test
```

Os testes não precisam de banco de dados nem de acesso ao gateway. Eles cobrem, entre outros pontos:

- **API:** regras de pedido e pagamento, idempotência, assinatura e repetição de avisos, falhas do gateway, e-mails, produtos, painel e documentação.
- **Front-end:** catálogo, carrinho, validação do checkout, estados do pagamento, cartão de teste, página do pedido e painel administrativo.

## Segurança

- **Credenciais:** o token do gateway, o segredo do webhook e a chave de e-mail ficam somente na API.
- **Preço:** a API calcula o total com os preços do banco e ignora qualquer valor enviado pelo navegador.
- **Webhook:** cada aviso tem assinatura HMAC-SHA256 com validade de 5 minutos. A API também confere o valor e ignora avisos repetidos.
- **Consistência:** cada mudança de situação bloqueia o pedido no banco e só ocorre se a transição for permitida. Uma aprovação que chega depois do encerramento é estornada.
- **Dados pessoais:** o link público do pedido não mostra nome, CPF, e-mail, telefone nem o endereço completo.
- **Cartão:** nenhum dado do cartão é enviado ou salvo.
- **Painel:** as rotas administrativas exigem JWT, e as senhas são guardadas com bcrypt.
- **Erros:** falhas internas devolvem uma mensagem genérica, sem detalhes técnicos.

## Decisões técnicas

| Decisão | Motivo |
|---|---|
| Monorepo com pnpm | Front-end e API evoluem juntos e iniciam com um só comando |
| PostgreSQL com Prisma | Pedido, estoque e pagamento precisam de transações e bloqueio de linhas |
| Valores em centavos | Evita erros de arredondamento |
| Interfaces para pagamento e e-mail | Isolam os serviços externos e facilitam a troca e os testes |
| Pedido alterado pelo webhook no "Já paguei" | Segue o fluxo de um gateway real, no qual a confirmação chega por aviso |
| Compra sem conta, com link por token | Simplifica o checkout e ainda permite acompanhar o pedido |
| Zod na entrada da API | Valida os dados e gera os esquemas de entrada do OpenAPI |
| Imagens no PostgreSQL | Evita outro serviço de armazenamento neste escopo |
| Textos centralizados | Evita textos e identificadores espalhados pelo código |

## Limitações conhecidas

- **Confirmação do Pix:** a JuntoSeFaz aprova qualquer cobrança do staging. Por isso, quem tem o link do pedido consegue marcá-lo como pago pelo "Já paguei". Esse adapter não deve ser usado com vendas reais.
- **Cartão com simulador desligado:** a opção continua no checkout, mas não há como concluir o pagamento pela tela.
- **Limite de requisições:** não há limite de pedidos por visitante nem de tentativas de login.
- **CORS:** a API aceita chamadas de qualquer origem.
- **Frete:** o valor é fixo, de R$ 19,90.
- **Logs:** são gravados no console, sem formato estruturado.

## Futuras funcionalidades

- **Frete calculado:** integração com uma API de frete para substituir o valor fixo por preço e prazo de acordo com o CEP.
- **Conta do comprador:** cadastro e login, com histórico de pedidos e endereços salvos.
- **Gateway com pagamento real:** novo `PaymentAdapter` com webhook enviado pelo próprio gateway e cartão tokenizado.
- **Preenchimento do endereço pelo CEP** no checkout.
- **Mais e-mails:** avisos de pedido criado, cancelado e estornado.
- **Cupons de desconto.**
- **Proteção contra abuso:** limite de requisições no login e na criação de pedidos.
- **Logs estruturados** e monitoramento de erros.

## Uso de inteligência artificial

A ferramenta utilizada foi o **Claude Code**, da Anthropic, em três papéis:

| Etapa | Como foi utilizada |
|---|---|
| Planejamento | Consultora e validadora de ideias, como a escolha do serviço de e-mail e o fluxo de confirmação do pagamento |
| Desenvolvimento | Implementação a partir de prompts que especificavam a arquitetura e a lógica das regras de negócio |
| Qualidade | Criação de testes, investigação de erros e apoio na documentação |

**Onde houve auxílio:** a IA foi a mão de obra na escrita do código do front-end e da API, dos testes e da documentação. A arquitetura, as regras de negócio e a lógica da aplicação foram definidas pelo autor, que especificou o que deveria ser feito, avaliou as sugestões e decidiu o que entraria no projeto.

**Como o código foi revisado e testado:**

- As implementações foram revisadas manualmente pelo autor.
- O desenvolvimento foi dividido em etapas, com teste local e commit feitos pelo autor.
- Testes automatizados, verificação de tipos e lint acompanharam as etapas.
- O fluxo de pagamento foi testado no navegador com o staging da JuntoSeFaz.

## Deploy

| Parte | Serviço | Endereço |
|---|---|---|
| Front-end | Vercel | https://juntossefaz.vercel.app |
| API | Render | https://juntossefaz.onrender.com |
| Swagger | Render | https://juntossefaz.onrender.com/docs |
| Banco de dados | Neon (PostgreSQL) | Sem acesso público |

A versão publicada também usa o staging da JuntoSeFaz. Nenhum valor é cobrado, e devem ser usados apenas dados fictícios.

### Primeiro acesso pode ser lento (cold start)

- **Neon:** o banco é suspenso depois de um período sem uso e volta a funcionar na primeira consulta. Essa consulta demora mais que as seguintes.
- **Render:** no plano gratuito, a API também é suspensa sem uso e pode levar cerca de um minuto para iniciar.

O front-end espera até 5 segundos por uma resposta. Se a loja mostrar um erro no primeiro acesso:

1. Abra https://juntossefaz.onrender.com/products e aguarde a lista de produtos. Isso ativa a API e o banco.
2. Volte para a loja e atualize a página.

Depois disso, a navegação segue em velocidade normal enquanto houver uso.

