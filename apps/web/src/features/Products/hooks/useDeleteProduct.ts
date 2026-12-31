import { useMutation, useQueryClient } from '@tanstack/react-query';
import { setToast } from '@shared/components';
import TEXTS from '@shared/i18n';
import { getErrorMessage } from '../../../shared/utils/getErrorMessage';
import productManager from '../services';
import { invalidateProducts } from '../utils/invalidateProducts';

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (id: string) => productManager.deleteProduct(id),
    onSuccess: () => {
      invalidateProducts(queryClient);
      setToast({ title: TEXTS.adminProducts.deleted });
    },
    onError: (error) => {
      setToast({ title: getErrorMessage(error, TEXTS.adminProducts.errors.delete) });
    },
  });

  return { deleteProduct: mutation.mutateAsync, isDeleting: mutation.isPending };
}
