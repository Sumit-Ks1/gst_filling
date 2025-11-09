'use client';

import React from 'react';
import { Play, Loader2 } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { processFiles } from '@/lib/gstProcessor';

export default function ProcessButton() {
  const { files, setResults, isProcessing, setIsProcessing, setError } = useAppStore();

  const handleProcess = async () => {
    if (files.length === 0) {
      setError('Please upload at least one file');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // Combine all file data
      const allData = files.flatMap(f => f.data);
      
      // Process the data
      const results = processFiles(allData);
      
      setResults(results);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to process files');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <button
      onClick={handleProcess}
      disabled={isProcessing || files.length === 0}
      className="w-full md:w-auto px-8 py-4 bg-primary text-primary-foreground rounded-lg font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary/90 transition-all animate-glow flex items-center justify-center gap-3"
    >
      {isProcessing ? (
        <>
          <Loader2 className="w-6 h-6 animate-spin" />
          Processing...
        </>
      ) : (
        <>
          <Play className="w-6 h-6" />
          Process Data
        </>
      )}
    </button>
  );
}
