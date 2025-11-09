'use client';

import React from 'react';
import { Download } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { exportToJSON, exportToCSV, exportToExcel, downloadFile } from '@/lib/exportUtils';
import { formatNumber } from '@/lib/utils';

export default function ResultsTable() {
  const { results, selectedColumns, exportFormat } = useAppStore();
  const [sortKey, setSortKey] = React.useState<string>('state');
  const [sortOrder, setSortOrder] = React.useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = React.useState(1);
  const itemsPerPage = 10;

  if (results.length === 0) return null;

  const enabledColumns = selectedColumns.filter(col => col.enabled);

  // Sorting
  const sortedResults = [...results].sort((a, b) => {
    const aValue = (a as any)[sortKey];
    const bValue = (b as any)[sortKey];
    
    if (typeof aValue === 'string') {
      return sortOrder === 'asc' 
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }
    
    return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
  });

  // Pagination
  const totalPages = Math.ceil(sortedResults.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedResults = sortedResults.slice(startIndex, startIndex + itemsPerPage);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const handleDownload = () => {
    const timestamp = new Date().toISOString().split('T')[0];
    
    switch (exportFormat) {
      case 'json':
        const jsonData = exportToJSON(sortedResults, selectedColumns);
        downloadFile(jsonData, `GST_Report_${timestamp}.json`, 'application/json');
        break;
      
      case 'csv':
        const csvData = exportToCSV(sortedResults, selectedColumns);
        downloadFile(csvData, `GST_Report_${timestamp}.csv`, 'text/csv');
        break;
      
      case 'excel':
        const excelData = exportToExcel(sortedResults, selectedColumns);
        downloadFile(excelData, `GST_Report_${timestamp}.xlsx`, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        break;
    }
  };

  const formatValue = (value: any, key: string) => {
    if (typeof value === 'number') {
      if (key.includes('Rate') || key.includes('percentage')) {
        return formatNumber(value);
      }
      return formatNumber(value, 2);
    }
    return value;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold">
          Processed Records ({results.length})
        </h3>
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 px-6 py-3 bg-secondary text-secondary-foreground rounded-lg font-semibold hover:bg-secondary/90 transition-colors"
        >
          <Download className="w-5 h-5" />
          Download {exportFormat.toUpperCase()}
        </button>
      </div>

      <div className="bg-card rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                {enabledColumns.map((column) => (
                  <th
                    key={column.key}
                    onClick={() => handleSort(column.key)}
                    className="px-4 py-3 text-left text-sm font-semibold cursor-pointer hover:bg-muted-foreground/10 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      {column.label}
                      {sortKey === column.key && (
                        <span>{sortOrder === 'asc' ? '↑' : '↓'}</span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paginatedResults.map((row, index) => (
                <tr
                  key={index}
                  className="border-t border-border hover:bg-muted/50 transition-colors"
                >
                  {enabledColumns.map((column) => (
                    <td key={column.key} className="px-4 py-3 text-sm">
                      {formatValue((row as any)[column.key], column.key)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, results.length)} of {results.length} records
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 rounded-md bg-muted hover:bg-muted-foreground/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              <span className="px-4 py-2">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 rounded-md bg-muted hover:bg-muted-foreground/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
