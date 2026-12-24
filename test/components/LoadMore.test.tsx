import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../test-utils';
import { LoadMore } from '../../src/components/shared/LoadMore';
import { STRINGS } from '../../src/strings';

describe('LoadMore', () => {
  it('renders nothing when there is no next page and no error', () => {
    const { container } = renderWithProviders(
      <LoadMore
        query={{
          data: { pages: [] },
          isError: false,
          isFetching: false,
          isFetchNextPageError: false,
          hasNextPage: false,
          fetchNextPage: vi.fn(),
          refetch: vi.fn(),
        }}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders Load more button when hasNextPage is true and disables while fetching', async () => {
    const fetchNextPage = vi.fn();
    const { rerender } = renderWithProviders(
      <LoadMore
        query={{
          data: { pages: [{ items: [1] }] },
          isError: false,
          isFetching: false,
          isFetchNextPageError: false,
          hasNextPage: true,
          fetchNextPage,
          refetch: vi.fn(),
        }}
      />,
    );
    const btn = screen.getByRole('button', { name: STRINGS.cta.loadMore });
    await userEvent.click(btn);
    expect(fetchNextPage).toHaveBeenCalledTimes(1);

    rerender(
      <LoadMore
        query={{
          data: { pages: [{ items: [1] }] },
          isError: false,
          isFetching: true,
          isFetchNextPageError: false,
          hasNextPage: true,
          fetchNextPage,
          refetch: vi.fn(),
        }}
      />,
    );
    expect(screen.getByRole('button', { name: STRINGS.cta.loadMore })).toBeDisabled();
  });

  it('renders error alert and calls fetchNextPage or refetch on retry', async () => {
    const fetchNextPage = vi.fn();
    const refetch = vi.fn();
    const { rerender } = renderWithProviders(
      <LoadMore
        query={{
          data: { pages: [{ items: [1] }] },
          isError: true,
          isFetching: false,
          isFetchNextPageError: true,
          hasNextPage: true,
          fetchNextPage,
          refetch,
        }}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent(STRINGS.state.networkError);
    await userEvent.click(screen.getByRole('button', { name: STRINGS.cta.retry }));
    expect(fetchNextPage).toHaveBeenCalledTimes(1);
    expect(refetch).not.toHaveBeenCalled();

    rerender(
      <LoadMore
        query={{
          data: { pages: [{ items: [1] }] },
          isError: true,
          isFetching: false,
          isFetchNextPageError: false,
          hasNextPage: true,
          fetchNextPage,
          refetch,
        }}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: STRINGS.cta.retry }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });
});
