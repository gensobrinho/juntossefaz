import { useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { TCartItem } from '../../Cart/types/TCartItem';
import checkoutManager from '../services';
import type { TCheckoutForm } from '../types/TCheckoutForm';

type TPlaceOrderInput = { form: TCheckoutForm; items: TCartItem[] };

export function usePlaceOrder() {
  const queryClient = useQueryClient();
  const attempt = useRef({ content: '', key: '' });

  const mutation = useMutation({
    mutationFn: ({ form, items }: TPlaceOrderInput) => {
      const content = JSON.stringify({ form, items });
      if (attempt.current.content !== content) {
        attempt.current = { content, key: crypto.randomUUID() };
      }
      return checkoutManager.placeOrder(form, items, attempt.current.key);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries();
    },
    retry: false,
  });

  return { placeOrder: mutation.mutateAsync, isPlacing: mutation.isPending };
}
