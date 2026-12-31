import { ButtonLink, StatusMessage } from '@shared/components';
import TEXTS from '@shared/i18n';
import { Container } from '../../shared/styles/layout';
import { RoutesEnum } from '../types/RoutesEnum';

export default function NotFoundScreen() {
  return (
    <Container>
      <StatusMessage title={TEXTS.notFound.title} description={TEXTS.notFound.description}>
        <ButtonLink to={RoutesEnum.HOME}>{TEXTS.notFound.action}</ButtonLink>
      </StatusMessage>
    </Container>
  );
}
