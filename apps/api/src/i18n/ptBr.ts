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
