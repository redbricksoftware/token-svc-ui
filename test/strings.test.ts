import { describe, it, expect, afterEach } from 'vitest';
import { STRINGS, applyStringsOverride } from '../src/strings';
import type { Strings, StringsOverride } from '../src/strings';

describe('applyStringsOverride', () => {
  afterEach(() => {
    // Every other test in the suite relies on STRINGS holding the defaults.
    applyStringsOverride(undefined);
  });

  it('overrides only the supplied leaves, leaving the rest of the namespace at default', () => {
    applyStringsOverride({ cta: { save: 'Enregistrer' } });
    expect(STRINGS.cta.save).toBe('Enregistrer');
    expect(STRINGS.cta.cancel).toBe('Cancel');
  });

  it('leaves untouched namespaces at default', () => {
    applyStringsOverride({ cta: { save: 'Enregistrer' } });
    expect(STRINGS.nav.organizations).toBe('Organizations');
  });

  it('preserves function-valued leaves when overriding a sibling in the same namespace', () => {
    applyStringsOverride({ credits: { canProceed: 'Dans votre solde' } });
    expect(STRINGS.credits.canProceed).toBe('Dans votre solde');
    expect(STRINGS.credits.blocked('DAY')).toBe('Daily credit limit reached');
  });

  it('allows a function leaf to be overridden with a different implementation', () => {
    applyStringsOverride({ credits: { blocked: (w: 'DAY' | 'WEEK' | 'PERIOD' | null) => `FR:${w ?? 'none'}` } });
    expect(STRINGS.credits.blocked('DAY')).toBe('FR:DAY');
  });

  it('resets a previously-overridden field back to default when re-applied without it', () => {
    applyStringsOverride({ cta: { save: 'Enregistrer' } });
    expect(STRINGS.cta.save).toBe('Enregistrer');
    applyStringsOverride({ cta: { cancel: 'Annuler' } });
    expect(STRINGS.cta.save).toBe('Save');
    expect(STRINGS.cta.cancel).toBe('Annuler');
  });

  it('resets everything to defaults when called with undefined', () => {
    applyStringsOverride({ cta: { save: 'Enregistrer' }, nav: { system: 'Système' } });
    applyStringsOverride(undefined);
    expect(STRINGS.cta.save).toBe('Save');
    expect(STRINGS.nav.system).toBe('System');
  });
});

/** Reads a leaf out of a namespace without going through the static types. */
function readLeaf(ns: keyof Strings, key: string): unknown {
  return (STRINGS[ns] as Record<string, unknown>)[key];
}

/** The first string-valued leaf of a namespace — the one each case overrides. */
function firstStringLeaf(ns: keyof Strings): { key: string; value: string } {
  for (const [key, value] of Object.entries(STRINGS[ns] as Record<string, unknown>)) {
    if (typeof value === 'string') return { key, value };
  }
  throw new Error(`namespace "${ns}" has no string-valued leaf to exercise`);
}

/**
 * Every namespace, not just the three the hand-written cases above happen to
 * touch. A namespace that `applyStringsOverride` fails to merge swallows the
 * host's copy silently and forever, so the cover has to be driven off the
 * table itself rather than a list someone remembers to extend.
 */
describe('applyStringsOverride — every namespace', () => {
  const namespaceNames = Object.keys(STRINGS) as (keyof Strings)[];

  /**
   * The namespaces the library ships today. The cases below are generated from
   * `STRINGS` so a NEW namespace is covered without editing this file, but that
   * makes the table under test its own witness: a namespace dropped from the
   * build would quietly stop generating a case. This list is the independent
   * half — a namespace that disappears fails here by name.
   */
  const shippedNamespaces: (keyof Strings)[] = [
    'cta', 'state', 'credits', 'apiKey', 'errors', 'nav', 'fields',
    'money', 'placeholders', 'usage', 'catalog', 'billing', 'system', 'wizard',
  ];

  afterEach(() => {
    applyStringsOverride(undefined);
  });

  it('enumerates the whole table (guards the cases below from passing vacuously)', () => {
    expect(namespaceNames).toEqual(expect.arrayContaining(shippedNamespaces));
  });

  it.each(namespaceNames)('applies a host override to "%s" and resets it', (ns) => {
    const { key, value: defaultValue } = firstStringLeaf(ns);
    const custom = `__host_override__${ns}.${key}`;

    applyStringsOverride({ [ns]: { [key]: custom } } as StringsOverride);
    expect(readLeaf(ns, key)).toBe(custom);

    applyStringsOverride(undefined);
    expect(readLeaf(ns, key)).toBe(defaultValue);
  });
});
