import { useEffect, useRef } from "react";
import { init, use, type EChartsCoreOption } from "echarts/core";
import {
  GridComponent,
  TooltipComponent,
  AriaComponent,
} from "echarts/components";
import { LineChart, BarChart, PieChart, ScatterChart } from "echarts/charts";
import { SVGRenderer } from "echarts/renderers";
use([
  GridComponent,
  TooltipComponent,
  AriaComponent,
  LineChart,
  BarChart,
  PieChart,
  ScatterChart,
  SVGRenderer,
]);

export const colors = ["#127e79", "#eca449"];
export const grid = { left: 45, right: 19, top: 17, bottom: 32 };
export const axis = {
  axisTick: { show: false },
  axisLine: { show: false },
  axisLabel: { color: "#65717b", fontSize: 11, hideOverlap: true },
  splitLine: { lineStyle: { type: "dashed", color: "#e3e6e8" } },
};
export type Hit = { name: string; dataIndex: number; seriesIndex: number };
export function Chart({
  option,
  label,
  onClick,
  height = 226,
}: {
  option: EChartsCoreOption;
  label: string;
  onClick?: (p: Hit) => void;
  height?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const chart = init(el, null, { renderer: "svg" });
    chart.setOption({
      animation: false,
      color: colors,
      textStyle: { fontFamily: "DM Sans Variable, sans-serif" },
      ...option,
    });
    if (onClick) chart.on("click", (e) => onClick(e as Hit));
    const observer = new ResizeObserver(() => chart.resize());
    observer.observe(el);
    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, [option, onClick]);
  return (
    <div
      role="img"
      aria-label={label}
      className="chart"
      style={{ height }}
      ref={ref}
    />
  );
}
export const tooltip = {
  confine: true,
  renderMode: "richText",
  backgroundColor: "#142b3e",
  borderWidth: 0,
  textStyle: { color: "#fff", fontSize: 13 },
  padding: 12,
};
