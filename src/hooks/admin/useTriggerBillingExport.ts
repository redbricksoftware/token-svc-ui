import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTokenSvc } from '../../provider/tokenSvcContext';
import { cacheKeys } from '../cacheKeys';
import type { TriggerBillingExportDTO, BillingExportRunRowDTO } from '../../types';

export function useTriggerBillingExport(orgId: string) {
  const { http, routes } = useTokenSvc();
  const qc = useQueryClient();
  return useMutation<BillingExportRunRowDTO, unknown, TriggerBillingExportDTO>({
    mutationFn: async (input) => {
      if (!orgId) throw new Error('useTriggerBillingExport: orgId cannot be empty');
      // svc's proxy route reads period from the query string (@Query('period'), no
      // @Body()) and 400s if it's absent — it must NOT be sent as a JSON body.
      return (
        await http.post<BillingExportRunRowDTO>(routes.adminOrgTriggerBillingExport(orgId), undefined, {
          params: { period: input.period },
        })
      ).data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: cacheKeys.admin.billingExports }),
  });
}
