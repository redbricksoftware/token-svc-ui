import { AxiosInstance } from 'axios';
import { TokenSvcConfig } from './config';
import { TokenSvcRoutes } from './routes';
export interface TokenSvcContextValue {
    config: TokenSvcConfig;
    http: AxiosInstance;
    routes: TokenSvcRoutes;
}
export declare const TokenSvcContext: import('react').Context<TokenSvcContextValue | null>;
export declare function useTokenSvc(): TokenSvcContextValue;
//# sourceMappingURL=tokenSvcContext.d.ts.map