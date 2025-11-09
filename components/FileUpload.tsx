'use client';

import React, { useCallback } from 'react';
import { Upload } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { parseFile } from '@/lib/fileParser';

export default function FileUpload() {
  const { addFiles, setError } = useAppStore();
  const [isDragging, setIsDragging] = React.useState(false);

  const handleFiles = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setError(null);
    const parsedFiles = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const parsed = await parseFile(file);
        parsedFiles.push(parsed);
      }
      addFiles(parsedFiles);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to parse files');
    }
  }, [addFiles, setError]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
  }, [handleFiles]);

  return (
    <div
      className={`border-2 border-dashed rounded-lg p-12 text-center transition-all ${
        isDragging
          ? 'border-primary bg-primary/10'
          : 'border-muted hover:border-primary/50'
      }`}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
    >
      <Upload className="w-16 h-16 mx-auto mb-4 text-primary" />
      <h3 className="text-xl font-semibold mb-2">Upload Sales Files</h3>
      <p className="text-muted-foreground mb-4">
        Drag & drop your CSV or Excel files here, or click to browse
      </p>
      <input
        type="file"
        multiple
        accept=".csv,.xlsx,.xls"
        onChange={handleInputChange}
        className="hidden"
        id="file-upload"
      />
      <label
        htmlFor="file-upload"
        className="inline-block px-6 py-3 bg-primary text-primary-foreground rounded-md cursor-pointer hover:bg-primary/90 transition-colors font-medium"
      >
        Select Files
      </label>
      <p className="text-sm text-muted-foreground mt-3">
        Supports: Amazon, Meesho, Flipkart (CSV/Excel)
      </p>
    </div>
  );
}
