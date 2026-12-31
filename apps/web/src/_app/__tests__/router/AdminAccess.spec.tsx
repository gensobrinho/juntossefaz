import { beforeEach, describe, expect, it } from '@jest/globals';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import TEXTS from '@shared/i18n';
import { renderWithProviders } from '@shared/utils/testSetup';
import '@features/Dashboard/mocks/dashboard-services.mock';
import '@features/Auth/mocks/auth-services.mock';
import { usePersistSession } from '@features/Auth/hooks/usePersistSession';
import { AUTH_TEST_CREDENTIALS, AUTH_TEST_TOKEN, AUTH_TEST_USER } from '@features/Auth/mocks/auth-test-data.mock';
import LoginScreen from '@features/Auth/views/LoginScreen';
import DashboardScreen from '@features/Dashboard/views/DashboardScreen';
import { AdminLayout } from '../../layout/AdminLayout';
import { PrivateRoute } from '../../router/PrivateRoute';

function AdminApp() {
  usePersistSession();
  return (
    <Routes>
      <Route path="/admin/login" element={<LoginScreen />} />
      <Route element={<PrivateRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<DashboardScreen />} />
          <Route path="/admin/outra" element={<h1>Outra tela</h1>} />
        </Route>
      </Route>
    </Routes>
  );
}

async function signIn(password = AUTH_TEST_CREDENTIALS.password) {
  const user = userEvent.setup();
  await user.type(await screen.findByLabelText(TEXTS.auth.username, { exact: false, selector: 'input' }), AUTH_TEST_CREDENTIALS.username);
  await user.type(screen.getByLabelText(TEXTS.auth.password, { exact: false, selector: 'input' }), password);
  await user.click(screen.getByRole('button', { name: TEXTS.auth.access }));
  return user;
}

describe('Admin access', () => {
  beforeEach(() => {
    window.scrollTo = () => undefined;
    sessionStorage.clear();
    localStorage.clear();
  });

  it('should require login and return to the requested page', async () => {
    renderWithProviders(<AdminApp />, { initialEntries: ['/admin/outra'] });
    await signIn();
    expect(await screen.findByRole('heading', { name: 'Outra tela' })).toBeInTheDocument();
  });

  it('should keep the visitor out when the password is wrong', async () => {
    renderWithProviders(<AdminApp />, { initialEntries: ['/admin'] });
    await signIn('senha-errada');
    expect(await screen.findByText(TEXTS.auth.errors.invalidCredentials)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: TEXTS.dashboard.title })).not.toBeInTheDocument();
  });

  it('should restore the session and end it on logout', async () => {
    sessionStorage.setItem('auth_token', AUTH_TEST_TOKEN);
    renderWithProviders(<AdminApp />, { initialEntries: ['/admin'] });
    expect(await screen.findByText(TEXTS.dashboard.welcome(AUTH_TEST_USER.name))).toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole('button', { name: TEXTS.auth.logout }));
    expect(await screen.findByRole('heading', { name: TEXTS.auth.login })).toBeInTheDocument();
    expect(sessionStorage.getItem('auth_token')).toBeNull();
  });
});
