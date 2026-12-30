import { ref, shallowRef, watch } from "vue";
import provinceGeoJSON from "@/assets/provinceBoounds.json";
import snapshot from "./annual-2016-2025.json";
import { nationalMetrics, regionalMetrics, type Metric } from "./metrics";

interface DataRow {
  code: string;
  name: string;
  values?: {
    _id: string;
    value: string | number | null;
    du_name?: string;
    dt?: string;
    dt_name?: string;
  }[];
}

export interface Point {
  code: string;
  period: string;
  unit: string;
  value: number | null;
}

export interface Series extends Metric {
  points: Point[];
  latest?: Point;
}

export type Status = "loading" | "ready" | "error";

const provinces = provinceGeoJSON.features.flatMap(({ properties }) =>
  properties.name_value
    ? [{ text: properties.name, value: properties.name_value }]
    : [],
);

export function hasRegionalStatistics(region: string) {
  return provinces.some(({ text }) => text === region);
}

function numberFrom(raw: string | number | null | undefined) {
  if (raw == null || String(raw).trim() === "") return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

// 国家统计局 esData 年度数据。接口不可用时沿用相同的指标 ID 和单位。
const saved: Record<
  string,
  Record<string, { unit: string; years: Record<string, number> }>
> = snapshot;
type Query = { region: string } | { ranking: true };

function savedRows(target: Query): DataRow[] {
  const valuesFor = (name: string, year: string) =>
    Object.entries(saved[name] ?? {}).map(([_id, { unit, years }]) => ({
      _id,
      du_name: unit,
      value: years[year] ?? null,
      dt: year + "YY",
      dt_name: year + "年",
    }));
  if ("ranking" in target) {
    return provinces.map(({ text, value }) => ({
      name: text,
      code: value,
      values: valuesFor(text, "2025"),
    }));
  }
  return Array.from({ length: 10 }, (_, i) => {
    const year = String(2016 + i);
    return {
      code: year + "YY",
      name: year + "年",
      values: valuesFor(target.region, year),
    };
  });
}

// 按时间查询时每行是一年，按地区查询时每行是一个省级地区。
export function useStatistics(query: () => Query) {
  const rows = shallowRef<DataRow[]>([]);
  const status = ref<Status>("loading");
  const offline = ref(false);
  const attempt = ref(0);

  watch(
    [query, attempt],
    async ([target], _, onCleanup) => {
      const controller = new AbortController();
      const { signal } = controller;
      onCleanup(() => controller.abort());
      rows.value = [];
      offline.value = false;
      const ranking = "ranking" in target;
      const national = !ranking && target.region === "全国";
      const das = ranking
        ? provinces
        : national
          ? [{ text: "全国", value: "000000000000" }]
          : provinces.filter(({ text }) => text === target.region);
      if (!das.length) {
        status.value = "ready";
        return;
      }
      status.value = "loading";
      try {
        const response = await fetch(
          "/stats-api/dg/website/publicrelease/web/external/stream/esData",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]),
            body: JSON.stringify({
              cid: national
                ? "d153132154a549a78363017ef74ca784"
                : "5c072e1073514e448de4132760308fcf",
              rootId: national
                ? "884c062607104a91967b22742537f44f"
                : "c4d82af16c3d4f0cb4f09d4af7d5888e",
              indicatorIds: (national ? nationalMetrics : regionalMetrics).map(
                (m) => m.indicatorId,
              ),
              daCatalogId: "",
              das,
              showType: ranking ? "2" : "1",
              dts: "",
            }),
          },
        );
        if (!response.ok) throw new Error("Request failed");
        const result: { success?: boolean; data?: DataRow[] } =
          await response.json();
        if (result.success === false || !Array.isArray(result.data))
          throw new Error("Invalid response");
        if (signal.aborted) return;
        rows.value = result.data;
        status.value = "ready";
      } catch {
        if (signal.aborted) return;
        rows.value = savedRows(target);
        offline.value = true;
        status.value = rows.value.length ? "ready" : "error";
      }
    },
    { immediate: true },
  );

  return { rows, status, offline, retry: () => attempt.value++ };
}

export function annualSeries(rows: DataRow[], metrics: Metric[]): Series[] {
  const years = [...rows].sort((a, b) => a.code.localeCompare(b.code));
  return metrics.map((metric) => {
    const points = years.map(({ code, name, values }) => {
      const point = values?.find((item) => item._id === metric.indicatorId);
      return {
        code,
        period: name,
        unit: point?.du_name ?? "",
        value: numberFrom(point?.value),
      };
    });
    const latest = [...points].reverse().find((point) => point.value !== null);
    return { ...metric, points, latest };
  });
}

export function rankRegions(rows: DataRow[], metric: Metric) {
  const entries = rows.flatMap((row) => {
    const point = row.values?.find((item) => item._id === metric.indicatorId);
    const value = numberFrom(point?.value);
    if (!point?.dt || !point.du_name || value === null || value < 0) return [];
    return [
      {
        name: row.name.trim(),
        value,
        unit: point.du_name,
        code: point.dt,
        period: point.dt_name ?? point.dt,
      },
    ];
  });
  const latest = entries.sort((a, b) => b.code.localeCompare(a.code))[0];
  const sorted = entries
    .filter((item) => item.code === latest?.code && item.unit === latest.unit)
    .sort((a, b) => b.value - a.value);
  const max = sorted[0]?.value || 1;
  let rank = 0;
  return sorted.map((item, index) => {
    if (item.value !== sorted[index - 1]?.value) rank = index + 1;
    return { ...item, rank, width: (item.value / max) * 100 };
  });
}

export const signed = new Intl.NumberFormat("zh-CN", {
  signDisplay: "exceptZero",
  maximumFractionDigits: 2,
});
