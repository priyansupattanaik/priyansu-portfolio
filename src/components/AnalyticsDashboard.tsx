import { useEffect, useState } from 'react';
import { HiCog, HiRefresh } from 'react-icons/hi';
import AnalyticsChart from './AnalyticsChart';
import {
  DEFAULT_PERIOD, PERIODS, formatNumber, percentChange, useAnalytics, type Period,
} from '../lib/analytics';
import './AnalyticsDashboard.css';

const SKELETON_BARS = [42, 58, 46, 72, 60, 82, 50, 66, 76, 56, 46, 72, 88, 62, 52, 46, 72, 82, 56, 66, 60, 46, 70, 92];

function StatCard({ label, value, change }: { label: string; value: string; change: number | null }) {
  return (
    <div className="analytics-stat-card">
      <span className="analytics-stat-label">{label}</span>
      <span className="analytics-stat-value">{value}</span>
      {change !== null && (
        <span className={`analytics-stat-change ${change >= 0 ? 'analytics-stat-change-up' : 'analytics-stat-change-down'}`}>
          {change >= 0 ? '↑' : '↓'} {Math.abs(change).toFixed(1)}%
        </span>
      )}
    </div>
  );
}

function Notice({ title, message, onRetry }: { title: string; message: string; onRetry: () => void }) {
  return (
    <div className="analytics-notice">
      <span className="analytics-notice-title">{title}</span>
      <p className="analytics-notice-message">{message}</p>
      <button type="button" className="analytics-notice-retry" onClick={onRetry}>
        <HiRefresh className="arrow-icon" />
        <span>Try again</span>
      </button>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="analytics-loading" aria-label="Loading analytics">
      <div className="analytics-stats">
        <div className="analytics-stat-card">
          <div className="analytics-skeleton-line" />
        </div>
        <div className="analytics-stat-card">
          <div className="analytics-skeleton-line" />
        </div>
      </div>
      <div className="analytics-chart-card analytics-chart-card-loading">
        <div className="analytics-chart-topbar">
          <div className="analytics-chart-topbar-left">
            <div className="analytics-skeleton-block analytics-skeleton-gear" />
            <div className="analytics-skeleton-block analytics-skeleton-codelabel" />
          </div>
          <div className="analytics-period-tabs" aria-hidden="true">
            <div className="analytics-skeleton-block analytics-skeleton-tab" />
            <div className="analytics-skeleton-block analytics-skeleton-tab" />
            <div className="analytics-skeleton-block analytics-skeleton-tab" />
          </div>
        </div>
        <div className="analytics-skeleton-legend">
          <div className="analytics-skeleton-block analytics-skeleton-legend-dot" />
          <div className="analytics-skeleton-block analytics-skeleton-legend-text" />
          <div className="analytics-skeleton-block analytics-skeleton-legend-dot" />
          <div className="analytics-skeleton-block analytics-skeleton-legend-text" />
        </div>
        <div className="analytics-skeleton-bars">
          {SKELETON_BARS.map((h, i) => (
            <div key={i} className="analytics-skeleton-bar" style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AnalyticsDashboard({ onRefetch }: { onRefetch?: (refetch: () => void) => void }) {
  const [period, setPeriod] = useState<Period>(DEFAULT_PERIOD);
  const { status, data, errorMessage, refetch } = useAnalytics(period);

  useEffect(() => {
    onRefetch?.(refetch);
  }, [onRefetch, refetch]);

  if (status === 'loading') return <Skeleton />;
  if (status === 'not_configured') {
    return (
      <Notice
        title="Analytics not configured"
        message="Add VERCEL_TOKEN, VERCEL_PROJECT_ID and VERCEL_TEAM_ID (if the project is on a team) as environment variables on Vercel, then redeploy."
        onRetry={refetch}
      />
    );
  }
  if (status === 'error') {
    return <Notice title="Couldn't load analytics" message={errorMessage ?? 'Something went wrong.'} onRetry={refetch} />;
  }
  if (status === 'empty') {
    return (
      <Notice
        title="No data yet"
        message="Vercel Web Analytics hasn't recorded any visitors for this period yet."
        onRetry={refetch}
      />
    );
  }

  const totals = data?.totals ?? { visitors: 0, pageviews: 0 };
  return (
    <>
      <div className="analytics-stats">
        <StatCard label="Visitors" value={formatNumber(totals.visitors)} change={percentChange(totals.visitors, data?.previous?.visitors)} />
        <StatCard label="Page Views" value={formatNumber(totals.pageviews)} change={percentChange(totals.pageviews, data?.previous?.pageviews)} />
      </div>
      <div className="analytics-chart-card">
        <div className="analytics-chart-topbar">
          <div className="analytics-chart-topbar-left">
            <HiCog className="analytics-chart-gear" aria-hidden="true" />
            <span className="analytics-chart-codelabel">~/analytics.tsx</span>
          </div>
          <div className="analytics-period-tabs" role="tablist" aria-label="Analytics period">
            {PERIODS.map((p) => (
              <button
                key={p.key}
                type="button"
                role="tab"
                aria-selected={period === p.key}
                className={`analytics-period-tab${period === p.key ? ' analytics-period-tab-active' : ''}`}
                onClick={() => setPeriod(p.key)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div className="analytics-chart-legend">
          <span className="analytics-legend-item">
            <i className="analytics-legend-dot analytics-legend-visitors" />
            Visitors
          </span>
          <span className="analytics-legend-item">
            <i className="analytics-legend-dot analytics-legend-pageviews" />
            Page Views
          </span>
        </div>
        {data && data.series.length > 0 ? (
          <AnalyticsChart period={period} series={data.series} />
        ) : (
          <div className="analytics-empty-chart">No time-series data for this period.</div>
        )}
      </div>
    </>
  );
}
