import { useMutation, useQueryClient } from '@tanstack/react-query';
import { setToast } from '@shared/components';
import TEXTS from '@shared/i18n';
import { getErrorMessage } from '../../../shared/utils/getErrorMessage';
import orderManager from '../services';
import type { TUpdateOrderStatusPayload } from '../types/IOrderRepository';
import type { TOrder } from '../types/TOrder';

export function useUpdateOrderStatus(order: TOrder) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (payload: TUpdateOrderStatusPayload) => orderManager.updateStatus(order, payload),
    onSettled: () => queryClient.invalidateQueries(),
    onSuccess: () => {
      setToast({ title: TEXTS.adminOrders.statusUpdated });
    },
    onError: (error) => {
      setToast({ title: getErrorMessage(error, TEXTS.adminOrders.errors.update) });
    },
  });

  return { updateStatus: mutation.mutate, isUpdating: mutation.isPending };
}
