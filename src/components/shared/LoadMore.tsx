import { Button } from './ui/Button';
import { STRINGS } from '../../strings';

interface PagedQuery {
  data: unknown;
  isError: boolean;
  isFetching: boolean;
  isFetchNextPageError: boolean;
  hasNextPage: boolean;
  fetchNextPage: () => unknown;
  refetch: () => unknown;
}

/**
 * Below the rows of a paged list. A query that has rows keeps them when a later request fails, so
 * the page only makes way for the error when there are none; this says it next to the rows.
 */
export function LoadMore({ query }: { query: PagedQuery }) {
  const failed = query.isError && query.data !== undefined;
  if (!failed && !query.hasNextPage) return null;
  const more = !failed || query.isFetchNextPageError;
  return (
    <div className="mt-3 flex items-center gap-2">
      {failed && <p className="text-sm text-red-700" role="alert">{STRINGS.state.networkError}</p>}
      <Button type="button" size="sm" variant="secondary" disabled={query.isFetching} onClick={() => void (more ? query.fetchNextPage() : query.refetch())}>
        {failed ? STRINGS.cta.retry : STRINGS.cta.loadMore}
      </Button>
    </div>
  );
}
