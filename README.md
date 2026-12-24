# @redbricksoftware/token-svc-ui

Standalone React component library and TanStack Query hooks for [`@redbricksoftware/token-svc`](https://github.com/redbricksoftware/token-svc).

## Install

```sh
npm install github:redbricksoftware/token-svc-ui
```

Peer dependencies (must be installed in the host app):
- `react` 19+ and `react-dom` 19+
- `react-router` 8+
- `@tanstack/react-query` 5.62+
- `react-hook-form` 7.54+
- `axios` 1.7+

Tailwind CSS v4 is expected in the host — add this line to your main stylesheet:

```css
@source "../node_modules/@redbricksoftware/token-svc-ui/dist/**/*.{js,ts,tsx}";
```

## Documentation

- **[STANDALONE.md](./STANDALONE.md)** — Full integration guide: `direct` mode vs `bff` proxy mode, custom route overrides, authentication, Tailwind setup, string/branding overrides, and security guidance.
- **[INTEGRATION_PROMPT.md](./INTEGRATION_PROMPT.md)** — Copy-paste prompt for an AI coding agent to integrate `@redbricksoftware/token-svc-ui` into your React app (and optionally scaffold a BFF proxy in your backend).

## Quickstart

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TokenSvcProvider, AdminConsole } from '@redbricksoftware/token-svc-ui';

const queryClient = new QueryClient();

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TokenSvcProvider
        config={{
          baseUrl: 'https://your-api.example.com',
          auth: { mode: 'cookie' },
          apiStyle: 'direct', // default — calls /v1/* directly (or use 'bff' / custom `routes`)
        }}
      >
        <AdminConsole basePath="/admin/tokens" />
      </TokenSvcProvider>
    </QueryClientProvider>
  );
}
```

## Hooks-only entry

```ts
import { useOrgUsage, useOrgCreditBalance } from '@redbricksoftware/token-svc-ui/hooks';
```

## Development

```sh
npm install
npm run typecheck
npm run typecheck:test
npm run lint
npm test
npm run build
```

> `dist/` is committed so `github:redbricksoftware/token-svc-ui` installs ready-to-use compiled bundles and `.d.ts` files.

## License

[MIT](./LICENSE)
