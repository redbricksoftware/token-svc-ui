import React, { useEffect, useRef, useState } from 'react';
import { useOrgApiKeys } from '../../../../../hooks/admin/useOrgApiKeys';
import { useCreateOrgApiKey } from '../../../../../hooks/admin/useCreateOrgApiKey';
import { useRevokeOrgApiKey } from '../../../../../hooks/admin/useRevokeOrgApiKey';
import { Card, CardTitle } from '../../../../shared/ui/Card';
import { Button } from '../../../../shared/ui/Button';
import { STRINGS } from '../../../../../strings';
import { parseTokenSvcError } from '../../../../../errors/parseTokenSvcError';
import type { OrgApiKeyIssuedDTO } from '../../../../../types';

export function KeysSubTab({ orgId }: { orgId: string }) {
  const keys = useOrgApiKeys(orgId);
  const create = useCreateOrgApiKey(orgId);
  const revoke = useRevokeOrgApiKey(orgId);
  const [name, setName] = useState('');
  const [issued, setIssued] = useState<OrgApiKeyIssuedDTO | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reset the transient "Copied" affordance after a short delay; clear the
  // pending timer on unmount (or before re-arming) so we never setState after
  // unmount.
  useEffect(() => {
    if (!copied) return;
    copiedTimerRef.current = setTimeout(() => setCopied(false), 1500);
    return () => {
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    };
  }, [copied]);

  const handleCopy = async () => {
    if (!issued) return;
    setCopyError(null);
    try {
      // Write the full plaintext key — NOT keyPrefix (12-char prefix only).
      await navigator.clipboard.writeText(issued.plaintext);
      setCopied(true);
    } catch {
      // Never log/persist the plaintext, even on failure.
      setCopyError(STRINGS.state.copyFailed);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreateError(null);
    try {
      const k = await create.mutateAsync({ name: name.trim() });
      setIssued(k);
      setCopied(false);
      setCopyError(null);
      setName('');
    } catch (err) {
      setCreateError(parseTokenSvcError(err).message || STRINGS.state.couldntSave);
    }
  };

  return (
    <Card>
      <CardTitle>{STRINGS.nav.keys}</CardTitle>
      {issued && (
        <div className="mb-4 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm">
          <div className="mb-1 font-semibold">{STRINGS.apiKey.plaintextOnce}</div>
          <code className="break-all">{issued.plaintext}</code>
          <div className="mt-2 flex gap-2">
            <Button size="sm" variant="secondary" onClick={handleCopy}>
              {copied ? STRINGS.cta.copied : STRINGS.cta.copy}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setIssued(null)}>
              {STRINGS.cta.done}
            </Button>
          </div>
          {copyError && (
            <p role="alert" className="mt-2 text-sm text-red-700">{copyError}</p>
          )}
        </div>
      )}
      <form className="mb-4 flex gap-2" onSubmit={handleCreate}>
        <label className="sr-only" htmlFor="key-label-input">{STRINGS.fields.keyLabel}</label>
        <input
          id="key-label-input"
          aria-label={STRINGS.fields.keyLabel}
          className="h-9 flex-1 rounded-md border border-zinc-300 px-3 text-sm"
          placeholder={STRINGS.placeholders.keyLabel}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Button type="submit" disabled={create.isPending || !name.trim()}>
          {STRINGS.cta.issueKey}
        </Button>
      </form>
      {createError && (
        <p role="alert" className="mb-3 text-sm text-red-700">{createError}</p>
      )}
      {revoke.isError && (
        <p role="alert" className="mb-3 text-sm text-red-700">
          {STRINGS.state.couldntRevoke} {revoke.variables.name}. {parseTokenSvcError(revoke.error).message}
        </p>
      )}
      {keys.isPending && (
        <p className="text-sm text-zinc-500">{STRINGS.state.loading}</p>
      )}
      {keys.isError && (
        <p className="text-sm text-red-700" role="alert">{STRINGS.state.networkError}</p>
      )}
      {keys.data && keys.data.items.length === 0 && (
        <p className="text-sm text-zinc-500">{STRINGS.state.empty}</p>
      )}
      {keys.data && keys.data.items.length > 0 && (
        <ul className="divide-y divide-zinc-200">
          {keys.data.items.map((k) => (
            <li key={k.id} className="flex items-center justify-between py-2 text-sm">
              <span>
                <code className="text-xs">{k.keyPrefix}</code> · {k.name} · {k.scope}
                {k.revokedAt && <span className="ml-2 text-zinc-500">{STRINGS.state.revoked}</span>}
              </span>
              {!k.revokedAt && (
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => revoke.mutate({ keyId: k.id, name: k.name })}
                  disabled={revoke.isPending}
                >
                  {STRINGS.cta.revoke}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
