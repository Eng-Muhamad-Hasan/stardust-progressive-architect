/*
 * Date helpers for the billing export.
 * Finance works in DD/MM/YYYY and a fiscal year that starts on 1 February.
 */

var FISCAL_YEAR_START_MONTH = 1; // February, zero based

export function pad2(value: number): string {
  if (value < 10) {
    return '0' + value;
  }
  return '' + value;
}

export function formatLegacyDate(date: Date): string {
  return pad2(date.getUTCDate()) + '/' + pad2(date.getUTCMonth() + 1) + '/' + date.getUTCFullYear();
}

export function formatCompactDate(date: Date): string {
  return '' + date.getUTCFullYear() + pad2(date.getUTCMonth() + 1) + pad2(date.getUTCDate());
}

export function parseLegacyDate(text: string): Date | null {
  var parts = text.split('/');
  if (parts.length !== 3) {
    return null;
  }
  var day = parseInt(parts[0], 10);
  var month = parseInt(parts[1], 10);
  var year = parseInt(parts[2], 10);
  if (isNaN(day) || isNaN(month) || isNaN(year)) {
    return null;
  }
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
    return null;
  }
  return new Date(Date.UTC(year, month - 1, day));
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function fiscalYear(date: Date): number {
  var year = date.getUTCFullYear();
  if (date.getUTCMonth() < FISCAL_YEAR_START_MONTH) {
    return year - 1;
  }
  return year;
}

export function fiscalQuarter(date: Date): number {
  var monthsIntoYear = (date.getUTCMonth() - FISCAL_YEAR_START_MONTH + 12) % 12;
  return Math.floor(monthsIntoYear / 3) + 1;
}

/** "FY25-Q1" for anything between 1 February and 30 April 2025. */
export function fiscalPeriod(date: Date): string {
  var shortYear = fiscalYear(date) % 100;
  return 'FY' + pad2(shortYear) + '-Q' + fiscalQuarter(date);
}
