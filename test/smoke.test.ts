import { describe, it, expect } from 'vitest';
import { tokenSvcUiVersion } from '../src/index';
import pkg from '../package.json';

describe('token-svc-ui smoke', () => {
  it('module loads', () => {
    expect(tokenSvcUiVersion).toBe(pkg.version);
  });
});
