import { SavedWizardSetup } from './savedSetups';
export interface SavedSetupsPanelProps {
    setups: SavedWizardSetup[];
    onLoad: (setup: SavedWizardSetup) => void;
    onDelete: (id: string) => void;
    onClose: () => void;
}
export declare function SavedSetupsPanel({ setups, onLoad, onDelete, onClose, }: SavedSetupsPanelProps): import('react').JSX.Element;
//# sourceMappingURL=SavedSetupsPanel.d.ts.map