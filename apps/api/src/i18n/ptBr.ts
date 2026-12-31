const PT_BR = {
  http: {
    invalidData: 'Dados inválidos',
    invalidJson: 'JSON inválido',
    payloadTooLarge: 'Os dados enviados são grandes demais. Use menos imagens.',
    internalError: 'Erro interno do servidor',
  },
  auth: {
    tokenMissing: 'Token de autenticação não informado',
    tokenInvalid: 'Token inválido ou expirado',
    unauthenticated: 'Usuário não autenticado',
    invalidCredentials: 'Credenciais inválidas',
    invalidSession: 'Sessão inválida',
  },
  users: {
    notFound: 'Usuário não encontrado',
    usernameTaken: 'Username já está em uso',
    invalidCurrentPassword: 'Senha atual inválida',
    hasDemoItems: 'Não é possível excluir usuário com itens de exemplo vinculados',
    validation: {
      username: 'Username é obrigatório',
      name: 'Nome é obrigatório',
      nameLetters: 'Nome deve conter apenas letras',
      password: 'Senha é obrigatória',
      currentPassword: 'Senha atual é obrigatória',
      newPassword: 'Nova senha é obrigatória',
    },
  },
  products: {
    notFound: 'Produto não encontrado.',
    stockChanged: (stock: number) =>
      `O estoque mudou para ${stock} enquanto você editava. Recarregue a página antes de salvar.`,
    validation: {
      name: 'Nome é obrigatório',
      category: 'Categoria é obrigatória',
      summary: 'Resumo é obrigatório',
      description: 'Descrição é obrigatória',
      price: 'Preço deve ser maior que zero',
      stock: 'Estoque não pode ser negativo',
      previousStock: 'Informe o estoque anterior para alterar o estoque',
      imageAlt: 'Descrição da imagem é obrigatória',
      imagesMin: 'Inclua ao menos uma imagem',
      imagesMax: (max: number) => `Use no máximo ${max} imagens`,
    },
  },
  images: {
    notFound: 'Imagem não encontrada.',
    invalid: 'Imagem inválida. Use JPG, PNG ou WebP.',
    tooLarge: (maxInMb: number) => `Cada imagem deve ter no máximo ${maxInMb} MB.`,
  },
  orders: {
    notFound: 'Pedido não encontrado.',
    productUnavailable: 'Um produto do carrinho não está mais à venda. Remova-o para continuar.',
    outOfStock: (name: string, stock: number) => {
      if (stock === 0) {
        return `"${name}" esgotou. Remova-o do carrinho para continuar.`;
      }
      const remaining = stock === 1 ? 'Resta 1 unidade' : `Restam ${stock} unidades`;
      return `${remaining} de "${name}". Ajuste a quantidade no carrinho.`;
    },
    idempotencyConflict: 'Esta chave de idempotência já foi usada em outro pedido.',
    invalidTransition: 'O pedido já tinha mudado de etapa. Confira a situação atual.',
    events: {
      created: 'Pedido criado.',
      paid: 'Pagamento confirmado.',
      expired: 'O prazo de pagamento terminou.',
      cancelledByCustomer: 'Compra cancelada pelo cliente.',
      cancelledByGateway: 'Pagamento cancelado pelo meio de pagamento.',
      refundedByGateway: 'Pagamento estornado pelo meio de pagamento.',
      lateRefund: 'Pagamento recebido fora do prazo e estornado.',
    },
    log: {
      expired: (count: number) => `${count} pedidos cancelados por falta de pagamento no prazo.`,
      expirationFailed: 'Falha ao cancelar pedidos vencidos:',
    },
    validation: {
      idempotencyKey: 'Informe o cabeçalho Idempotency-Key com 16 a 100 letras, números ou hifens',
      name: 'Informe nome e sobrenome',
      email: 'Informe um e-mail válido',
      phone: 'Informe o telefone com DDD, só números',
      document: 'CPF inválido',
      zipCode: 'Informe os 8 números do CEP',
      state: 'Estado inválido',
      required: 'Campo obrigatório',
      quantity: 'Quantidade deve ser ao menos 1',
      itemsMin: 'Inclua ao menos um produto',
      itemsRepeated: 'Cada produto deve aparecer uma só vez',
      message: 'Mensagem é obrigatória',
    },
  },
  payments: {
    closed: 'Este pagamento já foi encerrado.',
    notFound: 'Pagamento não encontrado.',
    gatewayUnavailable: 'O meio de pagamento não respondeu. Tente de novo em instantes.',
    invalidSignature: 'Assinatura do aviso inválida ou vencida.',
    amountMismatch: 'O valor do aviso é diferente do valor cobrado.',
    log: {
      gatewayFailed: 'Falha no gateway de pagamento:',
      tokenMissing: 'JUNTOSEFAZ_TOKEN não definido',
      httpStatus: (status: number) => `resposta HTTP ${status}`,
      webhookRefused: (status: number) => `o webhook respondeu HTTP ${status}`,
      unexpectedPayment: 'a resposta é de outro pagamento',
      unexpectedStatus: (status: string) => `situação inesperada: ${status}`,
    },
    webhookScript: {
      paymentNotFound: 'Informe o número de um pedido com cobrança. Exemplo: webhook:send 1001 approved',
      result: (status: number) => `Resposta HTTP ${status}`,
    },
    simulatorDisabled: 'O simulador de pagamento está desligado.',
  },
  emails: {
    brand: 'Juntossefaz',
    subject: (title: string, orderNumber: number) => `Pedido #${orderNumber}: ${title}`,
    paid: {
      title: 'Pagamento aprovado',
      description: 'Recebemos seu pagamento e vamos preparar o envio.',
    },
    shipped: {
      title: 'Pedido enviado',
      description: 'A transportadora já está com seu pedido.',
    },
    details: {
      order: 'Pedido',
      total: 'Total',
      carrier: 'Transportadora',
      trackingCode: 'Código de rastreio',
    },
    action: 'Acompanhar pedido',
    footer: 'Projeto de demonstração. Nenhuma compra feita na loja é real.',
    log: {
      disabled: 'E-mails desligados: defina BREVO_API_KEY e BREVO_SENDER_EMAIL para enviar.',
      failed: (orderNumber: number) => `Falha ao enviar o e-mail do pedido #${orderNumber}:`,
      rejected: (status: number, reason: string) => `resposta HTTP ${status} do Brevo: ${reason}`,
    },
  },
  dashboard: {
    validation: { period: 'Período deve ser 7 ou 30 dias' },
  },
  docs: {
    title: 'API Juntossefaz',
    description: [
      'API da loja: catálogo, pedidos, pagamento e painel do administrador.',
      'Valores em dinheiro são inteiros em centavos. A exceção é o aviso do gateway, que usa reais.',
      'O gateway de pagamento é um ambiente de testes: nenhum valor é cobrado.',
      'Todo erro segue o esquema `Error`. O campo `id` identifica o motivo e não muda.',
    ].join('\n\n'),
    security: 'Token devolvido por `POST /auth/login`.',
    errorIds: (ids: string[]) => ids.map((id) => `\`${id}\``).join(', '),
    success: { 200: 'Sucesso', 201: 'Criado', 204: 'Sucesso, sem conteúdo' },
    tags: {
      catalog: 'Catálogo',
      checkout: 'Pedido e pagamento',
      webhooks: 'Avisos do gateway',
      auth: 'Login',
      dashboard: 'Painel: visão geral',
      adminProducts: 'Painel: produtos',
      adminOrders: 'Painel: pedidos',
      users: 'Usuários do painel',
      system: 'Sistema',
    },
    params: {
      id: 'Identificador do registro',
      slug: 'Nome do produto no endereço da página',
      token: 'Código `trackingToken`, devolvido ao criar o pedido',
      idempotencyKey:
        'Chave única por compra. Repetir a chave com os mesmos dados devolve o mesmo pedido.',
      signature:
        '`t=<segundos unix>,v1=<HMAC-SHA256 em hexadecimal de "t.corpo">`. Vale por 5 minutos.',
    },
    operations: {
      health: { summary: 'Verificar se a API está no ar' },
      getProducts: { summary: 'Listar produtos à venda' },
      getProduct: { summary: 'Ver um produto à venda' },
      getCategories: { summary: 'Listar categorias com produtos à venda' },
      getImage: { summary: 'Baixar uma imagem enviada pelo painel' },
      getShipping: { summary: 'Consultar o valor do frete' },
      createOrder: {
        summary: 'Criar um pedido',
        description:
          'Confere preço e estoque, reserva os produtos por 30 minutos e pede a cobrança ao gateway. Se o gateway não responder, o pedido é criado com `payment.isReady` igual a `false`.',
      },
      getPaymentOrder: {
        summary: 'Acompanhar o pedido e o pagamento',
        description:
          'Rota pública: quem tem o link vê o pedido. Por isso, a resposta não traz nome, contato, CPF nem o endereço completo.',
      },
      retryPayment: {
        summary: 'Gerar uma nova cobrança',
        description:
          'Vale para pagamento recusado ou cobrança que não chegou a ser gerada. O prazo do pedido não muda.',
      },
      cancelPayment: {
        summary: 'Cancelar a compra antes de pagar',
        description: 'Cancela a cobrança no gateway e devolve os produtos ao estoque.',
      },
      confirmPayment: {
        summary: 'Confirmar o pagamento',
        description:
          'Usada pelo botão "Já paguei". Pede a confirmação ao gateway, e o pedido só muda quando o aviso assinado chega em `/webhooks/payments`. A JuntoSeFaz é um ambiente de testes e aprova sem conferir se houve pagamento.',
      },
      simulate: {
        summary: 'Simular a resposta do pagamento',
        description:
          'Pede ao gateway para aprovar, recusar ou vencer a cobrança. Só funciona com `PAYMENT_SIMULATOR=true` e fica desligado em produção.',
      },
      webhook: {
        summary: 'Receber um aviso assinado',
        description:
          'O formato e a assinatura são deste projeto, pois a documentação do gateway não define avisos. O campo `amount` é em reais. Avisos repetidos não têm efeito. Para enviar um aviso de teste, use `pnpm --filter @juntossefaz/api webhook:send`.',
      },
      login: { summary: 'Entrar no painel' },
      getMe: { summary: 'Ver o usuário conectado' },
      getDashboard: {
        summary: 'Ver os números da loja',
        description: 'A receita soma pagamentos aprovados no período, com frete.',
      },
      getAdminProducts: { summary: 'Listar todos os produtos' },
      createProduct: {
        summary: 'Criar um produto',
        description:
          'Em `images.url`, envie uma imagem JPG, PNG ou WebP de até 2 MB no formato `data:image/...;base64,...` ou o endereço de uma imagem já salva.',
      },
      getAdminProduct: { summary: 'Ver um produto' },
      updateProduct: {
        summary: 'Alterar um produto',
        description:
          'Para mudar o estoque, envie `stock` e `previousStock`. A alteração é recusada se o estoque mudou nesse meio-tempo.',
      },
      deleteProduct: { summary: 'Excluir um produto' },
      getOrders: {
        summary: 'Listar pedidos',
        description: 'A busca aceita número do pedido, nome ou e-mail do cliente.',
      },
      getOrder: { summary: 'Ver um pedido' },
      updateOrderStatus: {
        summary: 'Avançar ou cancelar um pedido',
        description:
          'O pedido avança uma etapa por vez: pago, em preparo, enviado e concluído. O cancelamento vale até o envio e estorna o pagamento aprovado.',
      },
      getUsers: { summary: 'Listar usuários' },
      createUser: { summary: 'Criar um usuário' },
      changePassword: { summary: 'Trocar a própria senha' },
      getUser: { summary: 'Ver um usuário' },
      updateUser: { summary: 'Alterar um usuário' },
      deleteUser: { summary: 'Excluir um usuário' },
    },
  },
  demo: {
    notFound: 'Item de exemplo não encontrado',
    authorNotFound: 'Autor não encontrado',
    validation: {
      title: 'Título é obrigatório',
      description: 'Descrição é obrigatória',
    },
  },
  env: {
    missing: (name: string) => `Variável de ambiente obrigatória não definida: ${name}`,
  },
  seed: {
    adminRequired: 'ADMIN_USERNAME e ADMIN_PASSWORD são obrigatórios para criar o administrador',
    adminDefaultName: 'Administrador',
    adminExists: (username: string) => `Administrador "${username}" já existe; nada foi alterado.`,
    adminCreated: (username: string) => `Administrador "${username}" criado.`,
    productsExist: 'Já existem produtos; nada foi alterado.',
    productsCreated: (count: number) => `${count} produtos criados.`,
  },
} as const;

export default PT_BR;
