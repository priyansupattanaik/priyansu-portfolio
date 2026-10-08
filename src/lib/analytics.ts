import { useCallback, useEffect, useState } from 'react';

export type Period = '24h' | '7d' | '30d';
export const PERIODS: { key: Period; label: string }[] = [
  { key: '24h', label: '24H' },
  { key: '7d', label: '7D' },
  { key: '30d', label: '30D' },
];
export const DEFAULT_PERIOD: Period = '7d';

export type Totals = { pageviews: number; visitors: number };
export type SeriesPoint = { timestamp: number; pageviews: number; visitors: number };
export type AnalyticsResponse = {
  ok: boolean;
  error?: string;
  message?: string;
  period: Period;
  from: number;
  to: number;
  totals: Totals;
  previous: Totals | null;
  series: SeriesPoint[];
};

export type AnalyticsStatus = 'loading' | 'success' | 'empty' | 'not_configured' | 'error';

export function useAnalytics(period: Period) {
  const [status, setStatus] = useState<AnalyticsStatus>('loading');
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    setStatus('loading');
    setErrorMessage(null);
    (async () => {
      try {
        const res = await fetch(`/api/analytics?period=${period}`, { signal: ctrl.signal });
        let v: AnalyticsResponse | null = null;
        try {
          v = (await res.json()) as AnalyticsResponse;
        } catch {
          v = null;
        }
        if (!v || v.ok === false) {
          setData(null);
          setStatus(v?.error === 'not_configured' ? 'not_configured' : 'error');
          setErrorMessage(v?.message ?? 'Something went wrong while fetching analytics data.');
          return;
        }
        if (!v.totals) {
          setData(null);
          setStatus('error');
          setErrorMessage('The analytics service returned an unexpected response.');
          return;
        }
        setData(v);
        setStatus(v.totals.visitors === 0 && v.totals.pageviews === 0 ? 'empty' : 'success');
      } catch (e) {
        if ((e as Error).name === 'AbortError') return;
        setData(null);
        setStatus('error');
        setErrorMessage('Could not reach the analytics service. Please try again.');
      }
    })();
    return () => ctrl.abort();
  }, [period, nonce]);

  const refetch = useCallback(() => setNonce((n) => n + 1), []);
  return { status, data, errorMessage, refetch };
}

const NUMBER_FMT = new Intl.NumberFormat('en-US');
export const formatNumber = (n: number): string => NUMBER_FMT.format(n);

export function percentChange(current: number, previous: number | undefined): number | null {
  return previous === undefined || previous <= 0 ? null : ((current - previous) / previous) * 100;
}

export function formatAxisValue(e: number): string {
  if (e >= 1e6) return `${(e / 1e6).toFixed(1)}M`;
  if (e >= 1e3) return `${(e / 1e3).toFixed(e >= 1e4 ? 0 : 1)}k`;
  return String(e);
}
