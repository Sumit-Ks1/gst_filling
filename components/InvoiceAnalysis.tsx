'use client';

import React from 'react';
import { CheckCircle2, XCircle, AlertCircle, ChevronDown, ChevronUp, Download } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { analyzeInvoices } from '@/lib/invoiceAnalyzer';
import { formatNumber } from '@/lib/utils';

export default function InvoiceAnalysis() {
  const { files } = useAppStore();
  const [showIncluded, setShowIncluded] = React.useState(true);
  const [showExcluded, setShowExcluded] = React.useState(true);

  if (files.length === 0) return null;

  // Combine all file data
  const allData = files.flatMap(f => f.data);
  const analysis = analyzeInvoices(allData);

  if (analysis.included.length === 0 && analysis.excluded.length === 0) {
    return null;
  }

  const handleExportAnalysis = () => {
    const content = `# Invoice Analysis Report
Generated: ${new Date().toLocaleDateString()}

## Summary
- Total Invoices Included: ${analysis.summary.totalIncluded}
- Total Invoices Excluded: ${analysis.summary.totalExcluded}
- Total Amount (Included): ₹${formatNumber(analysis.summary.totalAmount)}

## Invoices INCLUDED in Calculation (${analysis.included.length})
${analysis.included.map(inv => {
  const amountStr = inv.amount < 0 ? `-₹${formatNumber(Math.abs(inv.amount))} (Refund)` : `₹${formatNumber(inv.amount)}`;
  return `- ${inv.invoiceNumber} | ${inv.date} | ${inv.state} | ${inv.gstType} | ${amountStr}`;
}).join('\n')}

Invoice Range: ${analysis.included.map(inv => inv.invoiceNumber).join(', ')}

${analysis.included.some(inv => inv.amount < 0) ? '**Note:** Negative amounts indicate standalone refunds where the original shipment was from a previous period.\n' : ''}
## Invoices EXCLUDED from Calculation (${analysis.excluded.length})
${analysis.excluded.map(inv => `- ${inv.invoiceNumber} | ${inv.date} | ${inv.state || '-'} | ${inv.reason} | ${inv.creditNote || '-'} | ₹${inv.amount > 0 ? formatNumber(inv.amount) : '-'}`).join('\n')}

Invoice Range: ${analysis.excluded.map(inv => inv.invoiceNumber).join(', ')}
`;

    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Invoice_Analysis_Report_${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-card rounded-lg border border-border p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold mb-2">Invoice Analysis</h3>
          <p className="text-muted-foreground">
            Review which invoices are included or excluded from GST calculation
          </p>
        </div>
        <button
          onClick={handleExportAnalysis}
          className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-lg font-semibold hover:bg-secondary/90 transition-colors"
        >
          <Download className="w-4 h-4" />
          Export Report
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
            <h4 className="font-semibold text-green-500">Included</h4>
          </div>
          <p className="text-3xl font-bold">{analysis.summary.totalIncluded}</p>
          <p className="text-sm text-muted-foreground mt-1">
            Total: ₹{formatNumber(analysis.summary.totalAmount)}
          </p>
        </div>

        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <XCircle className="w-5 h-5 text-red-500" />
            <h4 className="font-semibold text-red-500">Excluded</h4>
          </div>
          <p className="text-3xl font-bold">{analysis.summary.totalExcluded}</p>
          <p className="text-sm text-muted-foreground mt-1">
            Refunded, Cancelled, or Previous Month
          </p>
        </div>

        <div className="bg-primary/10 border border-primary/30 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-5 h-5 text-primary" />
            <h4 className="font-semibold text-primary">Total Processed</h4>
          </div>
          <p className="text-3xl font-bold">
            {analysis.summary.totalIncluded + analysis.summary.totalExcluded}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Invoices analyzed
          </p>
        </div>
      </div>

      {/* Included Invoices */}
      <div className="border border-green-500/30 rounded-lg overflow-hidden">
        <button
          onClick={() => setShowIncluded(!showIncluded)}
          className="w-full bg-green-500/10 hover:bg-green-500/20 transition-colors px-4 py-3 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
            <h4 className="font-semibold text-green-500">
              Invoices Included in Calculation ({analysis.included.length})
            </h4>
          </div>
          {showIncluded ? (
            <ChevronUp className="w-5 h-5 text-green-500" />
          ) : (
            <ChevronDown className="w-5 h-5 text-green-500" />
          )}
        </button>

        {showIncluded && (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Invoice No.</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Date</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">State</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">GST Type</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold">Items</th>
                  <th className="px-4 py-3 text-right text-sm font-semibold">Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                {analysis.included.map((invoice, index) => (
                  <tr
                    key={invoice.invoiceNumber}
                    className={`border-t border-border ${
                      index % 2 === 0 ? 'bg-card' : 'bg-muted/30'
                    }`}
                  >
                    <td className="px-4 py-3 text-sm font-medium">{invoice.invoiceNumber}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{invoice.date}</td>
                    <td className="px-4 py-3 text-sm">{invoice.state}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className="px-2 py-1 rounded-md bg-primary/20 text-primary text-xs font-semibold">
                        {invoice.gstType}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-right">{invoice.itemCount}</td>
                    <td className={`px-4 py-3 text-sm text-right font-medium ${
                      invoice.amount < 0 ? 'text-red-400' : ''
                    }`}>
                      {invoice.amount < 0 ? '-' : ''}₹{formatNumber(Math.abs(invoice.amount))}
                      {invoice.amount < 0 && (
                        <span className="ml-2 text-xs text-red-400">(Refund)</span>
                      )}
                    </td>
                  </tr>
                ))}
                <tr className="border-t-2 border-green-500/50 bg-green-500/5">
                  <td colSpan={5} className="px-4 py-3 text-sm font-bold text-right">
                    Total Amount:
                  </td>
                  <td className="px-4 py-3 text-sm font-bold text-right text-green-500">
                    ₹{formatNumber(analysis.summary.totalAmount)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Excluded Invoices */}
      {analysis.excluded.length > 0 && (
        <div className="border border-red-500/30 rounded-lg overflow-hidden">
          <button
            onClick={() => setShowExcluded(!showExcluded)}
            className="w-full bg-red-500/10 hover:bg-red-500/20 transition-colors px-4 py-3 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <XCircle className="w-5 h-5 text-red-500" />
              <h4 className="font-semibold text-red-500">
                Invoices Excluded from Calculation ({analysis.excluded.length})
              </h4>
            </div>
            {showExcluded ? (
              <ChevronUp className="w-5 h-5 text-red-500" />
            ) : (
              <ChevronDown className="w-5 h-5 text-red-500" />
            )}
          </button>

          {showExcluded && (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Invoice No.</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Date</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">State</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Reason</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Credit Note</th>
                    <th className="px-4 py-3 text-right text-sm font-semibold">Amount (₹)</th>
                  </tr>
                </thead>
                <tbody>
                  {analysis.excluded.map((invoice, index) => (
                    <tr
                      key={`${invoice.invoiceNumber}-${index}`}
                      className={`border-t border-border ${
                        index % 2 === 0 ? 'bg-card' : 'bg-muted/30'
                      }`}
                    >
                      <td className="px-4 py-3 text-sm font-medium">{invoice.invoiceNumber}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{invoice.date}</td>
                      <td className="px-4 py-3 text-sm">{invoice.state || '-'}</td>
                      <td className="px-4 py-3 text-sm">
                        <span
                          className={`px-2 py-1 rounded-md text-xs font-semibold ${
                            invoice.reason === 'Refunded'
                              ? 'bg-orange-500/20 text-orange-500'
                              : invoice.reason === 'Cancelled'
                              ? 'bg-red-500/20 text-red-500'
                              : 'bg-yellow-500/20 text-yellow-500'
                          }`}
                        >
                          {invoice.reason}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {invoice.creditNote || '-'}
                        {invoice.refundDate && (
                          <span className="block text-xs mt-1">({invoice.refundDate})</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-right font-medium">
                        {invoice.amount > 0 ? formatNumber(invoice.amount) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Invoice Range Summary */}
      <div className="bg-muted/50 rounded-lg p-4 space-y-2">
        <h4 className="font-semibold mb-2">Invoice Range Summary</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground mb-1">Included Invoice Numbers:</p>
            <p className="font-mono text-xs bg-green-500/10 p-2 rounded border border-green-500/30">
              {analysis.included.map(inv => inv.invoiceNumber).join(', ')}
            </p>
            {analysis.included.some(inv => inv.amount < 0) && (
              <p className="text-xs text-red-400 mt-2">
                * Negative amounts indicate standalone refunds (original shipment from previous period)
              </p>
            )}
          </div>
          {analysis.excluded.length > 0 && (
            <div>
              <p className="text-muted-foreground mb-1">Excluded Invoice Numbers:</p>
              <p className="font-mono text-xs bg-red-500/10 p-2 rounded border border-red-500/30">
                {analysis.excluded.map(inv => inv.invoiceNumber).join(', ')}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
