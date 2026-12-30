import { generatePath, Link } from 'react-router-dom';
import { ButtonLink, Spinner, StatusMessage } from '@shared/components';
import TEXTS from '@shared/i18n';
import { RoutesEnum } from '@/src/_app/types/RoutesEnum';
import { useShipping } from '@features/Checkout/hooks/useShipping';
import { useCatalog } from '@features/Products/hooks/useCatalog';
import type { TProduct } from '@features/Products/types/TProduct';
import ProductGrid from '@features/Products/views/ProductGrid';
import { Container, SectionTitle } from '../../../shared/styles/layout';
import { formatCurrency } from '../../../shared/utils/format';
import {
  CategoryLink,
  CategoryList,
  Closing,
  Delivery,
  Faq,
  Home,
  HomeContent,
  HomeText,
  HomeTitle,
  Section,
  SectionHeader,
  Spotlight,
  SpotlightText,
  Steps,
} from './styles/HomeScreen.styled';

const CATALOG_SAMPLE = 48;
const GRID_LIMIT = 4;

const getCategoryUrl = (category: string) =>
  `${RoutesEnum.PRODUCTS}?categoria=${encodeURIComponent(category)}`;

function getCategoryCovers(products: TProduct[]): TProduct[] {
  const covers = new Map<string, TProduct>();
  products.forEach((product) => {
    if (!covers.has(product.category)) {
      covers.set(product.category, product);
    }
  });
  return [...covers.values()];
}

export default function HomeScreen() {
  const { products, isLoading, error, refetch } = useCatalog({ limit: CATALOG_SAMPLE });
  const { shippingInCents } = useShipping();

  const featured = products.filter((product) => product.isFeatured);
  const featuredGrid = featured.slice(0, GRID_LIMIT);
  const others = products.filter((product) => !featuredGrid.includes(product) && product.stock > 0);
  const [spotlight, ...rest] = others;

  return (
    <>
      <Home>
        <HomeContent>
          <HomeText>
            <HomeTitle>{TEXTS.landing.home.title}</HomeTitle>
            <p>{TEXTS.landing.home.description}</p>
            <ButtonLink variant="secondary" to={RoutesEnum.PRODUCTS}>{TEXTS.landing.home.action}</ButtonLink>
          </HomeText>
          <img src="/home-prateleiras.svg" alt="" width={920} height={720} />
        </HomeContent>
      </Home>

      {isLoading && <Section><Spinner centered size={32} /></Section>}
      {error && <Section><StatusMessage onRetry={() => void refetch()} /></Section>}

      {products.length > 0 && (
        <Section>
          <SectionTitle>{TEXTS.landing.categories.title}</SectionTitle>
          <CategoryList>
            {getCategoryCovers(products).map((product) => (
              <li key={product.category}>
                <CategoryLink to={getCategoryUrl(product.category)}>
                  <img src={product.images[0]?.url} alt="" loading="lazy" />
                  <span>{product.category}</span>
                </CategoryLink>
              </li>
            ))}
          </CategoryList>
        </Section>
      )}

      {featuredGrid.length > 0 && (
        <Section>
          <SectionHeader>
            <SectionTitle>{TEXTS.landing.featured.title}</SectionTitle>
            <Link to={RoutesEnum.PRODUCTS}>{TEXTS.landing.featured.link}</Link>
          </SectionHeader>
          <ProductGrid products={featuredGrid} />
        </Section>
      )}

      {spotlight && (
        <Spotlight>
          <img src={spotlight.images[0]?.url} alt={spotlight.images[0]?.alt ?? ''} loading="lazy" />
          <SpotlightText>
            <SectionTitle>{spotlight.name}</SectionTitle>
            <p>{spotlight.summary}</p>
            <strong>{formatCurrency(spotlight.priceInCents)}</strong>
            <ButtonLink to={generatePath(RoutesEnum.PRODUCT, { slug: spotlight.slug })}>
              {TEXTS.landing.spotlight.action}
            </ButtonLink>
          </SpotlightText>
        </Spotlight>
      )}

      {rest.length > 0 && (
        <Section>
          <SectionTitle>{TEXTS.landing.recent.title}</SectionTitle>
          <ProductGrid products={rest.slice(0, GRID_LIMIT)} />
        </Section>
      )}

      <Section>
        <SectionTitle>{TEXTS.landing.howToBuy.title}</SectionTitle>
        <Steps>
          {TEXTS.landing.howToBuy.steps.map(([title, description]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </Steps>
      </Section>

      {shippingInCents !== null && (
        <Delivery>
          <Container>
            <SectionTitle>{TEXTS.landing.delivery.title}</SectionTitle>
            <p>{TEXTS.landing.delivery.description(formatCurrency(shippingInCents))}</p>
          </Container>
        </Delivery>
      )}

      <Section>
        <Faq>
          <SectionTitle>{TEXTS.landing.faq.title}</SectionTitle>
          <div>
            {TEXTS.landing.faq.items.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </Faq>
      </Section>

      <Closing>
        <SectionTitle>{TEXTS.landing.closing.title}</SectionTitle>
        <ButtonLink to={RoutesEnum.PRODUCTS}>{TEXTS.landing.closing.action}</ButtonLink>
      </Closing>
    </>
  );
}
