<script setup lang="ts">
import type { Series, Status } from "../statistics";

defineProps<{ regionName: string; metrics: Series[]; status: Status }>();
</script>

<template>
  <section class="screen-panel overview">
    <div class="panel-heading">
      <h2>{{ regionName }}概况</h2>
      <span>人口与经济</span>
    </div>
    <div class="metric-grid">
      <div
        v-for="metric in metrics"
        :key="metric.indicatorId"
        class="metric-card"
      >
        <span>{{ metric.name }}</span>
        <strong>{{ metric.latest?.value ?? "—" }}</strong>
        <small>{{
          status === "loading"
            ? "加载中"
            : status === "error"
              ? "数据加载失败"
              : metric.latest
                ? [
                    metric.latest?.period,
                    metric.latest?.unit,
                  ]
                    .filter(Boolean)
                    .join(" · ")
                : "暂无数据"
        }}</small>
      </div>
    </div>
  </section>
</template>

<style scoped lang="less">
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
  span {
    overflow: hidden;
    color: #7195a8;
    font-size: 12px;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
.metric-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 15px;
}
.metric-card {
  min-width: 0;
  padding: 12px;
  background: rgba(52, 144, 172, 0.08);
  border: 1px solid rgba(91, 185, 211, 0.1);
  span,
  small {
    display: block;
    color: #86a9b9;
    font-size: 12px;
    line-height: 1.5;
  }
  span {
    min-height: 3em;
  }
  strong {
    display: block;
    margin: 5px 0 3px;
    color: #75deef;
    font-size: clamp(18px, 1.25vw, 24px);
    font-weight: 500;
    line-height: 1.2;
    overflow-wrap: anywhere;
    font-variant-numeric: tabular-nums;
  }
  small {
    color: #688b9c;
  }
}
</style>
