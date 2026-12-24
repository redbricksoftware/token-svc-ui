import { http, HttpResponse } from 'msw';

export const baseUrl = 'http://test.local/api';

export const defaultHandlers = [
  http.get(`${baseUrl}/admin/token-svc/orgs`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
  // Public catalog — envelope shape
  http.get(`${baseUrl}/token-svc/catalog/llms`, () =>
    HttpResponse.json({ items: [] }),
  ),
  http.get(`${baseUrl}/token-svc/catalog/models`, () =>
    HttpResponse.json({ items: [] }),
  ),
  // Admin catalog — envelope shape with nextCursor
  http.get(`${baseUrl}/admin/token-svc/catalog/llms`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
  http.get(`${baseUrl}/admin/token-svc/catalog/models`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
  http.get(`${baseUrl}/admin/token-svc/catalog/models/:id/prices`, () =>
    HttpResponse.json({ items: [], nextCursor: null }),
  ),
];
