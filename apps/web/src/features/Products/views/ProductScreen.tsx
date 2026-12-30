import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Badge, Breadcrumb, Button, ButtonLink, QuantityStepper, Spinner, StatusMessage } from '@shared/components';
import TEXTS from '@shared/i18n';
import { useCart } from '@features/Cart/hooks/useCart';
import { RoutesEnum } from '@/src/_app/types/RoutesEnum';
import { Container, SectionTitle } from '../../../shared/styles/layout';
import { formatCurrency } from '../../../shared/utils/format';
import { useCatalog } from '../hooks/useCatalog';
import { useProductBySlug } from '../hooks/useProductBySlug';
import type { TProduct } from '../types/TProduct';
import ProductGallery from './ProductGallery';
import ProductGrid from './ProductGrid';
import {
  BuyRow,
  Description,
  Details,
  Price,
  ProductLayout,
  ProductName,
  ProductPage,
  Related,
  Summary,
} from './styles/ProductScreen.styled';

const LOW_STOCK_LIMIT = 5;
const RELATED_LIMIT = 4;

function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) {
    return <Badge>{TEXTS.product.soldOut}</Badge>;
  }
  if (stock <= LOW_STOCK_LIMIT) {
    return <Badge tone="warning">{TEXTS.product.lowStock(stock)}</Badge>;
  }
  return <Badge tone="success">{TEXTS.product.inStock}</Badge>;
}

function ProductDetails({ product }: { product: TProduct }) {
  const [quantity, setQuantity] = useState(1);
  const { addProduct, openCart } = useCart();
  const { products } = useCatalog({ category: product.category, limit: RELATED_LIMIT + 1 });
  const related = products.filter((item) => item.id !== product.id).slice(0, RELATED_LIMIT);

  const handleAdd = () => {
    addProduct(product, quantity);
    openCart();
  };

  return (
    <>
      <ProductLayout>
        <ProductGallery images={product.images} />
        <Details>
          <ProductName>{product.name}</ProductName>
          <Summary>{product.summary}</Summary>
          <Price>{formatCurrency(product.priceInCents)}</Price>
          <StockBadge stock={product.stock} />
          {product.stock > 0 && (
            <BuyRow>
              <QuantityStepper
                value={quantity}
                max={product.stock}
                itemName={product.name}
                onChange={setQuantity}
              />
              <Button onClick={handleAdd}>{TEXTS.product.addToCart}</Button>
            </BuyRow>
          )}
          <Description>
            <h2>{TEXTS.product.description}</h2>
            <p>{product.description}</p>
          </Description>
        </Details>
      </ProductLayout>

      {related.length > 0 && (
        <Related>
          <SectionTitle>{TEXTS.product.related}</SectionTitle>
          <ProductGrid products={related} />
        </Related>
      )}
    </>
  );
}

export default function ProductScreen() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { product, isLoading, isNotFound, refetch } = useProductBySlug(slug);

  const renderContent = () => {
    if (isLoading) {
      return <Spinner centered size={28} />;
    }
    if (isNotFound) {
      return (
        <StatusMessage title={TEXTS.product.notFound} description={TEXTS.product.notFoundHint}>
          <ButtonLink to={RoutesEnum.PRODUCTS}>{TEXTS.product.backToCatalog}</ButtonLink>
        </StatusMessage>
      );
    }
    if (!product) {
      return <StatusMessage onRetry={() => void refetch()} />;
    }
    return (
      <>
        <Breadcrumb
          items={[
            { label: TEXTS.catalog.title, to: RoutesEnum.PRODUCTS },
            { label: product.category, to: `${RoutesEnum.PRODUCTS}?categoria=${encodeURIComponent(product.category)}` },
            { label: product.name },
          ]}
        />
        <ProductDetails key={product.id} product={product} />
      </>
    );
  };

  return (
    <Container>
      <ProductPage>{renderContent()}</ProductPage>
    </Container>
  );
}
