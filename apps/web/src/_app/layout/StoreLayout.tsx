import { FiShoppingCart } from 'react-icons/fi';
import { Link, Outlet } from 'react-router-dom';
import TEXTS from '@shared/i18n';
import { useCart } from '@features/Cart/hooks/useCart';
import CartDrawer from '@features/Cart/views/CartDrawer';
import { RoutesEnum } from '../types/RoutesEnum';
import { ScrollToTop } from './ScrollToTop';
import {
  Brand,
  CartButton,
  CartCount,
  Footer,
  FooterContent,
  Header,
  HeaderContent,
  LayoutRoot,
  Main,
  Nav,
  NavItem,
  SkipLink,
} from './StoreLayout.styled';

const MAIN_ID = 'conteudo';

export function StoreLayout() {
  const { count, openCart } = useCart();

  return (
    <LayoutRoot>
      <ScrollToTop />
      <SkipLink href={`#${MAIN_ID}`}>{TEXTS.store.skipToContent}</SkipLink>
      <Header>
        <HeaderContent>
          <Brand to={RoutesEnum.HOME}>{TEXTS.store.brand}</Brand>
          <Nav aria-label={TEXTS.store.navigation}>
            <NavItem to={RoutesEnum.HOME} end data-optional="true">{TEXTS.store.nav.home}</NavItem>
            <NavItem to={RoutesEnum.PRODUCTS}>{TEXTS.store.nav.products}</NavItem>
          </Nav>
          <CartButton type="button" aria-label={TEXTS.cart.open(count)} onClick={openCart}>
            <FiShoppingCart aria-hidden="true" size={18} />
            <span data-label>{TEXTS.cart.short}</span>
            <CartCount>{count}</CartCount>
          </CartButton>
        </HeaderContent>
      </Header>
      <Main id={MAIN_ID} tabIndex={-1}>
        <Outlet />
      </Main>
      <Footer>
        <FooterContent>
          <p>{TEXTS.store.footer.note}</p>
          <Link to={RoutesEnum.ADMIN}>{TEXTS.store.footer.admin}</Link>
        </FooterContent>
      </Footer>
      <CartDrawer />
    </LayoutRoot>
  );
}
