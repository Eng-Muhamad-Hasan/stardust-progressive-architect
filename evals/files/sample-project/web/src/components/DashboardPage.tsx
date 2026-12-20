'use client';

import React from 'react';
import LoadingSpinner from '@/components/loadingspinner';
import StatsCard from '@/components/StatsCard';
import { useDashboardData } from '@/hooks/useDashboardData';
import { getDashboardOrders } from '@/lib/dashboardApi';
import {
  buildStatusLine,
  countByStatus,
  formatCount,
  formatMoneyShort,
  formatPercentChange,
  splitByPeriod,
  sumField,
} from '@/utils/dashboardFormat';

const LOW_STOCK_LIMIT = 5;

function InventoryPanel() {
  const { products, loading, error, errorMessage } = useDashboardData();

  if (loading) {
    return <LoadingSpinner label="Loading inventory…" />;
  }
  if (error) {
    return <p className="form-error">Could not load inventory: {errorMessage}</p>;
  }

  const lowStock = products.filter((product: any) => product.stock <= LOW_STOCK_LIMIT);

  return (
    <div className="card">
      <div className="card__body">
        <h2>Low stock</h2>
        {lowStock.length === 0 ? (
          <p className="text-muted">Every product has more than {LOW_STOCK_LIMIT} units left.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Left</th>
              </tr>
            </thead>
            <tbody>
              {lowStock.map((product: any) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>{product.sku}</td>
                  <td>{product.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

class DashboardPage extends React.Component<any, any> {
  constructor(props: any) {
    super(props);
    this.state = {
      orders: [],
      loading: true,
      error: null,
      days: 30,
    };
    this.reload = this.reload.bind(this);
    this.handleDaysChange = this.handleDaysChange.bind(this);
  }

  componentDidMount() {
    this.reload();
  }

  reload() {
    this.setState({ loading: true, error: null });
    getDashboardOrders()
      .then((orders: any) => {
        this.setState({ orders: orders, loading: false });
      })
      .catch((err: any) => {
        this.setState({ error: err.message, loading: false });
      });
  }

  handleDaysChange(event: any) {
    this.setState({ days: Number(event.target.value) });
  }

  render() {
    const state: any = this.state;

    if (state.loading) {
      return <LoadingSpinner label="Loading dashboard…" />;
    }

    const periods = splitByPeriod(state.orders, state.days, new Date());
    const revenue = sumField(periods.current, 'total_cents');
    const previousRevenue = sumField(periods.previous, 'total_cents');
    const refunded = sumField(periods.current, 'refunded_cents');
    const refundShare = revenue === 0 ? 0 : (refunded / revenue) * 100;

    return (
      <div className="page">
        <div className="page__header">
          <h1>Dashboard</h1>
          <select className="form-select" value={state.days} onChange={this.handleDaysChange}>
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
          <button type="button" className="btn btn-secondary btn-sm" onClick={this.reload}>
            Refresh
          </button>
        </div>

        {state.error ? <p className="form-error">{state.error}</p> : null}

        <div className="dashboard-grid">
          <StatsCard
            label="Revenue"
            value={formatMoneyShort(revenue)}
            trend={formatPercentChange(revenue, previousRevenue)}
            tone="primary"
          />
          <StatsCard
            label="Orders"
            value={formatCount(periods.current.length)}
            trend={formatPercentChange(periods.current.length, periods.previous.length)}
          />
          <StatsCard
            label="Refunded"
            value={formatMoneyShort(refunded)}
            tone={refundShare > 10 ? 'danger' : 'default'}
            progress={refundShare}
          />
        </div>

        <p className="text-muted">{buildStatusLine(countByStatus(periods.current)) || 'No orders in this period.'}</p>

        {this.props.showInventory ? <InventoryPanel /> : null}
      </div>
    );
  }
}

export default DashboardPage;
