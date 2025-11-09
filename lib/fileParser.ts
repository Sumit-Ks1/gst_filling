import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { RawTransaction, FileData } from './types';

export async function parseCSV(file: File): Promise<RawTransaction[]> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        resolve(results.data as RawTransaction[]);
      },
      error: (error) => {
        reject(error);
      },
    });
  });
}

export async function parseExcel(file: File): Promise<RawTransaction[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet, { raw: false });
        resolve(jsonData as RawTransaction[]);
      } catch (error) {
        reject(error);
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };
    
    reader.readAsArrayBuffer(file);
  });
}

export async function parseFile(file: File): Promise<FileData> {
  const extension = file.name.split('.').pop()?.toLowerCase();
  let data: RawTransaction[] = [];
  
  if (extension === 'csv') {
    data = await parseCSV(file);
  } else if (extension === 'xlsx' || extension === 'xls') {
    data = await parseExcel(file);
  } else {
    throw new Error('Unsupported file format. Please upload CSV or Excel files.');
  }
  
  // Detect platform
  const platform = detectPlatform(file.name, data);
  
  return {
    name: file.name,
    data,
    platform,
  };
}

function detectPlatform(filename: string, data: RawTransaction[]): 'Amazon' | 'Meesho' | 'Flipkart' | 'Unknown' {
  const lowerFilename = filename.toLowerCase();
  
  if (lowerFilename.includes('mtr') || lowerFilename.includes('amazon')) {
    return 'Amazon';
  }
  
  if (lowerFilename.includes('meesho')) {
    return 'Meesho';
  }
  
  if (lowerFilename.includes('flipkart')) {
    return 'Flipkart';
  }
  
  // Try to detect from column names
  if (data.length > 0) {
    const firstRow = data[0];
    const columns = Object.keys(firstRow);
    
    if (columns.some(col => col.includes('Seller Gstin') || col.includes('Invoice Number'))) {
      return 'Amazon';
    }
  }
  
  return 'Unknown';
}

export function normalizeHeaders(data: RawTransaction[]): RawTransaction[] {
  // This function can be extended to normalize different platform headers
  // For now, we assume Amazon format as base
  return data;
}
