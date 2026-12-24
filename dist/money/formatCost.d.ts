import { FormatMoneyArgs } from './formatMoney';
/** The cost of a usage event. It is null while its model has no price: that is not 0. */
export declare function formatCost({ cents, ...rest }: Omit<FormatMoneyArgs, 'cents'> & {
    cents: FormatMoneyArgs['cents'] | null;
}): string;
//# sourceMappingURL=formatCost.d.ts.map