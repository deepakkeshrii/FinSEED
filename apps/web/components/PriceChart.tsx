"use client";

import { useEffect, useRef } from "react";
import { CandlestickSeries, createChart, type IChartApi } from "lightweight-charts";
import type { PriceBar } from "@finseed/shared-types";

/** Renders daily OHLCV history as a candlestick chart. Always HISTORICAL data (see DataProvenanceBadge beside it). */
export function PriceChart({ bars }: { bars: PriceBar[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const chart = createChart(container, {
      height: 360,
      layout: { background: { color: "transparent" }, textColor: "#495057" },
      grid: { vertLines: { color: "#eef1f0" }, horzLines: { color: "#eef1f0" } },
      timeScale: { borderColor: "#d8dedb" },
      rightPriceScale: { borderColor: "#d8dedb" },
    });
    chartRef.current = chart;

    const series = chart.addSeries(CandlestickSeries, {
      upColor: "#0f5c4a",
      downColor: "#b3261e",
      borderVisible: false,
      wickUpColor: "#0f5c4a",
      wickDownColor: "#b3261e",
    });
    series.setData(
      bars.map((bar) => ({
        time: bar.date,
        open: Number(bar.open),
        high: Number(bar.high),
        low: Number(bar.low),
        close: Number(bar.close),
      })),
    );
    chart.timeScale().fitContent();

    const handleResize = () => chart.applyOptions({ width: container.clientWidth });
    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
      chartRef.current = null;
    };
  }, [bars]);

  if (bars.length === 0) {
    return (
      <p className="text-muted">
        No historical price data yet for this instrument — the bhavcopy ingestion job hasn&apos;t
        been run against it.
      </p>
    );
  }

  return <div ref={containerRef} />;
}
