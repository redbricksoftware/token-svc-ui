import type { ReactNode } from 'react';
import React from 'react';
import type { RenderOptions } from '@testing-library/react';
import { render } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TokenSvcProvider } from '../src/provider/TokenSvcProvider';
import type { TokenSvcConfig } from '../src/provider/config';
import { MemoryRouter } from 'react-router';
import type { CreditVerdictDTO } from '@redbricksoftware/token-svc-shared-dto/token-svc/creditCheck.dto';

export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0, staleTime: 0 },
      mutations: { retry: false },
    },
  });
}

export const TEST_CONFIG: TokenSvcConfig = {
  baseUrl: 'http://test.local/api',
  auth: { mode: 'cookie' },
  apiStyle: 'bff',
};

/**
 * Returns a CreditVerdictDTO with sensible defaults that match the real wire shape.
 * Pass `overrides` to specialise individual fields for a specific test assertion.
 */
export function makeCreditVerdict(overrides?: Partial<CreditVerdictDTO>): CreditVerdictDTO {
  return {
    configured: true,
    canProceed: true,
    blockedBy: null,
    boundWindow: null,
    billingMode: 'PREPAID' as CreditVerdictDTO['billingMode'],
    allotmentCredits: '1000',
    grantedCredits: '1000',
    spentCredits: '250',
    remainingCredits: '750',
    overageCapCredits: null,
    effectiveLimitCredits: '1000',
    ...overrides,
  };
}

export function makeWrapper(
  options?: { config?: TokenSvcConfig; initialEntries?: string[]; router?: boolean },
) {
  const qc = makeQueryClient();
  const useRouter = options?.router ?? false;
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={qc}>
      <TokenSvcProvider config={options?.config ?? TEST_CONFIG}>
        {useRouter ? (
          <MemoryRouter initialEntries={options?.initialEntries ?? ['/']}>{children}</MemoryRouter>
        ) : (
          children
        )}
      </TokenSvcProvider>
    </QueryClientProvider>
  );
}

export function renderWithProviders(
  ui: ReactNode,
  options?: { config?: TokenSvcConfig; initialEntries?: string[] } & Omit<RenderOptions, 'wrapper'>,
) {
  // Always opt into the router when rendering components — components may use
  // NavLink/Link internally, and callers can pass `initialEntries` to set the path.
  const Wrapper = makeWrapper({
    config: options?.config,
    initialEntries: options?.initialEntries,
    router: true,
  });
  return render(<Wrapper>{ui}</Wrapper>, options);
}
