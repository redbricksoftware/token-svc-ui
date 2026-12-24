import { useMemo, useEffect, useState, type ReactNode } from 'react';
import type { TokenSvcConfig } from './config';
import { createHttpClient } from './http';
import { resolveTokenSvcRoutes } from './routes';
import { TokenSvcContext, type TokenSvcContextValue } from './tokenSvcContext';
import { applyStringsOverride } from '../strings';

export interface TokenSvcProviderProps {
  config: TokenSvcConfig;
  children: ReactNode;
}

export function TokenSvcProvider({ config, children }: TokenSvcProviderProps) {
  const [handle] = useState(() => createHttpClient(config));
  useEffect(() => {
    handle.setConfig(config);
  }, [config, handle]);

  // Synchronously reconcile the shared STRINGS table with this provider's
  // override so child components (and TokenSvcErrorBoundary outside the provider)
  // always read consistent copy.
  applyStringsOverride(config.strings);

  const routes = useMemo(() => resolveTokenSvcRoutes(config), [config]);

  const value = useMemo<TokenSvcContextValue>(
    () => ({ config, http: handle.client, routes }),
    [config, handle, routes],
  );
  return <TokenSvcContext.Provider value={value}>{children}</TokenSvcContext.Provider>;
}
