# Standalone Refund Feature - Technical Documentation

## Overview
This feature handles the scenario where a **refund transaction exists in the current file, but the original shipment is NOT present** (likely from a previous month/period). In such cases, the refund is treated as a **standalone negative transaction** and included in the GST calculation.

## Business Logic

### Scenario 1: Shipment + Refund in SAME File
**Example:** 
- October file has: IN-129 Shipment (Oct 2) + IN-129 Refund (Oct 10)

**Handling:**
- ❌ **BOTH excluded** from calculation
- Reason: They cancel each other out within the same period
- Invoice appears in "Excluded" list with reason "Refunded"

### Scenario 2: Refund ONLY (Shipment from Previous Period)
**Example:**
- October file has: IN-123 Refund (Oct 4, Credit Note CN-17)
- But IN-123 Shipment was in September file (not present in October)

**Handling:**
- ✅ **Refund INCLUDED** in calculation as **negative amount**
- Reason: Must account for the reversal in current month's GST filing
- Invoice appears in "Included" list with negative amount and "(Refund)" label

### Scenario 3: Shipment ONLY (No Refund)
**Example:**
- October file has: IN-127 Shipment (Oct 1)
- No refund entry exists

**Handling:**
- ✅ **Included** in calculation as normal
- Invoice appears in "Included" list with positive amount

## Implementation Details

### 1. Detection Logic (`lib/invoiceAnalyzer.ts`)

```typescript
// Step 1: Create two sets
const refundInvoices = Set<string>();      // All invoice numbers with Refund type
const shipmentInvoices = Set<string>();    // All invoice numbers with Shipment type

// Step 2: Identify standalone refunds
refundInvoices.forEach(invoiceNumber => {
  if (!shipmentInvoices.has(invoiceNumber)) {
    // This is a standalone refund!
    // Include it with negative amount
  }
});
```

### 2. Processing Logic (`lib/gstProcessor.ts`)

```typescript
export function filterTransactions(
  data: RawTransaction[], 
  refundInvoices: Set<string>, 
  shipmentInvoices: Set<string>
): RawTransaction[] {
  
  // Include Shipment if NOT refunded in same file
  if (transactionType === 'Shipment') {
    if (!refundInvoices.has(invoiceNumber)) {
      include();
    }
  }
  
  // Include Refund if original shipment NOT in same file
  if (transactionType === 'Refund') {
    if (!shipmentInvoices.has(invoiceNumber)) {
      include(); // Standalone refund!
    }
  }
}
```

### 3. Amount Calculation

**For Standalone Refunds:**
```typescript
// Extract absolute value from negative Tax Exclusive Gross
const taxExclusiveGross = parseFloat(row['Tax Exclusive Gross'] || '0');
const amount = Math.abs(taxExclusiveGross); // Convert -299 to 299

// Store as negative for calculation
included.push({
  invoiceNumber,
  amount: -amount,  // Store as -299 for proper calculation
  // ... other fields
});

// Subtract from total
totalAmount -= amount;
```

## UI/UX Implementation

### Invoice Analysis Component

**Included Invoices Table:**
```tsx
// Show negative amounts in red with (Refund) label
<td className={invoice.amount < 0 ? 'text-red-400' : ''}>
  {invoice.amount < 0 ? '-' : ''}₹{Math.abs(invoice.amount)}
  {invoice.amount < 0 && <span>(Refund)</span>}
</td>
```

**Summary Note:**
```
* Negative amounts indicate standalone refunds 
  (original shipment from previous period)
```

### Processed Records Table

Standalone refunds appear as:
- State: Original destination state
- GST Type: IGST or CGST+SGST (based on state)
- Tax Exclusive Gross: **Negative value**
- All tax amounts: **Negative values**

## Example Data Flow

### Input CSV (October File)
```csv
Invoice,Type,Date,Tax Exclusive Gross,Credit Note
IN-127,Shipment,01-10-2025,289,,
IN-128,Shipment,01-10-2025,283.22,,
IN-129,Shipment,02-10-2025,185.22,,
IN-129,Refund,02-10-2025,-185.22,CN-18,10-10-2025
IN-123,Refund,04-10-2025,-299,CN-17,04-10-2025
```

