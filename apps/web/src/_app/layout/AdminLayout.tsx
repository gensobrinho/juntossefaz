import { Suspense } from 'react';
import styled from '@emotion/styled';
import { Outlet } from 'react-router-dom';
import { Button, ButtonLink, Sidebar, Spinner } from '@shared/components';
import TEXTS from '@shared/i18n';
import { useLogout } from '@features/Auth/hooks/useLogout';
import { MOBILE } from '../../shared/styles/layout';
import { RoutesEnum } from '../types/RoutesEnum';
import { ADMIN_NAV_ITEMS } from './navItems';
import { ScrollToTop } from './ScrollToTop';
import { SkipLink } from './StoreLayout.styled';

const MAIN_ID = 'conteudo';

const LayoutRoot = styled.div(({ theme }) => ({
  display: 'flex',
  minHeight: '100vh',
  backgroundColor: theme.colors.default.bg,
  [MOBILE]: { flexDirection: 'column' },
}));

const SidebarArea = styled.div({
  position: 'sticky',
  top: 0,
  height: '100vh',
  [MOBILE]: { position: 'static', height: 'auto' },
});

const Main = styled.main({
  flex: 1,
  minWidth: 0,
  '&:focus': { outline: 'none' },
});

export function AdminLayout() {
  const { logout, isLoading } = useLogout();

  return (
    <LayoutRoot>
      <ScrollToTop />
      <SkipLink href={`#${MAIN_ID}`}>{TEXTS.store.skipToContent}</SkipLink>
      <SidebarArea>
        <Sidebar
          items={ADMIN_NAV_ITEMS}
          brandTo={RoutesEnum.ADMIN}
          footer={(
            <>
              <ButtonLink variant="secondary" to={RoutesEnum.HOME}>{TEXTS.admin.viewStore}</ButtonLink>
              <Button variant="secondary" isLoading={isLoading} onClick={() => logout()}>
                {TEXTS.auth.logout}
              </Button>
            </>
          )}
        />
      </SidebarArea>
      <Main id={MAIN_ID} tabIndex={-1}>
        <Suspense fallback={<Spinner centered size={28} />}>
          <Outlet />
        </Suspense>
      </Main>
    </LayoutRoot>
  );
}
