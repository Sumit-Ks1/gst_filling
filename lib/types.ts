export interface RawTransaction {
  'Transaction Type': string;
  'Invoice Number': string;
  'Invoice Date': string;
  'Ship To State': string;
  'Tax Exclusive Gross': string;
  'Cgst Rate': string;
  'Sgst Rate': string;
  'Igst Rate': string;
  'Utgst Rate': string;
  'Cgst Tax': string;
  'Sgst Tax': string;
  'Igst Tax': string;
  'Utgst Tax': string;
  'Credit Note No': string;
  'Credit Note Date': string;
  [key: string]: string;
}

export interface ProcessedTransaction {
  state: string;
  gstType: 'CGST+SGST' | 'IGST' | 'UTGST';
  gstRate: number;
  taxExclusiveGross: number;
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  utgstRate: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  utgstAmount: number;
}

export interface GroupedResult {
  state: string;
  gstType: string;
  gstRate: number;
  totalTaxableValue: number;
  totalGSTAmount: number;
  totalValueAfterGST: number;
  cgstRate: number;
  sgstRate: number;
  igstRate: number;
  utgstRate: number;
  integratedTax: number;
  centralTax: number;
  stateUTTax: number;
  cess: number;
  applicablePercentage: number;
}

export interface OutputColumn {
  key: keyof GroupedResult | string;
  label: string;
  enabled: boolean;
}

export type ExportFormat = 'json' | 'csv' | 'excel';

export interface FileData {
  name: string;
  data: RawTransaction[];
  platform: 'Amazon' | 'Meesho' | 'Flipkart' | 'Unknown';
}
