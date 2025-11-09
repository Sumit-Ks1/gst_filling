'use client';

import React from 'react';
import { AlertCircle } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import FileUpload from '@/components/FileUpload';
import FileList from '@/components/FileList';
import ColumnSelector from '@/components/ColumnSelector';
import FormatSelector from '@/components/FormatSelector';
import ProcessButton from '@/components/ProcessButton';
import ResultsTable from '@/components/ResultsTable';
import InvoiceAnalysis from '@/components/InvoiceAnalysis';

export default function Home() {
  const { error, setError } = useAppStore();

  return (
    <div className="min-h-screen bg-background">
      {/* Dedication Banner */}
      <div className="bg-gradient-to-r from-primary/20 backdrop-blur-sm sticky top-0 z-50 via-secondary/20 to-primary/20 border-b border-primary/30 py-3">
        <h2 className="text-center text-xl font-bold bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent animate-pulse">
          For Tanmay Tharkula
        </h2>
      </div>

      {/* Header */}
      <header className="border-b border-border bg-card/50 ">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
              <span className="text-2xl font-bold text-primary-foreground">₹</span>
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                GST Smart Report Generator
              </h1>
              <p className="text-muted-foreground">
                Process multi-platform sales files and generate GST-ready reports
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Error Alert */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-semibold text-red-500 mb-1">Error</h4>
              <p className="text-sm text-red-300">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-500 hover:text-red-400"
            >
              ×
            </button>
          </div>
        )}

        {/* File Upload Section */}
        <section>
          <FileUpload />
        </section>

        {/* File List */}
        <section>
          <FileList />
        </section>

        {/* Invoice Analysis */}
        <section>
          <InvoiceAnalysis />
        </section>

        {/* Configuration Section */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ColumnSelector />
          <FormatSelector />
        </section>

        {/* Process Button */}
        <section className="flex justify-center">
          <ProcessButton />
        </section>

        {/* Results Section */}
        <section>
          <ResultsTable />
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-16 py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p className="text-sm">
            Built for GST compliance • Supports Amazon, Meesho, Flipkart
          </p>
          <p className="text-xs mt-2">
            Home State: Uttar Pradesh • Auto-applies CGST+SGST for intra-state, IGST for inter-state
          </p>
        </div>
      </footer>
    </div>
  );
}
