import { RawTransaction, ProcessedTransaction, GroupedResult } from './types';
import { parseNumber } from './utils';

const HOME_STATE = 'UTTAR PRADESH';

export function filterTransactions(data: RawTransaction[], refundInvoices: Set<string>, shipmentInvoices: Set<string>): RawTransaction[] {
  const filtered: RawTransaction[] = [];
  
  data.forEach(row => {
    const transactionType = row['Transaction Type']?.trim();
    const invoiceNumber = row['Invoice Number']?.trim();
    
    // Include Shipment transactions that are NOT refunded in the same file
    if (transactionType === 'Shipment') {
      if (!refundInvoices.has(invoiceNumber)) {
        filtered.push(row);
      }
    }
    
    // Include Refund transactions where the original shipment is NOT in the same file
    // (This handles refunds from previous months)
    if (transactionType === 'Refund') {
      if (!shipmentInvoices.has(invoiceNumber)) {
        filtered.push(row);
      }
    }
  });
  
  return filtered;
}

export function identifyRefundInvoices(data: RawTransaction[]): Set<string> {
  const refundInvoices = new Set<string>();
  
  data.forEach(row => {
    const transactionType = row['Transaction Type']?.trim();
    const invoiceNumber = row['Invoice Number']?.trim();
    
    if (transactionType === 'Refund' && invoiceNumber) {
      refundInvoices.add(invoiceNumber);
    }
  });
  
  return refundInvoices;
}

export function identifyShipmentInvoices(data: RawTransaction[]): Set<string> {
  const shipmentInvoices = new Set<string>();
  
  data.forEach(row => {
    const transactionType = row['Transaction Type']?.trim();
    const invoiceNumber = row['Invoice Number']?.trim();
    
    if (transactionType === 'Shipment' && invoiceNumber) {
      shipmentInvoices.add(invoiceNumber);
    }
  });
  
  return shipmentInvoices;
}

export function processTransaction(row: RawTransaction): ProcessedTransaction | null {
  const state = row['Ship To State']?.trim().toUpperCase() || '';
  const taxExclusiveGross = parseNumber(row['Tax Exclusive Gross']);
  
  if (!state || taxExclusiveGross === 0) {
    return null;
  }
  
  const cgstRate = parseNumber(row['Cgst Rate']);
  const sgstRate = parseNumber(row['Sgst Rate']);
  const igstRate = parseNumber(row['Igst Rate']);
  const utgstRate = parseNumber(row['Utgst Rate']);
  
  const cgstAmount = parseNumber(row['Cgst Tax']);
  const sgstAmount = parseNumber(row['Sgst Tax']);
  const igstAmount = parseNumber(row['Igst Tax']);
  const utgstAmount = parseNumber(row['Utgst Tax']);
  
  let gstType: 'CGST+SGST' | 'IGST' | 'UTGST';
  let gstRate: number;
  
  if (state === HOME_STATE) {
    // Intra-state: CGST + SGST
    gstType = 'CGST+SGST';
    gstRate = cgstRate + sgstRate;
  } else if (utgstRate > 0) {
    // UT with legislature
    gstType = 'UTGST';
    gstRate = utgstRate;
  } else {
    // Inter-state: IGST
    gstType = 'IGST';
    gstRate = igstRate;
  }
  
  return {
    state,
    gstType,
    gstRate,
    taxExclusiveGross,
    cgstRate,
    sgstRate,
    igstRate,
    utgstRate,
    cgstAmount,
    sgstAmount,
    igstAmount,
    utgstAmount,
  };
}

export function groupByStateAndRate(transactions: ProcessedTransaction[]): GroupedResult[] {
  const groups = new Map<string, GroupedResult>();
  
  transactions.forEach(txn => {
    const key = `${txn.state}-${txn.gstType}-${txn.gstRate}`;
    
    if (!groups.has(key)) {
      groups.set(key, {
        state: txn.state,
        gstType: txn.gstType,
        gstRate: txn.gstRate,
        totalTaxableValue: 0,
        totalGSTAmount: 0,
        totalValueAfterGST: 0,
        cgstRate: txn.cgstRate,
        sgstRate: txn.sgstRate,
        igstRate: txn.igstRate,
        utgstRate: txn.utgstRate,
        integratedTax: 0,
        centralTax: 0,
        stateUTTax: 0,
        cess: 0,
        applicablePercentage: 0,
      });
    }
    
    const group = groups.get(key)!;
    group.totalTaxableValue += txn.taxExclusiveGross;
    
    // Accumulate tax amounts
    if (txn.gstType === 'CGST+SGST') {
      group.centralTax += txn.cgstAmount;
      group.stateUTTax += txn.sgstAmount;
    } else if (txn.gstType === 'IGST') {
      group.integratedTax += txn.igstAmount;
    } else if (txn.gstType === 'UTGST') {
      group.stateUTTax += txn.utgstAmount;
    }
  });
  
  // Calculate totals and round values
  const results = Array.from(groups.values()).map(group => {
    const totalGSTAmount = group.centralTax + group.stateUTTax + group.integratedTax + group.cess;
    const totalValueAfterGST = group.totalTaxableValue + totalGSTAmount;
    
    return {
      ...group,
      totalTaxableValue: Math.round(group.totalTaxableValue * 100) / 100,
      totalGSTAmount: Math.round(totalGSTAmount * 100) / 100,
      totalValueAfterGST: Math.round(totalValueAfterGST * 100) / 100,
      integratedTax: Math.round(group.integratedTax * 100) / 100,
      centralTax: Math.round(group.centralTax * 100) / 100,
      stateUTTax: Math.round(group.stateUTTax * 100) / 100,
      applicablePercentage: 0, // Can be customized based on requirements
    };
  });
  
  // Sort by state name
  return results.sort((a, b) => a.state.localeCompare(b.state));
}

export function processFiles(filesData: RawTransaction[]): GroupedResult[] {
  // Identify refund and shipment invoices
  const refundInvoices = identifyRefundInvoices(filesData);
  const shipmentInvoices = identifyShipmentInvoices(filesData);
  
  // Filter transactions (includes refunds where original shipment is not in this file)
  const filteredData = filterTransactions(filesData, refundInvoices, shipmentInvoices);
  
  // Process each transaction
  const processed = filteredData
    .map(row => processTransaction(row))
    .filter((txn): txn is ProcessedTransaction => txn !== null);
  
  // Group by state and rate
  return groupByStateAndRate(processed);
}
