import { useMutation, useQueryClient } from '@tanstack/react-query';
import { setToast } from '@shared/components';
import TEXTS from '@shared/i18n';
import productManager from '../services';
import type { TProductPayload } from '../types/IProductRepository';
import type { TProduct } from '../types/TProduct';
import { invalidateProducts } from '../utils/invalidateProducts';

export function useSaveProduct(product: TProduct | null) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (payload: TProductPayload) => productManager.saveProduct(product, payload),
    onSuccess: () => {
      invalidateProducts(queryClient);
      setToast({ title: product ? TEXTS.adminProducts.updated : TEXTS.adminProducts.created });
    },
  });

  return { saveProduct: mutation.mutateAsync, isSaving: mutation.isPending };
}
