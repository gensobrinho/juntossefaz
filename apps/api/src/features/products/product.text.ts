export const normalizeText = (value: string): string =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

export const buildSearchText = (name: string, category: string): string =>
  normalizeText(`${name} ${category}`);

export const buildSlug = (name: string): string =>
  normalizeText(name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'produto';
