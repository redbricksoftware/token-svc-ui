import { STRINGS } from '../../strings';
import { Card } from './ui/Card';

export interface NotAuthorizedProps {
  missingPermission?: string;
  className?: string;
}

export function NotAuthorized({ missingPermission, className }: NotAuthorizedProps) {
  return (
    <Card className={className}>
      <p className="text-sm text-zinc-700">{STRINGS.state.notAuthorized}</p>
      {missingPermission && (
        <p className="mt-1 text-xs text-zinc-500">{STRINGS.errors.missingPermission(missingPermission)}</p>
      )}
    </Card>
  );
}
