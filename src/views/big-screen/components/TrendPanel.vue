<script setup lang="ts">
import { LineChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import * as echarts from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import type { Series, Status } from "../statistics";

echarts.use([LineChart, GridComponent, TooltipComponent, CanvasRenderer]);

const props = defineProps<{ metrics: Series[]; status: Status }>();
const selectedMetricIndex = defineModel<number>({ required: true });
const chartElement = ref<HTMLDivElement | null>(null);
const points = computed(() => props.metrics[selectedMetricIndex.value]?.points ?? []);
const status = computed(() =>
  props.status === "ready" && !points.value.some(point => point.value !== null)
    ? "empty"
    : props.status,
);
let chart: echarts.ECharts | undefined;
let resizeObserver: ResizeObserver | undefined;

function renderChart() {
  if (!chart) return;
  const unit = points.value.find((point) => point.unit)?.unit ?? "";
  chart.setOption({
    grid: { left: 8, right: 16, top: 28, bottom: 8, containLabel: true },
    tooltip: { trigger: "axis", valueFormatter: (value: unknown) => `${value ?? "—"}${unit}` },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: points.value.map((point) => point.period),
      axisLine: { lineStyle: { color: "#426b7d" } },
      axisTick: { show: false },
      axisLabel: { color: "#86a9b9", fontSize: 10, hideOverlap: true },
    },
    yAxis: {
      type: "value",
      name: unit,
      nameTextStyle: { color: "#86a9b9", fontSize: 10 },
      scale: true,
      splitNumber: 3,
      axisLabel: { color: "#86a9b9", fontSize: 10 },
      splitLine: { lineStyle: { color: "rgba(105, 170, 190, 0.15)" } },
    },
    series: [{
      type: "line",
      data: points.value.map((point) => point.value),
      symbol: "circle",
      symbolSize: 5,
      lineStyle: { color: "#57d9ec", width: 2 },
      itemStyle: { color: "#57d9ec" },
      areaStyle: { color: "rgba(87, 217, 236, 0.12)" },
    }],
  }, true);
}

onMounted(() => {
  if (!chartElement.value) return;
  chart = echarts.init(chartElement.value);
  resizeObserver = new ResizeObserver(() => chart?.resize());
  resizeObserver.observe(chartElement.value);
  renderChart();
});
onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  chart?.dispose();
});

watch(points, () => {
  if (status.value !== "ready") return;
  chart?.resize();
  renderChart();
}, { flush: "post" });
</script>

<template>
  <section class="screen-panel trend-panel">
    <div class="panel-heading">
      <h2>指标趋势</h2>
      <select v-model="selectedMetricIndex" aria-label="选择统计指标">
        <option v-for="(item, index) in metrics" :key="item.indicatorId" :value="index">
          {{ item.name }}
        </option>
      </select>
    </div>
    <div class="chart-area">
      <div ref="chartElement" class="chart" v-show="status === 'ready'"></div>
      <div v-if="status !== 'ready'" class="empty-chart" role="status">
        <span>{{ status === "loading" ? "加载中" : status === "error" ? "数据加载失败" : "暂无历史数据" }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped lang="less">
.trend-panel {
  flex: 1;
  min-height: 150px;
  display: flex;
  flex-direction: column;
}
.panel-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 13px;
  border-bottom: 1px solid rgba(89, 180, 205, 0.2);
  h2 {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
    white-space: nowrap;
  }
  h2::before {
    content: "";
    display: inline-block;
    width: 3px;
    height: 15px;
    margin-right: 9px;
    vertical-align: -2px;
    background: #57d9ec;
    box-shadow: 0 0 10px #40d1ec;
  }
  select {
    min-width: 0;
    max-width: 60%;
    padding: 4px 6px;
    border: 1px solid rgba(98, 190, 213, 0.35);
    border-radius: 2px;
    color: #b9eaf3;
    background: #0a2131;
    font-size: 12px;
    cursor: pointer;
  }
  select:focus-visible {
    outline: 2px solid #64d9ec;
    outline-offset: 2px;
  }
}
.chart-area {
  position: relative;
  flex: 1;
  min-height: 121px;
  margin-top: 16px;
}
.chart {
  width: 100%;
  height: 100%;
  position: absolute;
  inset: 0;
}
.empty-chart {
  position: relative;
  flex: 1;
  min-height: 105px;
  display: grid;
  place-items: center;
  height: 100%;
  color: #7295a7;
  font-size: 12px;
  background: repeating-linear-gradient(
    to bottom,
    transparent 0,
    transparent calc(25% - 1px),
    rgba(105, 170, 190, 0.1) calc(25% - 1px),
    rgba(105, 170, 190, 0.1) 25%
  );
  span {
    padding: 6px 10px;
    background: #0a2131;
  }
}
@media (max-width: 700px) {
  .chart-area {
    min-height: 136px;
  }
}
</style>
