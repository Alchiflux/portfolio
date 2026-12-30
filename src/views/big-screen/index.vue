<script setup lang="ts">
import LMap from "@/components/LMap.vue";
import SiderExpand from "@/components/SiderExpand.vue";
import OverviewPanel from "./components/OverviewPanel.vue";
import TrendPanel from "./components/TrendPanel.vue";
import ChangePanel from "./components/ChangePanel.vue";
import {
  annualSeries,
  hasRegionalStatistics,
  useStatistics,
} from "./statistics";
import ComparisonPanel from "./components/ComparisonPanel.vue";
import { nationalMetrics, regionalMetrics } from "./metrics";
import dayjs from "dayjs";
import { NButton, NIcon } from "naive-ui";
import { Plus, Minus, Focus2, ArrowLeft } from "@vicons/tabler";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

const now = ref(dayjs());
const map = ref<InstanceType<typeof LMap> | null>(null);
const region = ref("");
const mapError = ref("");
const selectedMetricIndex = ref(0);
const regionName = computed(() => region.value || "全国");
const showPanels = computed(
  () => !region.value || hasRegionalStatistics(region.value),
);
const national = useStatistics(() => ({ region: "全国" }));
const regional = useStatistics(() => ({ region: region.value }));
const current = computed(() => (region.value ? regional : national));
const nationalSeries = computed(() =>
  annualSeries(national.rows.value, nationalMetrics),
);
const metrics = computed(() =>
  region.value
    ? annualSeries(regional.rows.value, regionalMetrics)
    : nationalSeries.value,
);
const status = computed(() => current.value.status.value);
const time = computed(() => now.value.format("YYYY.MM.DD HH:mm:ss"));
let timer: ReturnType<typeof setInterval>;
onMounted(() => {
  timer = setInterval(() => {
    now.value = dayjs();
  }, 1000);
});
onBeforeUnmount(() => clearInterval(timer));
function backToNational() {
  region.value = "";
  map.value?.backToNational();
}
</script>

<template>
  <main class="screen-page">
    <div class="map">
      <LMap ref="map" @select="region = $event" @error="mapError = $event" />
    </div>
    <div class="map-shade" aria-hidden="true"></div>
    <header class="screen-header">
      <div class="header-side header-actions">
        <SiderExpand class="screen-expand" />
        <time>{{ time }}</time>
      </div>
      <div class="header-title">
        <h1>{{ region || "中国" }}人口与经济统计</h1>
        <span></span>
      </div>
      <div class="header-side header-side--right">数据来源：国家统计局</div>
    </header>

    <div class="screen-content" :class="{ 'map-only': !showPanels }">
      <div v-if="showPanels" class="side-column side-column--left">
        <OverviewPanel
          :region-name="regionName"
          :metrics="metrics"
          :status="status"
        />
        <TrendPanel
          v-model="selectedMetricIndex"
          :status="status"
          :metrics="metrics"
        />
      </div>

      <div v-if="region || mapError" class="map-top">
        <button v-if="region" type="button" @click="backToNational">
          <NIcon :size="16" :component="ArrowLeft" />返回全国
        </button>
        <p v-if="mapError" role="status">{{ mapError }}</p>
      </div>
      <div class="map-controls" role="group" aria-label="地图控制">
        <NButton
          text
          aria-label="放大地图"
          title="放大地图"
          @click="map?.zoomIn()"
        >
          <NIcon :size="22" :component="Plus" />
        </NButton>
        <NButton
          text
          aria-label="缩小地图"
          title="缩小地图"
          @click="map?.zoomOut()"
        >
          <NIcon :size="22" :component="Minus" />
        </NButton>
        <NButton
          text
          aria-label="重置地图范围"
          title="重置地图范围"
          @click="map?.resetView()"
        >
          <NIcon :size="20" :component="Focus2" />
        </NButton>
      </div>

      <div v-if="showPanels" class="side-column side-column--right">
        <ChangePanel
          v-model="selectedMetricIndex"
          :metrics="metrics"
          :status="status"
          :offline="current.offline.value"
          @retry="current.retry()"
        />
        <ComparisonPanel
          :region-name="regionName"
          :metric-index="selectedMetricIndex"
          :national="nationalSeries[selectedMetricIndex]"
        />
      </div>
    </div>
  </main>
</template>

