import { buildBillingExport, exportFileName, loadBillingRows, summarizeBilling } from '@/legacy/billingExport';
import { formatAmount } from '@/legacy/billingFormat';
import { formatLegacyDate } from '@/legacy/legacyDates';

export const metadata = { title: 'Billing export · Orbit' };
export const dynamic = 'force-dynamic';

export default function BillingExportPage() {
  const generatedAt = new Date();
  const rows = loadBillingRows();
  const summary = summarizeBilling(rows);
  const content = buildBillingExport(rows, generatedAt);

  return (
    <div className="page">
      <header className="page__header">
        <h1>Billing export</h1>
        <p className="text-muted">
          {exportFileName(generatedAt)} · generated {formatLegacyDate(generatedAt)}
        </p>
      </header>

      <dl className="billing-summary">
        <dt>Invoices</dt>
        <dd>{summary.rowCount}</dd>
        <dt>Net</dt>
        <dd>{formatAmount(summary.netCents)}</dd>
        <dt>Tax</dt>
        <dd>{formatAmount(summary.taxCents)}</dd>
        <dt>Still open</dt>
        <dd>{formatAmount(summary.openCents)}</dd>
      </dl>

      <p className="form-hint">Copy everything below into the ledger spreadsheet, starting at cell A1.</p>
      <pre className="card billing-export">{content}</pre>
    </div>
  );
}
