import type { TProduct } from '../types/TProduct';
import ProductCard, { type ProductCardProps } from './ProductCard';
import { Grid } from './styles/ProductCard.styled';

export interface ProductGridProps extends Pick<ProductCardProps, 'headingLevel'> {
  products: TProduct[];
}

export default function ProductGrid({ products, headingLevel }: ProductGridProps) {
  return (
    <Grid>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} headingLevel={headingLevel} />
        </li>
      ))}
    </Grid>
  );
}
