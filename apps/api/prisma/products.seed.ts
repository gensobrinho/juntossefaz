import type { Prisma } from '@prisma/client';
import { buildSearchText } from '../src/features/products/product.text.js';

type ProductSeed = [
  slug: string, name: string, category: string, priceInCents: number, stock: number,
  image: string, isFeatured: boolean, summary: string, description: string,
];

const SEEDS: ProductSeed[] = [
  ['luminaria-articulada', 'Luminária articulada', 'Casa', 18990, 14, 'luminaria', true,
    'Haste que dobra e cúpula giratória para direcionar a luz.',
    'Luminária de mesa com base pesada e haste articulada. A cúpula gira para os dois lados, então a mesma peça serve para ler, estudar ou iluminar um canto da sala.\n\nUsa lâmpada E27, vendida separadamente. O cabo tem 1,5 m.'],
  ['mochila-urbana', 'Mochila urbana 20 L', 'Acessórios', 24990, 9, 'mochila', true,
    'Bolso frontal, laterais para garrafa e espaço para notebook.',
    'Mochila de 20 litros com compartimento acolchoado para notebook de até 15 polegadas. O bolso frontal guarda carteira e chaves, e os laterais seguram garrafas.\n\nTecido com tratamento que repele respingos.'],
  ['fone-sem-fio', 'Fone de ouvido sem fio', 'Eletrônicos', 32990, 6, 'fone', true,
    'Almofadas macias e arco ajustável para usar por horas.',
    'Fone circum-auricular com conexão Bluetooth e entrada para cabo de 3,5 mm. O arco se ajusta à cabeça e as almofadas cobrem toda a orelha.\n\nAcompanha cabo USB-C para recarga.'],
  ['vaso-com-planta', 'Vaso de cerâmica com planta', 'Casa', 8990, 18, 'vaso', true,
    'Planta de meia-sombra em vaso de cerâmica de 14 cm.',
    'Vaso de cerâmica com furo de drenagem e planta já enraizada. Prefere luz indireta e rega quando a terra estiver seca ao toque.\n\nCada planta cresce de um jeito, então a folhagem pode variar.'],
  ['caneca-esmaltada', 'Caneca de 350 ml', 'Cozinha', 4990, 32, 'caneca', false,
    'Boca larga e alça que cabe quatro dedos.',
    'Caneca de cerâmica com capacidade para 350 ml. Pode ir ao micro-ondas e à lava-louças.'],
  ['garrafa-termica', 'Garrafa térmica 500 ml', 'Cozinha', 11990, 3, 'garrafa', false,
    'Parede dupla de aço inox e tampa com alça.',
    'Garrafa de aço inox com parede dupla, para bebidas quentes ou geladas. A tampa rosqueável tem alça para carregar.\n\nLave à mão para preservar a pintura.'],
  ['despertador-classico', 'Despertador clássico', 'Casa', 7990, 11, 'relogio', false,
    'Mostrador grande e campainha dupla.',
    'Despertador analógico com ponteiros grandes e campainha mecânica no topo. Funciona com uma pilha AA, não inclusa.'],
  ['cadeira-de-madeira', 'Cadeira com pés de madeira', 'Móveis', 45990, 5, 'cadeira', false,
    'Encosto largo e pés de madeira maciça.',
    'Cadeira para mesa de jantar ou escritório. Os pés são de madeira maciça e o assento limpa com pano úmido.\n\nChega desmontada, com parafusos e chave na embalagem.'],
  ['camera-instantanea', 'Câmera instantânea', 'Eletrônicos', 59990, 4, 'camera', false,
    'Fotografa e imprime na hora.',
    'Câmera que revela a foto em papel logo depois do clique. Tem flash automático e espelho para autorretrato.\n\nO filme é vendido separadamente.'],
  ['tenis-de-corrida', 'Tênis de corrida', 'Esporte', 29990, 8, 'tenis', false,
    'Cabedal leve e entressola macia.',
    'Tênis para corrida e caminhada no asfalto. O cabedal em malha deixa o pé respirar e a entressola amortece a passada.'],
  ['bola-de-basquete', 'Bola de basquete', 'Esporte', 13990, 0, 'bola', false,
    'Tamanho 7, para quadra e rua.',
    'Bola oficial tamanho 7, com superfície de borracha que segura bem na mão. Enviada murcha; calibre antes de usar.'],
  ['caixa-de-som', 'Caixa de som compacta', 'Eletrônicos', 27990, 7, 'caixa-som', false,
    'Dois alto-falantes em um corpo de 25 cm.',
    'Caixa de som para estante com entrada auxiliar e Bluetooth. O alto-falante maior cuida dos graves e o menor, dos agudos.'],
];

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export function createProductSeed(now = Date.now()): Prisma.ProductCreateManyInput[] {
  return SEEDS.map(([slug, name, category, priceInCents, stock, image, isFeatured, summary, description], index) => ({
    id: `prod-${index + 1}`,
    slug,
    name,
    category,
    priceInCents,
    stock,
    isFeatured,
    summary,
    description,
    searchText: buildSearchText(name, category),
    images: [{ url: `/products/${image}.svg`, alt: name }],
    createdAt: new Date(now - (index + 1) * 3 * DAY_IN_MS),
  }));
}
