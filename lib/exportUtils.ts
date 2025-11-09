import * as XLSX from 'xlsx';
import { GroupedResult, OutputColumn } from './types';

export function exportToJSON(data: GroupedResult[], selectedColumns: OutputColumn[]): string {
  const filteredData = data.map(row => {
    const filtered: any = {};
    selectedColumns.forEach(col => {
      if (col.enabled) {
        filtered[col.label] = (row as any)[col.key];
      }
    });
    return filtered;
  });
  
  return JSON.stringify(filteredData, null, 2);
}

export function exportToCSV(data: GroupedResult[], selectedColumns: OutputColumn[]): string {
  const headers = selectedColumns.filter(col => col.enabled).map(col => col.label);
  const rows = data.map(row => {
    return selectedColumns
      .filter(col => col.enabled)
      .map(col => {
        const value = (row as any)[col.key];
        // Escape commas and quotes for CSV
        if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value ?? '';
      });
  });
  
  return [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\n');
}

export function exportToExcel(data: GroupedResult[], selectedColumns: OutputColumn[]): ArrayBuffer {
  const filteredData = data.map(row => {
    const filtered: any = {};
    selectedColumns.forEach(col => {
      if (col.enabled) {
        filtered[col.label] = (row as any)[col.key];
      }
    });
    return filtered;
  });
  
  const worksheet = XLSX.utils.json_to_sheet(filteredData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'GST Report');
  
  return XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
}

export function downloadFile(content: string | ArrayBuffer, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
