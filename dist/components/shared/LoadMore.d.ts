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
export declare function LoadMore({ query }: {
    query: PagedQuery;
}): import('react').JSX.Element | null;
export {};
//# sourceMappingURL=LoadMore.d.ts.map