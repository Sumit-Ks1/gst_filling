'use client';

import React from 'react';
import { useAppStore } from '@/lib/store';

export default function ColumnSelector() {
  const { selectedColumns, toggleColumn } = useAppStore();

  return (
    <div className="bg-card rounded-lg p-6 border border-border">
      <h3 className="text-lg font-semibold mb-4">Select Output Columns</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {selectedColumns.map((column) => (
          <label
            key={column.key}
            className="flex items-center gap-2 p-3 rounded-md hover:bg-muted cursor-pointer transition-colors"
          >
            <input
              type="checkbox"
              checked={column.enabled}
              onChange={() => toggleColumn(column.key)}
              className="w-4 h-4 rounded border-border text-primary focus:ring-primary focus:ring-offset-0"
            />
            <span className="text-sm">{column.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
