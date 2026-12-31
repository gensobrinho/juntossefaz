import type { IconType } from 'react-icons';
import { FiCheck, FiClock, FiRotateCcw, FiX } from 'react-icons/fi';
import type { TPaymentStatus } from '@features/Orders/types/TOrder';
import { StatusIcon } from './styles/PaymentScreen.styled';

type TClosedStatus = Exclude<TPaymentStatus, 'pending'>;

const ICONS: Record<TClosedStatus, [IconType, 'success' | 'danger' | 'neutral']> = {
  approved: [FiCheck, 'success'],
  declined: [FiX, 'danger'],
  expired: [FiClock, 'neutral'],
  cancelled: [FiX, 'neutral'],
  refunded: [FiRotateCcw, 'neutral'],
};

export default function StatusIllustration({ status }: { status: TClosedStatus }) {
  const [Icon, tone] = ICONS[status];
  return <StatusIcon $tone={tone}><Icon aria-hidden="true" /></StatusIcon>;
}
