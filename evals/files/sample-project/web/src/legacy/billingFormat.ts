/*
 * Formatting for the billing export file. The column layout is fixed: the finance
 * spreadsheet reads the columns by position.
 */

import { formatLegacyDate } from './legacyDates';

export interface BillingRow {
  invoiceNo: string;
  customer: string;
  issuedOn: Date;
  amountCents: number;
  taxCents: number;
  status: 'PAID' | 'OPEN' | 'VOID';
}

export var COLUMN_SEPARATOR = ';';

/** 123456 -> "1,234.56". Negative amounts keep a leading minus sign. */
export function formatAmount(cents: number): string {
  var negative = cents < 0;
  var absolute = Math.abs(Math.round(cents));
  var whole = '' + Math.floor(absolute / 100);
  var fraction = absolute % 100;
  var grouped = '';
  var count = 0;
  for (var i = whole.length - 1; i >= 0; i--) {
    grouped = whole.charAt(i) + grouped;
    count++;
    if (count % 3 === 0 && i > 0) {
      grouped = ',' + grouped;
    }
  }
  var text = grouped + '.' + (fraction < 10 ? '0' + fraction : '' + fraction);
  return negative ? '-' + text : text;
}

export function escapeField(value: string): string {
  var needsQuotes = value.indexOf(COLUMN_SEPARATOR) !== -1 || value.indexOf('"') !== -1 || value.indexOf('\n') !== -1;
  if (!needsQuotes) {
    return value;
  }
  return '"' + value.replace(/"/g, '""') + '"';
}

export function padRight(value: string, width: number): string {
  var result = value;
  while (result.length < width) {
    result = result + ' ';
  }
  return result;
}

export function formatRow(row: BillingRow): string {
  var fields = [
    row.invoiceNo,
    escapeField(row.customer),
    formatLegacyDate(row.issuedOn),
    formatAmount(row.amountCents),
    formatAmount(row.taxCents),
    formatAmount(row.amountCents + row.taxCents),
    row.status,
  ];
  return fields.join(COLUMN_SEPARATOR);
}
