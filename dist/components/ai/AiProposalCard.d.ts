import { AiProposalDTO } from '../../types/ai';
export interface AiProposalCardProps {
    proposal: AiProposalDTO;
    onResolved?: (status: 'executed' | 'cancelled', result?: unknown) => void;
    className?: string;
}
export declare function AiProposalCard({ proposal, onResolved, className }: AiProposalCardProps): import('react').JSX.Element;
//# sourceMappingURL=AiProposalCard.d.ts.map