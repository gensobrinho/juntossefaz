import TEXTS from '@shared/i18n';
import { useAuthState } from '@features/Auth/hooks/useAuthState';
import { AdminPage, MutedText, PageTitle } from '../../../shared/styles/layout';

export default function DashboardScreen() {
  const { user } = useAuthState();

  return (
    <AdminPage>
      <PageTitle>{TEXTS.dashboard.title}</PageTitle>
      {user && <MutedText>{TEXTS.dashboard.welcome(user.name)}</MutedText>}
    </AdminPage>
  );
}
