'use client';

import React from 'react';
import { X, File } from 'lucide-react';
import { useAppStore } from '@/lib/store';

export default function FileList() {
  const { files, removeFile } = useAppStore();

  if (files.length === 0) return null;

  return (
    <div className="space-y-2">
      <h3 className="text-lg font-semibold mb-3">Uploaded Files ({files.length})</h3>
      <div className="space-y-2">
        {files.map((file) => (
          <div
            key={file.name}
            className="flex items-center justify-between p-3 bg-card rounded-lg border border-border"
          >
            <div className="flex items-center gap-3">
              <File className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium">{file.name}</p>
                <p className="text-sm text-muted-foreground">
                  {file.platform} • {file.data.length} records
                </p>
              </div>
            </div>
            <button
              onClick={() => removeFile(file.name)}
              className="p-2 hover:bg-muted rounded-md transition-colors"
              aria-label="Remove file"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
