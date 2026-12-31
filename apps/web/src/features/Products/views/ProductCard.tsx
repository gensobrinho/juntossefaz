import { generatePath } from 'react-router-dom';
import { Badge } from '@shared/components';
import TEXTS from '@shared/i18n';
import { RoutesEnum } from '@/src/_app/types/RoutesEnum';
import { formatCurrency } from '../../../shared/utils/format';
import type { TProduct } from '../types/TProduct';
import { CardImage, CardLink, CardName, CardPrice, CardRoot, SoldOutTag } from './styles/ProductCard.styled';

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
        {product.stock === 0 && <SoldOutTag><Badge>{TEXTS.catalog.soldOut}</Badge></SoldOutTag>}
      </CardImage>
      <CardName as={headingLevel}>
        <CardLink to={generatePath(RoutesEnum.PRODUCT, { slug: product.slug })}>{product.name}</CardLink>
      </CardName>
      <CardPrice>{formatCurrency(product.priceInCents)}</CardPrice>
    </CardRoot>
  );
}
