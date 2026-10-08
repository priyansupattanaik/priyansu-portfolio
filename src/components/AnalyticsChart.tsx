import { useEffect, useRef } from 'react';
import * as echarts from 'echarts/core';
import type { EChartsCoreOption } from 'echarts/core';
import { LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { formatAxisValue, formatNumber, type Period, type SeriesPoint } from '../lib/analytics';

echarts.use([LineChart, GridComponent, TooltipComponent, CanvasRenderer]);

const COLORS = { visitors: '#14b8a6', pageviews: '#f43f5e' };
const FONT = "'Figtree', sans-serif";
const MONO = "'JetBrains Mono', 'Courier New', monospace";

const labelFmt = (period: Period) =>
  new Intl.DateTimeFormat(undefined, period === '24h' ? { hour: '2-digit', minute: '2-digit' } : { month: 'short', day: 'numeric' });
const tooltipFmt = (period: Period) =>
  new Intl.DateTimeFormat(
    undefined,
    period === '24h'
      ? { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
      : { year: 'numeric', month: 'short', day: 'numeric' },
  );

type TooltipParam = { dataIndex: number; seriesName: string; color: string; value: number };

function buildOption(period: Period, series: SeriesPoint[]): EChartsCoreOption {
  const labels = series.map((p) => labelFmt(period).format(new Date(p.timestamp)));
  const tipDate = tooltipFmt(period);
  const area = (color: string) => ({
    color: {
      type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
      colorStops: [
        { offset: 0, color: `${color}46` },
        { offset: 1, color: `${color}00` },
      ],
    },
  });
  const line = (name: string, color: string, values: number[]) => ({
    name,
    type: 'line',
    data: values,
    symbol: 'none',
    showSymbol: false,
    lineStyle: { width: 2, color, type: 'dotted' },
    itemStyle: { color },
    areaStyle: area(color),
    emphasis: { focus: 'series' },
  });
  return {
    backgroundColor: 'transparent',
    grid: { left: 10, right: 10, top: 24, bottom: 8, containLabel: true },
    legend: { show: false },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(26,27,28,0.55)',
      borderColor: '#444444',
      borderWidth: 1.5,
      padding: [8, 12],
      textStyle: { color: '#ffffff', fontFamily: FONT, fontSize: 12 },
      extraCssText: 'border-radius:0;border-style:dashed;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);',
      axisPointer: { type: 'line', lineStyle: { color: 'rgba(255,255,255,0.25)' } },
      formatter: (raw: unknown) => {
        const params = (Array.isArray(raw) ? raw : [raw]) as TooltipParam[];
        if (params.length === 0) return '';
        const point = series[params[0].dataIndex];
        const header = `<div style="color:#ffffff;font-family:${FONT};font-weight:500;margin-bottom:4px">${point ? tipDate.format(new Date(point.timestamp)) : ''}</div>`;
        const rows = params
          .map(
            (p) =>
              `<div style="display:flex;align-items:center;justify-content:space-between;gap:18px;line-height:1.7"><span style="display:inline-flex;align-items:center;gap:6px"><span style="width:8px;height:8px;border-radius:50%;background:${p.color};display:inline-block"></span><span style="color:#b3b3b3">${p.seriesName}</span></span><span style="font-family:${MONO};color:#ffffff">${formatNumber(Number(p.value) || 0)}</span></div>`,
          )
          .join('');
        return header + rows;
      },
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: labels,
      axisLine: { lineStyle: { color: '#444444' } },
      axisTick: { show: false },
      axisLabel: { color: '#999999', fontFamily: MONO, fontSize: 10, interval: 'auto', hideOverlap: true },
    },
    yAxis: {
      type: 'value',
      min: 0,
      splitNumber: 3,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: '#999999', fontFamily: MONO, fontSize: 10, formatter: (v: number) => formatAxisValue(v) },
      splitLine: { lineStyle: { color: 'rgba(255,255,255,0.08)' } },
    },
    series: [
      line('Visitors', COLORS.visitors, series.map((p) => p.visitors)),
      line('Page Views', COLORS.pageviews, series.map((p) => p.pageviews)),
    ],
  };
}

export default function AnalyticsChart({ period, series }: { period: Period; series: SeriesPoint[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const chart = echarts.init(el, undefined, { renderer: 'canvas' });
    chart.setOption(buildOption(period, series), { notMerge: true });
    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(el);
    return () => {
      ro.disconnect();
      chart.dispose();
    };
  }, [period, series]);

  return <div ref={ref} className="analytics-chart" role="img" aria-label={`${period} visitors and page views chart`} />;
}
