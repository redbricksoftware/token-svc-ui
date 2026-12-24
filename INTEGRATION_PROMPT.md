# Integration Prompt — `@redbricksoftware/token-svc-ui`

Copy and paste the prompt below into an AI coding agent in your consuming React project:

```text
Integrate `@redbricksoftware/token-svc-ui` into this React project. Read
`README.md` and `STANDALONE.md` in `token-svc-ui` first, then execute these
steps:

1. Install package & peer dependencies:
   - Install `@redbricksoftware/token-svc-ui` (`github:redbricksoftware/token-svc-ui`
     or from npm once published).
   - Ensure peer deps are installed: `react`, `react-dom`, `react-router`,
     `@tanstack/react-query`, `react-hook-form`, `axios`.

2. Styling (pick one):
   - Non-Tailwind host: add `import '@redbricksoftware/token-svc-ui/styles.css';`
     once in the app entrypoint (preflight-free — will not reset base CSS).
   - Tailwind v4 host: add `@source "../node_modules/@redbricksoftware/token-svc-ui/dist";`
     to your root CSS file (do NOT import `styles.css`).
   - Tailwind v3 host: add `'./node_modules/@redbricksoftware/token-svc-ui/dist/**/*.js'`
     to `content` in `tailwind.config.js`.
   - Headless/custom UI: import from `@redbricksoftware/token-svc-ui/hooks` (no CSS needed).

3. Backend reverse proxy (do NOT put tok_admin_* keys in browser code):
   - Install `@redbricksoftware/token-svc-sdk` in the backend and mount
     `createNodeProxyHandler` (Express/NestJS/Fastify, streaming body) or
     `createFetchProxyHandler` (Next.js/Remix/Hono/Edge) from
     `@redbricksoftware/token-svc-sdk/proxy` behind your auth/admin guard.

4. Wire provider & components:
   - Wrap the feature area in `<TokenSvcProvider config={{ baseUrl, apiStyle: 'direct', auth, onError, strings }}>`.
   - Use `apiStyle: 'direct'` when proxying directly to `/v1/*`, or `'bff'` when
     exposing `/admin/token-svc/*` BFF endpoints.
   - Optionally supply `strings` to override UI labels at runtime.
   - Mount `<AdminConsole basePath="/admin/tokens" />` on an admin-gated route
     (7 tabs: Organizations, Catalog, Meters, Credit pricing, Billing targets,
     Billing exports, System).
   - Mount org widgets where needed: `<OrgCreditBalanceCard />` (includes soft-cap
     warning banner), `<OrgUsageHistory />`, `<CostEstimator />`, and
     `<ModelCatalogBrowser />`.

5. Verify:
   - Run typecheck, build, and tests.
   - Confirm styles render cleanly and admin requests go through your proxy.
```
