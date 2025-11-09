import { RawTransaction } from './types';

export interface InvoiceAnalysis {
  included: InvoiceInfo[];
  excluded: ExcludedInvoiceInfo[];
  summary: {
    totalIncluded: number;
    totalExcluded: number;
    totalAmount: number;
  };
}

export interface InvoiceInfo {
  invoiceNumber: string;
  date: string;
  state: string;
  amount: number;
  gstType: string;
  itemCount: number;
}

export interface ExcludedInvoiceInfo {
  invoiceNumber: string;
  date: string;
  state: string;
  amount: number;
  reason: 'Refunded' | 'Cancelled' | 'Previous Month' | 'Standalone Refund';
  creditNote?: string;
  refundDate?: string;
}

export function analyzeInvoices(data: RawTransaction[]): InvoiceAnalysis {
  // Step 1: Identify all refund invoice numbers and shipment invoice numbers
  const refundInvoices = new Set<string>();
  const shipmentInvoices = new Set<string>();
  const refundDetails = new Map<string, { creditNote: string; refundDate: string; amount: number; state: string; date: string }>();
  
  data.forEach(row => {
    const transactionType = row['Transaction Type']?.trim();
    const invoiceNumber = row['Invoice Number']?.trim();
    const creditNote = row['Credit Note No']?.trim();
    const creditDate = row['Credit Note Date']?.trim();
    
    if (transactionType === 'Refund' && invoiceNumber) {
      refundInvoices.add(invoiceNumber);
      const taxExclusiveGross = parseFloat(row['Tax Exclusive Gross'] || '0');
      const state = row['Ship To State']?.trim() || '';
      const invoiceDate = row['Invoice Date']?.trim() || '';
      
      if (creditNote) {
        refundDetails.set(invoiceNumber, {
          creditNote,
          refundDate: creditDate || '',
          amount: Math.abs(isNaN(taxExclusiveGross) ? 0 : taxExclusiveGross),
          state,
          date: invoiceDate
        });
      }
    }
    
    if (transactionType === 'Shipment' && invoiceNumber) {
      shipmentInvoices.add(invoiceNumber);
    }
  });
  
  // Step 2: Group shipments by invoice number
  const invoiceMap = new Map<string, RawTransaction[]>();
  
  data.forEach(row => {
    const transactionType = row['Transaction Type']?.trim();
    const invoiceNumber = row['Invoice Number']?.trim();
    
    if (transactionType === 'Shipment' && invoiceNumber) {
      if (!invoiceMap.has(invoiceNumber)) {
        invoiceMap.set(invoiceNumber, []);
      }
      invoiceMap.get(invoiceNumber)!.push(row);
    }
  });
  
  // Step 3: Categorize invoices
  const included: InvoiceInfo[] = [];
  const excluded: ExcludedInvoiceInfo[] = [];
  let totalAmount = 0;
  
  // Process Shipment invoices
  invoiceMap.forEach((rows, invoiceNumber) => {
    const firstRow = rows[0];
    const invoiceDate = firstRow['Invoice Date']?.trim() || '';
    const state = firstRow['Ship To State']?.trim() || '';
    const homeState = 'UTTAR PRADESH';
    
    // Calculate total amount for this invoice
    const amount = rows.reduce((sum, row) => {
      const taxExclusiveGross = parseFloat(row['Tax Exclusive Gross'] || '0');
      return sum + (isNaN(taxExclusiveGross) ? 0 : taxExclusiveGross);
    }, 0);
    
    // Determine GST type
    const igstRate = parseFloat(firstRow['Igst Rate'] || '0');
    const cgstRate = parseFloat(firstRow['Cgst Rate'] || '0');
    const sgstRate = parseFloat(firstRow['Sgst Rate'] || '0');
    
    let gstType = '';
    if (state.toUpperCase() === homeState) {
      gstType = 'CGST+SGST';
    } else if (igstRate > 0) {
      gstType = 'IGST';
    }
    
    // Check if invoice should be included or excluded
    if (refundInvoices.has(invoiceNumber)) {
      // Excluded: Refunded (both shipment and refund in same file)
      const refundInfo = refundDetails.get(invoiceNumber);
      excluded.push({
        invoiceNumber,
        date: invoiceDate,
        state,
        amount,
        reason: 'Refunded',
        creditNote: refundInfo?.creditNote,
        refundDate: refundInfo?.refundDate
      });
    } else {
      // Included
      included.push({
        invoiceNumber,
        date: invoiceDate,
        state,
        amount,
        gstType,
        itemCount: rows.length
      });
      totalAmount += amount;
    }
  });
  
  // Process standalone refunds (refund exists but shipment not in this file)
  refundInvoices.forEach(invoiceNumber => {
    if (!shipmentInvoices.has(invoiceNumber)) {
      // This is a standalone refund (original shipment from previous month/file)
      const refundInfo = refundDetails.get(invoiceNumber);
      
      if (refundInfo) {
        // Add to included with negative amount
        const homeState = 'UTTAR PRADESH';
        let gstType = '';
        
        if (refundInfo.state.toUpperCase() === homeState) {
          gstType = 'CGST+SGST';
        } else {
          gstType = 'IGST';
        }
        
        included.push({
          invoiceNumber,
          date: refundInfo.date,
          state: refundInfo.state,
          amount: -refundInfo.amount, // Negative amount for refund
          gstType,
          itemCount: 1
        });
        totalAmount -= refundInfo.amount; // Subtract from total
      }
    }
  });
  
  // Step 4: Check for cancelled invoices
  data.forEach(row => {
    const transactionType = row['Transaction Type']?.trim();
    const invoiceNumber = row['Invoice Number']?.trim();
    
    if (transactionType === 'Cancel' && invoiceNumber) {
      const invoiceDate = row['Invoice Date']?.trim() || '';
      const state = row['Ship To State']?.trim() || '';
      
      excluded.push({
        invoiceNumber,
        date: invoiceDate,
        state,
        amount: 0,
        reason: 'Cancelled'
      });
    }
  });
  
  // Sort by invoice number
  included.sort((a, b) => a.invoiceNumber.localeCompare(b.invoiceNumber));
  excluded.sort((a, b) => a.invoiceNumber.localeCompare(b.invoiceNumber));
  
  return {
    included,
    excluded,
    summary: {
      totalIncluded: included.length,
      totalExcluded: excluded.length,
      totalAmount: Math.round(totalAmount * 100) / 100
    }
  };
}
