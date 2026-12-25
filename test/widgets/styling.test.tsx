import { describe, expect, it } from 'vitest';
import { render, screen, renderHook } from '@testing-library/react';
import { QuotaPill, UtilizationBar, useInvalidateTokenSvc } from '../../src';
import { makeCreditVerdict, makeWrapper, TEST_CONFIG } from '../test-utils';

describe('BYOS styling architecture', () => {
  it('supports global config.appearance theme, variables, and slot classNames', () => {
    const Wrapper = makeWrapper({
      config: {
        ...TEST_CONFIG,
        appearance: {
          theme: 'dark',
          displayMode: 'both',
          variables: { '--tsui-accent': '#6366f1' },
          classNames: { root: 'host-global-root', cta: 'host-global-cta' },
        },
      },
    });

    const { container } = render(
      <Wrapper>
        <QuotaPill
          orgId="o1"
          balance={makeCreditVerdict({ spentCredits: '620', effectiveLimitCredits: '1000' })}
          creditsPerUsd={100}
          onTopUp={() => {}}
          classNames={{ title: 'local-title' }}
        />
      </Wrapper>,
    );

    const root = container.querySelector('[data-tsui-widget="quota-pill"]') as HTMLElement;
    expect(root).toBeInTheDocument();
    expect(root.getAttribute('data-tsui-theme')).toBe('dark');
    expect(root.className).toContain('host-global-root');
    expect(root.style.getPropertyValue('--tsui-accent')).toBe('#6366f1');

    const title = container.querySelector('[data-tsui-slot="title"]') as HTMLElement;
    expect(title.className).toContain('local-title');
    expect(title.textContent).toContain('$6.20');

    const cta = container.querySelector('[data-tsui-slot="cta"]') as HTMLElement;
    expect(cta.className).toContain('host-global-cta');
  });

  it('strips all default Tailwind visual classes in unstyled mode while keeping semantics', () => {
    const { container } = render(
      <UtilizationBar
        actualPercent={62}
        reservedPercent={6}
        projectedPercent={128}
        showProjection
        capMode="overage"
        unstyled
        className="custom-root"
        classNames={{ actual: 'custom-actual', projected: 'custom-projected' }}
      />,
    );

    const root = container.querySelector('[data-tsui-widget="utilization-bar"]') as HTMLElement;
    expect(root.getAttribute('data-tsui-unstyled')).toBe('true');
    expect(root.className).toBe('custom-root');

    const actual = container.querySelector('[data-tsui-slot="actual"]') as HTMLElement;
    expect(actual.className).toBe('custom-actual');
    expect(actual.style.width).not.toBe('');

    const bar = screen.getByRole('progressbar');
    expect(bar.getAttribute('aria-valuetext')).toContain('62% used');
    expect(bar.getAttribute('aria-valuetext')).toContain('overage');
  });

  it('supports unlimited and Day-1 zero-usage states cleanly', () => {
    const { rerender } = render(<UtilizationBar actualPercent={0} unlimited />);
    expect(screen.getByText('∞')).toBeInTheDocument();

    rerender(<UtilizationBar actualPercent={0} showProjection insufficientProjectionData />);
    expect(screen.getByText(/Projection available after 24h/)).toBeInTheDocument();
  });

  it('exposes useInvalidateTokenSvc helpers', async () => {
    const Wrapper = makeWrapper();
    const { result } = renderHook(() => useInvalidateTokenSvc(), { wrapper: Wrapper });
    await expect(result.current.invalidateAll()).resolves.toBeUndefined();
    await expect(result.current.invalidateOrg('o1')).resolves.toBeDefined();
    await expect(result.current.invalidateAdmin()).resolves.toBeUndefined();
    await expect(result.current.invalidateCatalog()).resolves.toBeDefined();
  });
});
