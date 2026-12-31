import { useMutation, useQueryClient } from '@tanstack/react-query';
import { setToast } from '@shared/components';
import TEXTS from '@shared/i18n';
import { getErrorMessage } from '../../../shared/utils/getErrorMessage';
import paymentManager from '../services';
import type { TSimulatedOutcome } from '../types/IPaymentRepository';

type TPaymentAction = 'retry' | 'cancel' | 'confirm' | TSimulatedOutcome;

export function usePaymentActions(token: string) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (action: TPaymentAction) => {
      if (action === 'retry') {
        return paymentManager.retryPayment(token);
      }
      if (action === 'cancel') {
        return paymentManager.cancelPayment(token);
      }
      if (action === 'confirm') {
        return paymentManager.confirmPayment(token);
      }
      return paymentManager.simulateOutcome(token, action);
    },
    onSettled: () => queryClient.invalidateQueries(),
    onError: (error) => {
      setToast({ title: getErrorMessage(error, TEXTS.payment.errors.action) });
    },
  });

  return {
    runAction: mutation.mutate,
    pendingAction: mutation.isPending ? mutation.variables : null,
  };
}
