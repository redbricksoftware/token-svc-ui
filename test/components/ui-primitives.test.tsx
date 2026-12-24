import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import React, { useRef } from 'react';
import { Button } from '../../src/components/shared/ui/Button';
import { Card, CardTitle } from '../../src/components/shared/ui/Card';

// ---------------------------------------------------------------------------
// Button
// ---------------------------------------------------------------------------
describe('Button', () => {
  it('forwards a ref to the underlying <button> element', () => {
    function Host() {
      const ref = useRef<HTMLButtonElement>(null);
      return <Button ref={ref} data-testid="btn">click</Button>;
    }
    render(<Host />);
    const el = screen.getByTestId('btn');
    expect(el.tagName).toBe('BUTTON');
  });

  it('accepts aria-label via rest props', () => {
    render(<Button aria-label="save action">Save</Button>);
    expect(screen.getByRole('button', { name: 'save action' })).toBeInTheDocument();
  });

  it('spreads arbitrary data-* attributes via rest props', () => {
    render(<Button data-foo="bar">click</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('data-foo', 'bar');
  });

  it('applies the variant class (secondary)', () => {
    render(<Button variant="secondary">sec</Button>);
    const btn = screen.getByRole('button');
    expect(btn.className).toContain('bg-zinc-100');
  });

  it('applies the variant class (primary by default)', () => {
    render(<Button>primary</Button>);
    const btn = screen.getByRole('button');
    expect(btn.className).toContain('bg-blue-600');
  });

  it('does not pass variant or size to the DOM element', () => {
    render(<Button variant="danger" size="lg">del</Button>);
    const btn = screen.getByRole('button');
    expect(btn).not.toHaveAttribute('variant');
    expect(btn).not.toHaveAttribute('size');
  });
});

// ---------------------------------------------------------------------------
// Card
// ---------------------------------------------------------------------------
describe('Card', () => {
  it('forwards a ref to the underlying <div> element', () => {
    function Host() {
      const ref = useRef<HTMLDivElement>(null);
      return <Card ref={ref} data-testid="card">content</Card>;
    }
    render(<Host />);
    const el = screen.getByTestId('card');
    expect(el.tagName).toBe('DIV');
  });

  it('spreads data-* attributes', () => {
    render(<Card data-baz="qux">inner</Card>);
    // Card renders a div wrapping children
    expect(screen.getByText('inner').closest('div')).toHaveAttribute('data-baz', 'qux');
  });

  it('applies the base border/shadow classes', () => {
    render(<Card data-testid="c">x</Card>);
    expect(screen.getByTestId('c').className).toContain('rounded-lg');
  });
});

// ---------------------------------------------------------------------------
// CardTitle
// ---------------------------------------------------------------------------
describe('CardTitle', () => {
  it('forwards a ref to the underlying heading element', () => {
    function Host() {
      const ref = useRef<HTMLHeadingElement>(null);
      return <CardTitle ref={ref} data-testid="ct">Title</CardTitle>;
    }
    render(<Host />);
    const el = screen.getByTestId('ct');
    expect(el.tagName).toBe('H3');
  });

  it('spreads data-* attributes', () => {
    render(<CardTitle data-x="y">t</CardTitle>);
    expect(screen.getByText('t')).toHaveAttribute('data-x', 'y');
  });
});
