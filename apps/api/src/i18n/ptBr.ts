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
      gatewayFailed: 'Falha no gateway JuntoSeFaz:',
      tokenMissing: 'JUNTOSEFAZ_TOKEN não definido',
      httpStatus: (status: number) => `resposta HTTP ${status}`,
      unexpectedPayment: 'a resposta é de outro pagamento',
      unexpectedStatus: (status: string) => `situação inesperada: ${status}`,
    },
    webhookScript: {
      paymentNotFound: 'Informe o número de um pedido com cobrança. Exemplo: webhook:send 1001 approved',
      result: (status: number) => `Resposta HTTP ${status}`,
    },
    simulatorDisabled: 'O simulador de pagamento está desligado.',
  },
  dashboard: {
    validation: { period: 'Período deve ser 7 ou 30 dias' },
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
