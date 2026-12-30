import { formatCurrency } from '../../../shared/utils/format';
import type { TProduct } from '../types/TProduct';
import { CardImage, CardName, CardPrice, CardRoot } from './styles/ProductCard.styled';

export interface ProductCardProps {
  product: TProduct;
  headingLevel?: 'h2' | 'h3';
}

export default function ProductCard({ product, headingLevel = 'h3' }: ProductCardProps) {
  const [image] = product.images;

  return (
    <CardRoot>
      <CardImage>
        {image && <img src={image.url} alt="" loading="lazy" width={480} height={480} />}
      </CardImage>
      <CardName as={headingLevel}>{product.name}</CardName>
      <CardPrice>{formatCurrency(product.priceInCents)}</CardPrice>
    </CardRoot>
  );
}
