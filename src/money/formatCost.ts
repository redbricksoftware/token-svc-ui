import { STRINGS } from '../strings';
import { formatMoney, type FormatMoneyArgs } from './formatMoney';

/** The cost of a usage event. It is null while its model has no price: that is not 0. */
export function formatCost({ cents, ...rest }: Omit<FormatMoneyArgs, 'cents'> & { cents: FormatMoneyArgs['cents'] | null }): string {
  return cents === null ? STRINGS.usage.costUnknown : formatMoney({ cents, ...rest });
}
