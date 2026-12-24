import { describe, it, expect } from 'vitest';
import { cn } from '../../src/components/shared/ui/cn';

describe('cn helper', () => {
  it('drops falsy values', () => {
    const cond = false as boolean;
    expect(cn('a', cond && 'b', 'c')).toBe('a c');
  });

  it('drops undefined and null values', () => {
    expect(cn('x', undefined, null, 'y')).toBe('x y');
  });

  it('tailwind-merge deduplicates conflicting classes (last wins)', () => {
    // px-2 vs px-4 — tailwind-merge should keep only the last
    expect(cn('px-2', 'px-4')).toBe('px-4');
  });

  it('merges non-conflicting classes verbatim', () => {
    expect(cn('flex', 'items-center', 'gap-2')).toBe('flex items-center gap-2');
  });

  it('supports clsx object syntax', () => {
    expect(cn({ 'text-red-700': true, 'font-bold': false })).toBe('text-red-700');
  });

  it('supports clsx array syntax', () => {
    expect(cn(['a', 'b'], 'c')).toBe('a b c');
  });

  it('returns an empty string when all inputs are falsy', () => {
    const nope = false as boolean;
    expect(cn(nope && 'a', undefined)).toBe('');
  });

  it('tailwind-merge handles text-size conflicts', () => {
    expect(cn('text-sm', 'text-lg')).toBe('text-lg');
  });
});