### Analysis Output

**Included (3 invoices):**
1. ✅ IN-127: ₹289.00 (Normal shipment)
2. ✅ IN-128: ₹283.22 (Normal shipment)
3. ✅ IN-123: **-₹299.00 (Refund)** ← Standalone refund!

**Excluded (1 invoice):**
1. ❌ IN-129: ₹185.22 (Refunded - both shipment & refund in same file)

**Total Amount:** 289.00 + 283.22 - 299.00 = **₹273.22**

### GST Calculation Output

State-wise summary will show:
```
State           | Rate | Taxable Value | IGST    | Total
----------------|------|---------------|---------|-------
Tamil Nadu      | 18%  |  244.92      |  44.08  | 289.00
Maharashtra     | 18%  |  240.02      |  43.20  | 283.22
Haryana         | 18%  | -253.39      | -45.61  | -299.00  ← Negative!
----------------|------|---------------|---------|-------
Net Total       |      |  231.55      |  41.67  | 273.22
```

## Key Benefits

### 1. Accurate GST Filing
- Properly accounts for refunds issued in current month for previous month sales
- Complies with GST regulations for credit notes

### 2. Complete Audit Trail
- All transactions visible in reports
- Clear labeling of standalone refunds
- Credit note references maintained

### 3. Automatic Detection
- No manual intervention needed
- System intelligently identifies standalone refunds
- Reduces human error

### 4. Visual Clarity
- Red color for negative amounts
- "(Refund)" label for easy identification
- Summary notes explain the logic

## Edge Cases Handled

### Case 1: Multiple Refunds for Same Invoice
If both shipment and multiple refund entries exist:
- All excluded if shipment is in the file
- All included (negative) if shipment is NOT in the file

### Case 2: Partial Refunds
System handles full refund amounts as recorded in CSV:
- Uses Tax Exclusive Gross column value
- Preserves original refund amount

### Case 3: Cross-Month Scenarios
- October refund for September shipment ✅ Handled
- December refund for October shipment ✅ Handled
- Any period gap ✅ Handled

## Testing Checklist

- [ ] Upload file with only shipments → All included
- [ ] Upload file with shipment + refund (same invoice) → Both excluded
- [ ] Upload file with refund only → Refund included as negative
- [ ] Check total amount calculation → Correctly subtracts refunds
- [ ] Verify UI shows red negative amounts → Visual indicator present
- [ ] Export report → Negative amounts properly labeled
- [ ] Process data → GST report shows negative values

## API Changes

### Modified Functions

1. **`filterTransactions()`**
   - Added third parameter: `shipmentInvoices: Set<string>`
   - Returns array including standalone refunds

2. **`identifyShipmentInvoices()`**
   - New function to create set of all shipment invoice numbers

3. **`analyzeInvoices()`**
   - Enhanced to detect standalone refunds
   - Adds them to "included" list with negative amounts

### New Type Definition

```typescript
// Added to ExcludedInvoiceInfo reason union
reason: 'Refunded' | 'Cancelled' | 'Previous Month' | 'Standalone Refund';
```

## Compliance Notes

### GST Regulations
- **Section 34**: Credit notes must be reported in the month issued
- **GSTR-1**: Refunds reduce taxable value in reporting period
- **Negative Values**: Permitted in GST returns for credit notes

### Best Practices
1. Always include credit note reference
2. Maintain refund date for audit trail
3. Cross-reference with original invoice when available
4. Report in the month credit note is issued

## Troubleshooting

**Q: Why is a refund showing in "Included" list?**
A: The original shipment is not in this file (previous month). The refund must be accounted for in current month's GST filing.

**Q: Should I manually exclude standalone refunds?**
A: No! They must be included as negative amounts for accurate GST calculation.

**Q: How do I know if a refund is standalone?**
A: Look for the "(Refund)" label and red negative amount in the Included table.

**Q: Can I have both positive and negative amounts in GST report?**
A: Yes! This is normal and required when processing credit notes.

---

**Last Updated:** November 9, 2025
**Feature Version:** 2.0 (Standalone Refund Support Added)