<style scoped lang="less">
.screen-page {
  container: screen / inline-size;
  --map-height: 440px;
  position: relative;
  height: 100%;
  min-height: 600px;
  overflow: hidden;
  color: #d8f1ff;
  background: #061321;
}
.map,
.map-shade {
  position: absolute;
  inset: 0;
}
.map :deep(#map) {
  background: #071624;
}
.map-shade {
  pointer-events: none;
  background:
    linear-gradient(
      90deg,
      rgba(3, 14, 27, 0.87),
      transparent 35%,
      transparent 65%,
      rgba(3, 14, 27, 0.87)
    ),
    linear-gradient(
      180deg,
      rgba(3, 14, 27, 0.8),
      transparent 25%,
      transparent 75%,
      rgba(3, 14, 27, 0.8)
    );
}
.screen-header {
  position: relative;
  z-index: 1;
  height: 88px;
  display: grid;
  grid-template-columns: 1fr min(42%, 500px) 1fr;
  align-items: start;
  padding: 0 28px;
  background: linear-gradient(
    180deg,
    rgba(3, 13, 26, 0.97),
    rgba(5, 20, 35, 0.74) 72%,
    transparent
  );
}
.header-side {
  padding-top: 27px;
  color: #88aabc;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.header-side--right {
  text-align: right;
}
.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-top: 18px;
  min-height: 54px;
  white-space: nowrap;
}
.header-actions .screen-expand {
  color: #84edff;
  border: 1px solid rgba(87, 217, 236, 0.6);
  background: rgba(6, 37, 56, 0.95);
  box-shadow: inset 0 0 12px rgba(87, 217, 236, 0.12);
  &:hover,
  &:focus-visible {
    color: #fff;
    border-color: #64d9ec;
    background: #125369;
  }
}
.header-title {
  text-align: center;
  h1 {
    margin: 14px 0 9px;
    color: #effbff;
    font-size: 24px;
    font-weight: 600;
    letter-spacing: 4px;
    text-shadow: 0 0 22px rgba(74, 206, 244, 0.55);
  }
  span {
    display: block;
    height: 12px;
    border-top: 1px solid rgba(75, 213, 242, 0.55);
    background: linear-gradient(
      90deg,
      transparent,
      rgba(35, 185, 221, 0.28),
      transparent
    );
    clip-path: polygon(0 0, 100% 0, 95% 100%, 5% 100%);
  }
}
.screen-content {
  --side-width: clamp(220px, 26%, 350px);
  position: absolute;
  z-index: 1;
  inset: 100px 24px 24px;
  pointer-events: none;
}
.side-column {
  position: absolute;
  top: 0;
  bottom: 0;
  width: var(--side-width);
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.side-column--left {
  left: 0;
}
.side-column--right {
  right: 0;
  font-variant-numeric: tabular-nums;
  :deep(.panel-heading) {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 4px;
    padding-bottom: 13px;
    border-bottom: 1px solid rgba(89, 180, 205, 0.2);
    color: #89afc2;
    font-size: 12px;
    h2 {
      margin: 0;
      color: #d8f1ff;
      font-size: 15px;
      font-weight: 600;
      &::before {
        content: "";
        display: inline-block;
        width: 3px;
        height: 15px;
        margin-right: 9px;
        vertical-align: -2px;
        background: #57d9ec;
        box-shadow: 0 0 10px #40d1ec;
      }
    }
  }
  :deep(.message) {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    gap: 10px;
    color: #91b5c5;
    font-size: 13px;
  }
}
.screen-panel {
  position: relative;
  padding: 18px;
  pointer-events: auto;
  border: 1px solid rgba(88, 182, 211, 0.24);
  background: linear-gradient(
    135deg,
    rgba(10, 35, 54, 0.96),
    rgba(5, 22, 38, 0.9)
  );
  box-shadow: inset 0 0 28px rgba(20, 111, 144, 0.08);
  &::before,
  &::after {
    content: "";
    position: absolute;
    width: 16px;
    height: 16px;
    pointer-events: none;
  }
  &::before {
    top: -1px;
    left: -1px;
    border-top: 2px solid #55d6ed;
    border-left: 2px solid #55d6ed;
  }
  &::after {
    right: -1px;
    bottom: -1px;
    border-right: 2px solid #55d6ed;
    border-bottom: 2px solid #55d6ed;
  }
}
.map-top {
  position: absolute;
  top: 4px;
  left: calc(var(--side-width) + 22px);
  pointer-events: auto;
  p {
    margin: 7px 0 0;
    color: #a1c3d0;
    font-size: 12px;
  }
  button {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 9px;
    border: 1px solid rgba(98, 190, 213, 0.35);
    color: #b9eaf3;
    background: rgba(6, 29, 46, 0.85);
    cursor: pointer;
  }
}
.map-controls {
  position: absolute;
  right: calc(var(--side-width) + 22px);
  bottom: 0;
  display: flex;
  flex-direction: column;
  border: 1px solid rgba(98, 190, 213, 0.45);
  border-radius: 8px;
  overflow: hidden;
  background: rgba(6, 29, 46, 0.95);
  box-shadow: 0 4px 16px rgba(0, 10, 20, 0.35);
  pointer-events: auto;
  button {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    color: #c6f2fc;
    &:hover,
    &:focus-visible {
      color: #fff;
      background: rgba(87, 217, 236, 0.2);
    }
    &:active {
      background: rgba(87, 217, 236, 0.34);
    }
    & + button {
      box-shadow: inset 0 1px rgba(98, 190, 213, 0.25);
    }
  }
}
.map-top button:hover,
.map-top button:focus-visible {
  color: #fff;
  border-color: #64d9ec;
}
@media (min-width: 701px) and (max-width: 1200px),
  (min-width: 701px) and (max-height: 740px) {
  .side-column--right .screen-panel {
    padding: 10px 12px;
  }
  .side-column--right :deep(.panel-heading) {
    padding-bottom: 8px;
    h2 {
      font-size: 13px;
    }
    span {
      font-size: 11px;
    }
  }
}
@container screen (max-width: 1000px) {
  .screen-header {
    grid-template-columns: 1fr auto 1fr;
    padding: 0 16px;
  }
  .header-title h1 {
    font-size: 20px;
  }
}
@media (max-width: 1000px) {
  .screen-content {
    inset: 90px 14px 16px;
  }
  .side-column {
    width: 220px;
  }
  .screen-panel {
    padding: 13px;
  }
  .map-top {
    left: 235px;
  }
  .map-controls {
    right: 235px;
  }
}
@media (min-width: 701px) {
  .map-only .map-top {
    left: 0;
  }
  .map-only .map-controls {
    right: 0;
  }
}
@media (max-width: 700px) {
  .screen-page {
    height: auto;
    min-height: 100%;
    overflow: visible;
    padding-bottom: 16px;
  }
  .map {
    position: relative;
    height: var(--map-height);
  }
  .map-shade {
    display: none;
  }
}
@container screen (max-width: 700px) {
  .screen-header {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 68px;
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
    padding: 0 12px;
    text-align: center;
    &:has(.screen-expand) {
      grid-template-columns: 40px 1fr 40px;
      .header-title,
      .header-side--right {
        grid-column: 2;
      }
    }
  }
  .header-title h1 {
    margin: 12px 0 4px;
    font-size: 18px;
    letter-spacing: 1px;
  }
  .header-title span {
    display: none;
  }
  .header-actions {
    grid-row: 1 / 3;
    padding-top: 14px;
    min-height: 0;
  }
  .header-actions:not(:has(.screen-expand)),
  .header-actions time {
    display: none;
  }
  .header-side--right {
    display: block;
    padding-top: 0;
    font-size: 11px;
  }
}
@container screen (max-width: 280px) {
  .screen-header {
    padding: 0 4px;
  }
  .header-title h1 {
    margin-top: 4px;
    font-size: 13px;
    letter-spacing: 0;
  }
  .header-side--right {
    font-size: 10px;
  }
}
@media (max-width: 700px) {
  .screen-content {
    position: static;
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 0 12px;
  }
  .side-column {
    position: static;
    width: 100%;
    gap: 12px;
  }
  .side-column--left {
    order: 1;
  }
  .side-column--right {
    order: 2;
  }
  .map-top {
    top: 75px;
    left: 16px;
  }
  .map-controls {
    top: calc(var(--map-height) - 24px);
    transform: translateY(-100%);
    right: 12px;
    bottom: auto;
  }
  .empty-chart {
    min-height: 120px;
  }
  .screen-panel {
    pointer-events: auto;
  }
}
</style>
