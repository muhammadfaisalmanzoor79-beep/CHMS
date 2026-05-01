// src/hooks/useApiErrorHandler.ts
import { useSnackbar } from 'notistack';

export const useApiErrorHandler = () => {
  const { enqueueSnackbar } = useSnackbar();

  return (err: any, defaultMessage: string) => {
    const msg =
      err?.response?.data?.message ||
      err?.message ||
      defaultMessage;
    enqueueSnackbar(msg, { variant: 'error' });
  };
};