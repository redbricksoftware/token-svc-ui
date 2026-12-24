# Agentic Integration Prompt: `@redbricksoftware/token-svc-ui`

Copy and paste the prompt below into your AI coding agent (Claude Code, Cursor, Antigravity, Copilot, etc.) inside your React application repository (and optionally your backend repo if setting up a BFF proxy).

---

```markdown
Integrate `@redbricksoftware/token-svc-ui` into this React application so we can manage LLM organizations, API keys, webhooks, model pricing catalogs, usage history, credit estimates, and billing exports backed by `@redbricksoftware/token-svc`.

## Context
- Package: `github:redbricksoftware/token-svc-ui`
- Backend service: `github:redbricksoftware/token-svc`
- Shared types: `github:redbricksoftware/token-svc-shared-dto` (already a dependency of `token-svc-ui`)
- Peer deps: React 19+, react-dom 19+, react-router 8+, @tanstack/react-query 5.62+, react-hook-form 7.54+, axios 1.7+, Tailwind CSS v4.

## Requirements
1. Install `github:redbricksoftware/token-svc-ui` and verify all peer deps are satisfied.
2. Add Tailwind v4 source scanning in our main stylesheet:
   ```css
   @source "../node_modules/@redbricksoftware/token-svc-ui/dist/**/*.{js,ts,tsx}";
   ```
3. Mount `<TokenSvcProvider>` once inside our `<QueryClientProvider>` (and after auth is initialized):
   - **If this is a production user-facing app:** use `apiStyle: 'bff'` so `tok_admin_*` keys NEVER reach the browser, and scaffold (or connect to) thin authenticated BFF proxy routes matching the `BFF_ROUTES` map in `STANDALONE.md` (forwarding to `token-svc` `/v1/*` with `X-Admin-Key`). Enforce RBAC in our backend: platform admins for `/admin/token-svc/*`, org members scoped to their own `:orgId` for `/organizations/:orgId/token-svc/*`.
   - **If this is an internal/private admin tool or local dev:** use `apiStyle: 'direct'` pointing `baseUrl` directly at `token-svc` (`http://localhost:3001`).
   - Optionally override individual routes via `config.routes` (e.g., `adminSystemEnv: () => null` to hide the Environment card in `SystemTab`).
4. Configure `auth` to match our app:
   - `{ mode: 'cookie' }` for HttpOnly session cookies, OR
   - `{ mode: 'header', getHeaders: async () => ({ Authorization: \`Bearer \${await getAccessToken()}\` }) }` for bearer tokens.
5. Wire `onError` to our existing toast/error-reporting handler (note: errors passed to `onError` are already scrubbed of auth headers and bodies).
6. Mount the components we need:
   - `<AdminConsole basePath="/admin/tokens" />` on a wildcard route (`/admin/tokens/*`)
   - `<OrgUsageHistory orgId={orgId} allowExport />` on the org usage page
   - `<CostEstimator orgId={orgId} llm={llm} model={model} estimate={estimate} />` where users preview call costs
   - `<ModelCatalogBrowser />` where users browse available LLMs/models
7. Customize `config.strings` to match our product terminology/branding where appropriate.
8. Add or update tests (mocking `@redbricksoftware/token-svc-ui` or MSW handlers matching the active `apiStyle`), then run typecheck, lint, test, and build.

## Output
Summarize:
- All files created/modified
- Which `apiStyle` and `auth.mode` were configured
- Any backend proxy routes or env vars (`TOKEN_SVC_BASE_URL`, `TOKEN_SVC_ADMIN_KEY`) needed before running end-to-end.
```
