import { Spinner, StatusMessage } from '@shared/components';
import TEXTS from '@shared/i18n';
import { useCatalog } from '@features/Products/hooks/useCatalog';
import ProductGrid from '@features/Products/views/ProductGrid';
import { SectionTitle } from '../../../shared/styles/layout';
import { Home, HomeContent, HomeText, HomeTitle, ProductSections, Section } from './styles/HomeScreen.styled';

const GRID_LIMIT = 4;

export default function HomeScreen() {
  const { products, isLoading, error, refetch } = useCatalog();

  const featured = products.filter((product) => product.isFeatured).slice(0, GRID_LIMIT);
  const recent = products
    .filter((product) => !featured.includes(product) && product.stock > 0)
    .slice(0, GRID_LIMIT);

  return (
    <>
      <Home>
        <HomeContent>
          <HomeText>
            <HomeTitle>{TEXTS.landing.home.title}</HomeTitle>
            <p>{TEXTS.landing.home.description}</p>
          </HomeText>
          <img src="/home-prateleiras.svg" alt="" width={920} height={720} />
        </HomeContent>
      </Home>

      <ProductSections>
        {isLoading && <Spinner centered size={32} />}
        {error && <StatusMessage onRetry={() => void refetch()} />}

        {featured.length > 0 && (
          <Section>
            <SectionTitle>{TEXTS.landing.featured.title}</SectionTitle>
            <ProductGrid products={featured} />
          </Section>
        )}

        {recent.length > 0 && (
          <Section>
            <SectionTitle>{TEXTS.landing.recent.title}</SectionTitle>
            <ProductGrid products={recent} />
          </Section>
        )}
      </ProductSections>
    </>
  );
}
