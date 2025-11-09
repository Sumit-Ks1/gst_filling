'use client';

import React from 'react';
import { useAppStore } from '@/lib/store';
import { ExportFormat } from '@/lib/types';

export default function FormatSelector() {
  const { exportFormat, setExportFormat } = useAppStore();

  const formats: { value: ExportFormat; label: string }[] = [
    { value: 'json', label: 'JSON' },
    { value: 'csv', label: 'CSV' },
    { value: 'excel', label: 'Excel' },
  ];

  return (
    <div className="bg-card rounded-lg p-6 border border-border">
      <h3 className="text-lg font-semibold mb-4">Export Format</h3>
      <div className="flex gap-4">
        {formats.map((format) => (
          <label
            key={format.value}
            className="flex items-center gap-2 p-3 rounded-md hover:bg-muted cursor-pointer transition-colors"
          >
            <input
              type="radio"
              name="format"
              value={format.value}
              checked={exportFormat === format.value}
              onChange={() => setExportFormat(format.value)}
              className="w-4 h-4 border-border text-primary focus:ring-primary focus:ring-offset-0"
            />
            <span className="font-medium">{format.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
