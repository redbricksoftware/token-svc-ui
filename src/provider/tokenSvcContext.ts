import { createContext, useContext } from 'react';
import type { AxiosInstance } from 'axios';
import type { TokenSvcConfig } from './config';
import type { TokenSvcRoutes } from './routes';

export interface TokenSvcContextValue {
  config: TokenSvcConfig;
  http: AxiosInstance;
  routes: TokenSvcRoutes;
}

export const TokenSvcContext = createContext<TokenSvcContextValue | null>(null);

export function useTokenSvc(): TokenSvcContextValue {
  const ctx = useContext(TokenSvcContext);
  if (!ctx) {
    throw new Error('useTokenSvc must be used inside <TokenSvcProvider>');
  }
  return ctx;
}
