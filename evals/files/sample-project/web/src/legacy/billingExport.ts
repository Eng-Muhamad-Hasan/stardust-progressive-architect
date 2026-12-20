/*
 * Billing export. Finance runs this by hand at the end of each period and pastes the
 * result into the ledger spreadsheet, so the output format must not change.
 */

import { COLUMN_SEPARATOR, formatAmount, formatRow, padRight, type BillingRow } from './billingFormat';
import { fiscalPeriod, formatCompactDate, formatLegacyDate } from './legacyDates';

export var EXPORT_COLUMNS = ['INVOICE', 'CUSTOMER', 'DATE', 'NET', 'TAX', 'GROSS', 'STATUS'];

export interface BillingSummary {
  rowCount: number;
  netCents: number;
  taxCents: number;
  openCents: number;
}

/* Invoices raised outside the shop. Finance adds a line here when one is issued. */
var MANUAL_INVOICES: BillingRow[] = [
  { invoiceNo: 'INV-2025-0041', customer: 'Halden Observatory', issuedOn: new Date(Date.UTC(2025, 1, 3)), amountCents: 184000, taxCents: 13340, status: 'PAID' },
  { invoiceNo: 'INV-2025-0042', customer: 'Brightwater Schools; Science Dept', issuedOn: new Date(Date.UTC(2025, 1, 11)), amountCents: 62500, taxCents: 5547, status: 'PAID' },
  { invoiceNo: 'INV-2025-0043', customer: 'Kestrel Camping Co', issuedOn: new Date(Date.UTC(2025, 1, 19)), amountCents: 23990, taxCents: 1499, status: 'OPEN' },
  { invoiceNo: 'INV-2025-0044', customer: 'Northlight Planetarium', issuedOn: new Date(Date.UTC(2025, 2, 2)), amountCents: 310000, taxCents: 19375, status: 'OPEN' },
  { invoiceNo: 'INV-2025-0045', customer: 'M. Okafor', issuedOn: new Date(Date.UTC(2025, 2, 9)), amountCents: 4800, taxCents: 288, status: 'VOID' },
];

export function loadBillingRows(): BillingRow[] {
  return MANUAL_INVOICES.slice();
}

/** Void invoices stay in the file but count for nothing. */
export function summarizeBilling(rows: BillingRow[]): BillingSummary {
  var summary: BillingSummary = { rowCount: rows.length, netCents: 0, taxCents: 0, openCents: 0 };
  for (var i = 0; i < rows.length; i++) {
    var row = rows[i];
    if (row.status === 'VOID') {
      continue;
    }
    summary.netCents += row.amountCents;
    summary.taxCents += row.taxCents;
    if (row.status === 'OPEN') {
      summary.openCents += row.amountCents + row.taxCents;
    }
  }
  return summary;
}

export function exportFileName(generatedAt: Date): string {
  return 'orbit-billing-' + fiscalPeriod(generatedAt) + '-' + formatCompactDate(generatedAt) + '.csv';
}

export function buildBillingExport(rows: BillingRow[], generatedAt: Date): string {
  var sender = process.env.MAIL_FROM || 'orders@example.test';
  var lines: string[] = [];
  lines.push('# Orbit billing export ' + fiscalPeriod(generatedAt));
  lines.push('# Generated ' + formatLegacyDate(generatedAt) + ' by ' + sender);
  lines.push(EXPORT_COLUMNS.join(COLUMN_SEPARATOR));
  for (var i = 0; i < rows.length; i++) {
    lines.push(formatRow(rows[i]));
  }
  var summary = summarizeBilling(rows);
  lines.push('');
  lines.push(padRight('# NET', 8) + formatAmount(summary.netCents));
  lines.push(padRight('# TAX', 8) + formatAmount(summary.taxCents));
  lines.push(padRight('# OPEN', 8) + formatAmount(summary.openCents));
  return lines.join('\n') + '\n';
}
