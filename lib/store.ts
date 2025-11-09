import { create } from 'zustand';
import { FileData, GroupedResult, OutputColumn, ExportFormat } from './types';

export const DEFAULT_COLUMNS: OutputColumn[] = [
  { key: 'state', label: 'Place of Supply (Name of State)', enabled: true },
  { key: 'gstRate', label: 'Rate (%)', enabled: true },
  { key: 'totalTaxableValue', label: 'Total Taxable Value', enabled: true },
  { key: 'integratedTax', label: 'Integrated tax (₹)', enabled: true },
  { key: 'centralTax', label: 'Central tax (₹)', enabled: true },
  { key: 'stateUTTax', label: 'State/UT Tax (₹)', enabled: true },
  { key: 'cess', label: 'Cess (₹)', enabled: true },
  { key: 'applicablePercentage', label: 'Applicable percentage(%)', enabled: false },
  { key: 'totalGSTAmount', label: 'Total GST Amount', enabled: true },
  { key: 'totalValueAfterGST', label: 'Total Value After GST', enabled: true },
];

interface AppState {
  files: FileData[];
  results: GroupedResult[];
  selectedColumns: OutputColumn[];
  exportFormat: ExportFormat;
  isProcessing: boolean;
  error: string | null;
  
  setFiles: (files: FileData[]) => void;
  addFiles: (files: FileData[]) => void;
  removeFile: (filename: string) => void;
  setResults: (results: GroupedResult[]) => void;
  toggleColumn: (columnKey: string) => void;
  setExportFormat: (format: ExportFormat) => void;
  setIsProcessing: (isProcessing: boolean) => void;
  setError: (error: string | null) => void;
  resetState: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  files: [],
  results: [],
  selectedColumns: DEFAULT_COLUMNS,
  exportFormat: 'excel',
  isProcessing: false,
  error: null,
  
  setFiles: (files) => set({ files }),
  
  addFiles: (newFiles) => set((state) => ({
    files: [...state.files, ...newFiles]
  })),
  
  removeFile: (filename) => set((state) => ({
    files: state.files.filter(f => f.name !== filename)
  })),
  
  setResults: (results) => set({ results }),
  
  toggleColumn: (columnKey) => set((state) => ({
    selectedColumns: state.selectedColumns.map(col =>
      col.key === columnKey ? { ...col, enabled: !col.enabled } : col
    )
  })),
  
  setExportFormat: (format) => set({ exportFormat: format }),
  
  setIsProcessing: (isProcessing) => set({ isProcessing }),
  
  setError: (error) => set({ error }),
  
  resetState: () => set({
    files: [],
    results: [],
    selectedColumns: DEFAULT_COLUMNS,
    exportFormat: 'excel',
    isProcessing: false,
    error: null,
  }),
}));
