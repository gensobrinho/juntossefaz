import { createElement } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FiAlertCircle } from 'react-icons/fi';
import { setToast } from '@shared/components';
import TEXTS from '@shared/i18n';
import authManager from '../services';
import { useAuthState } from './useAuthState';
import { getAuthErrorMessage } from '../utils/getAuthErrorMessage';

export function useLogout() {
  const { setSession } = useAuthState();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async () => authManager.signOut(),
    onSuccess: () => {
      queryClient.clear();
      setSession(null);
    },
    onError: (error) => {
      setToast({
        title: TEXTS.auth.errors.logout,
        description: getAuthErrorMessage(error),
        icon: createElement(FiAlertCircle),
        delay: 4000,
      });
    },
    retry: false,
  });
  return {
    logout: mutation.mutate,
    isLoading: mutation.isPending,
    error: mutation.error ? getAuthErrorMessage(mutation.error) : null,
  };
}