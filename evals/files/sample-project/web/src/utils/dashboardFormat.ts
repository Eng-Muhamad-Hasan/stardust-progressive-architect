// Formatting and counting helpers for the staff dashboard.

export function formatCount(value: number): string {
  var digits = '' + Math.round(Math.abs(value));
  var out = '';
  var seen = 0;
  for (var i = digits.length - 1; i >= 0; i--) {
    out = digits.charAt(i) + out;
    seen++;
    if (seen % 3 === 0 && i > 0) {
      out = ',' + out;
    }
  }
  return (value < 0 ? '-' : '') + out;
}

// 123456 cents -> "$1.2k", 250000000 cents -> "$2.5M"
export function formatMoneyShort(cents: number): string {
  var dollars = cents / 100;
  if (dollars >= 1000000) {
    return '$' + Math.round(dollars / 100000) / 10 + 'M';
  }
  if (dollars >= 1000) {
    return '$' + Math.round(dollars / 100) / 10 + 'k';
  }
  return '$' + Math.round(dollars);
}

export function formatPercentChange(current: number, previous: number): string {
  if (previous === 0) {
    return 'n/a';
  }
  var change = ((current - previous) / previous) * 100;
  var rounded = Math.round(change * 10) / 10;
  var text = '' + rounded;
  if (text.indexOf('.') === -1) {
    text = text + '.0';
  }
  if (rounded > 0) {
    text = '+' + text;
  }
  return text + '%';
}

export function sumField(rows: any[], field: string): number {
  var total = 0;
  for (var i = 0; i < rows.length; i++) {
    var value = Number(rows[i][field]);
    if (!isNaN(value)) {
      total = total + value;
    }
  }
  return total;
}

export function countByStatus(rows: any[]): { [status: string]: number } {
  var counts: { [status: string]: number } = {};
  for (var i = 0; i < rows.length; i++) {
    var status = rows[i].status || 'unknown';
    if (counts[status] === undefined) {
      counts[status] = 0;
    }
    counts[status] = counts[status] + 1;
  }
  return counts;
}

// { paid: 3, shipped: 2 } -> "paid: 3, shipped: 2"
export function buildStatusLine(counts: { [status: string]: number }): string {
  var keys = Object.keys(counts).sort();
  var line = '';
  for (var i = 0; i < keys.length; i++) {
    if (i > 0) {
      line = line + ', ';
    }
    line = line + keys[i] + ': ' + counts[keys[i]];
  }
  return line;
}

// Splits rows into the last `days` days and the same number of days before that.
export function splitByPeriod(rows: any[], days: number, now: Date): { current: any[]; previous: any[] } {
  var periodMs = days * 24 * 60 * 60 * 1000;
  var currentStart = now.getTime() - periodMs;
  var previousStart = currentStart - periodMs;
  var current: any[] = [];
  var previous: any[] = [];
  for (var i = 0; i < rows.length; i++) {
    var time = new Date(rows[i].created_at).getTime();
    if (time >= currentStart) {
      current.push(rows[i]);
    } else if (time >= previousStart) {
      previous.push(rows[i]);
    }
  }
  return { current: current, previous: previous };
}
