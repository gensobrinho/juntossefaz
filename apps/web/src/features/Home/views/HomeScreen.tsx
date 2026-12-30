import { Link } from 'react-router-dom';
import { Spinner, StatusMessage } from '@shared/components';
import TEXTS from '@shared/i18n';
import { RoutesEnum } from '@/src/_app/types/RoutesEnum';
import { useCatalog } from '@features/Products/hooks/useCatalog';
import ProductGrid from '@features/Products/views/ProductGrid';
import { SectionTitle } from '../../../shared/styles/layout';
import { Home, HomeContent, HomeText, HomeTitle, ProductSections, Section, SectionHeader } from './styles/HomeScreen.styled';

const GRID_LIMIT = 4;
const PRODUCTS_SAMPLE = 12;

export default function HomeScreen() {
  const { products, isLoading, error, refetch } = useCatalog({ limit: PRODUCTS_SAMPLE });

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
            <SectionHeader>
              <SectionTitle>{TEXTS.landing.featured.title}</SectionTitle>
              <Link to={RoutesEnum.PRODUCTS}>{TEXTS.landing.featured.link}</Link>
            </SectionHeader>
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
