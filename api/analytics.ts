type Period = '24h' | '7d' | '30d';
type Totals = { pageviews: number; visitors: number };
type Point = { timestamp: number; pageviews: number; visitors: number };

const HOUR = 3_600_000;
const DAY = 86_400_000;
const CONFIG: Record<Period, { by: 'hour' | 'day'; step: number; points: number }> = {
  '24h': { by: 'hour', step: HOUR, points: 24 },
  '7d': { by: 'day', step: DAY, points: 7 },
  '30d': { by: 'day', step: DAY, points: 30 },
};
const API = 'https://api.vercel.com/v1/query/web-analytics';

const env = (globalThis as unknown as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};

class UpstreamError extends Error {
  status: number;
  constructor(status: number, body: string) {
    super(body);
    this.status = status;
  }
}

function json(body: unknown, status: number, cacheControl: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': cacheControl },
  });
}

function emptyBody(period: Period, now: number) {
  return { period, from: now, to: now, totals: { pageviews: 0, visitors: 0 }, previous: null, series: [] };
}

const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : Number(v) || 0);

async function vercelGet<T>(path: string, params: Record<string, string>, token: string): Promise<T> {
  const url = new URL(`${API}/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new UpstreamError(res.status, await res.text());
  return (await res.json()) as T;
}

function upstreamMessage(status: number): string {
  if (status === 401 || status === 403) return 'Vercel rejected the request. Check VERCEL_TOKEN and VERCEL_TEAM_ID.';
  if (status === 402) return 'Web Analytics data is not available on the current Vercel plan.';
  if (status === 404) return 'Project not found, or Web Analytics is not enabled for it. Check VERCEL_PROJECT_ID.';
  if (status === 400) return 'Vercel rejected the analytics query.';
  return 'Vercel Web Analytics is unavailable right now. Please try again.';
}

export default {
  async fetch(request: Request): Promise<Response> {
    const now = Date.now();
    const raw = new URL(request.url).searchParams.get('period') ?? '7d';
    if (!(raw in CONFIG)) {
      return json(
        { ok: false, error: 'invalid_period', message: `Unsupported period "${raw}". Use 24h, 7d or 30d.`, ...emptyBody('7d', now) },
        400,
        's-maxage=300, stale-while-revalidate=60',
      );
    }
    const period = raw as Period;
    const token = env.VERCEL_TOKEN;
    const projectId = env.VERCEL_PROJECT_ID;
    const teamId = env.VERCEL_TEAM_ID;
    if (!token || !projectId) {
      return json(
        { ok: false, error: 'not_configured', message: 'Analytics is not configured.', ...emptyBody(period, now) },
        503,
        'no-store',
      );
    }

    const { by, step, points } = CONFIG[period];
    const to = Math.floor(now / step) * step;
    const from = to - (points - 1) * step;
    const until = to + step - 1;
    const span = points * step;
    const base: Record<string, string> = { projectId };
    if (teamId) base.teamId = teamId;

    try {
      const [agg, count] = await Promise.all([
        vercelGet<{ data?: { timestamp: string; pageviews?: number; visitors?: number }[] }>(
          'visits/aggregate',
          { ...base, by, since: String(from), until: String(until), limit: '100' },
          token,
        ),
        vercelGet<{ data?: { pageviews?: number; visitors?: number } }>(
          'visits/count',
          { ...base, since: String(from), until: String(until) },
          token,
        ),
      ]);

      let previous: Totals | null = null;
      try {
        const prev = await vercelGet<{ data?: { pageviews?: number; visitors?: number } }>(
          'visits/count',
          { ...base, since: String(from - span), until: String(from - 1) },
          token,
        );
        previous = { pageviews: num(prev.data?.pageviews), visitors: num(prev.data?.visitors) };
      } catch {
        previous = null;
      }

      const buckets = new Map<number, Totals>();
      for (const row of agg.data ?? []) {
        const t = Math.floor(Date.parse(row.timestamp) / step) * step;
        const cur = buckets.get(t) ?? { pageviews: 0, visitors: 0 };
        cur.pageviews += num(row.pageviews);
        cur.visitors += num(row.visitors);
        buckets.set(t, cur);
      }
      const series: Point[] = Array.from({ length: points }, (_, i) => {
        const t = from + i * step;
        const b = buckets.get(t);
        return { timestamp: t, pageviews: b?.pageviews ?? 0, visitors: b?.visitors ?? 0 };
      });

      return json(
        {
          ok: true,
          period,
          from,
          to,
          totals: { pageviews: num(count.data?.pageviews), visitors: num(count.data?.visitors) },
          previous,
          series,
        },
        200,
        'public, s-maxage=300, stale-while-revalidate=60',
      );
    } catch (e) {
      const status = e instanceof UpstreamError ? e.status : 0;
      return json(
        { ok: false, error: 'upstream_error', message: upstreamMessage(status), ...emptyBody(period, now) },
        502,
        'no-store',
      );
    }
  },
};
