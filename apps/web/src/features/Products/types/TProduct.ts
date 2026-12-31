export type TProductImage = {
  url: string;
  alt: string;
};

export type TProductStatus = 'active' | 'hidden';

export type TProduct = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  category: string;
  priceInCents: number;
  stock: number;
  images: TProductImage[];
  status: TProductStatus;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
};

export type TProductSort = 'recent' | 'price-asc' | 'price-desc' | 'name';
