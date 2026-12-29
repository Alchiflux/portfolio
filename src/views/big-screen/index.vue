<script setup lang="ts">
import LMap from "@/components/LMap.vue";
import dayjs from "dayjs";
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

const now = ref(dayjs());
const map = ref<InstanceType<typeof LMap> | null>(null);
const region = ref("");
const selectedMetric = ref("常住人口");
const metrics = [
  "常住人口",
  "地区生产总值",
  "人均生产总值",
  "居民人均可支配收入",
];
const regionName = computed(() => region.value || "全国");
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
  map.value?.resetView();
}
</script>

<template>
  <main class="screen-page">
    <div class="map"><LMap ref="map" @select="region = $event" /></div>
    <div class="map-shade" aria-hidden="true"></div>
    <header class="screen-header">
      <div class="header-side">{{ time }}</div>
      <div class="header-title">
        <h1>中国人口与经济统计</h1>
        <span></span>
      </div>
      <div class="header-side header-side--right">统计数据尚未接入</div>
    </header>

    <div class="screen-content">
      <div class="side-column side-column--left">
        <section class="screen-panel overview">
          <div class="panel-heading">
            <h2>{{ regionName }}概况</h2>
            <span>人口与经济</span>
          </div>
          <div class="metric-grid">
            <div v-for="metric in metrics" :key="metric" class="metric-card">
              <span>{{
                !region && metric === "地区生产总值" ? "国内生产总值" : metric
              }}</span
              ><strong>—</strong><small>暂无数据</small>
            </div>
          </div>
        </section>
        <section class="screen-panel trend-panel">
          <div class="panel-heading">
            <h2>{{ selectedMetric }}趋势</h2>
            <span>{{ regionName }}</span>
          </div>
          <div class="empty-chart"><span>暂无历史数据</span></div>
        </section>
      </div>

      <div class="map-top">
        <div class="location">
          <button v-if="region" type="button" @click="backToNational">
            ← 返回全国</button
          ><span v-else>全国</span><strong v-if="region">{{ region }}</strong>
        </div>
        <p>{{ region ? "点击其他省份切换地区" : "点击地图查看省级数据" }}</p>
      </div>
      <div class="map-bottom">
        <div class="metric-selector" aria-label="选择统计指标">
          <span>统计指标</span
          ><button
            v-for="metric in metrics"
            :key="metric"
            type="button"
            :class="{ active: selectedMetric === metric }"
            :aria-pressed="selectedMetric === metric"
            @click="selectedMetric = metric"
          >
            {{ metric }}
          </button>
        </div>
        <div class="map-controls" aria-label="地图控制">
          <button
            type="button"
            aria-label="放大地图"
            title="放大地图"
            @click="map?.zoomIn()"
          >
            +
          </button>
          <button
            type="button"
            aria-label="缩小地图"
            title="缩小地图"
            @click="map?.zoomOut()"
          >
            −
          </button>
          <button
            type="button"
            aria-label="重置地图范围"
            title="重置地图范围"
            @click="backToNational"
          >
            ⌖
          </button>
        </div>
      </div>

      <div class="side-column side-column--right">
        <section class="screen-panel comparison-panel">
          <div class="panel-heading">
            <h2>{{ region ? "全国比较" : "省份比较" }}</h2>
            <span>{{ selectedMetric }}</span>
          </div>
          <div v-if="region" class="comparison-summary">
            <div><span>全国排名</span><strong>—</strong></div>
            <div><span>全国数据</span><strong>—</strong></div>
          </div>
          <div class="empty-chart comparison-empty">
            <span>{{ region ? "暂无比较数据" : "暂无省份数据" }}</span>
          </div>
        </section>
        <section class="screen-panel source-panel">
          <div class="panel-heading"><h2>数据说明</h2></div>
          <dl>
            <div>
              <dt>统计年份</dt>
              <dd>暂无</dd>
            </div>
            <div>
              <dt>数据来源</dt>
              <dd>尚未接入</dd>
            </div>
            <div>
              <dt>统计口径</dt>
              <dd>尚未接入</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  </main>
</template>

<style scoped lang="less">
.screen-page {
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
  grid-template-columns: 1fr minmax(300px, 500px) 1fr;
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
  position: absolute;
  z-index: 1;
  inset: 100px 24px 24px;
  pointer-events: none;
}
.side-column {
  position: absolute;
  top: 0;
  bottom: 0;
  width: min(300px, 25%);
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.side-column--left {
  left: 0;
}
.side-column--right {
  right: 0;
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
  grid-template-columns: 1fr 1fr;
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
  }
  strong {
    display: block;
    margin: 8px 0 3px;
    color: #75deef;
    font-size: 24px;
    font-weight: 500;
    line-height: 1;
  }
  small {
    color: #688b9c;
  }
}
.trend-panel,
.comparison-panel {
  flex: 1;
  min-height: 150px;
  display: flex;
  flex-direction: column;
}
.empty-chart {
  position: relative;
  flex: 1;
  min-height: 105px;
  display: grid;
  place-items: center;
  margin-top: 16px;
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
.comparison-summary {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 14px;
  div {
    padding: 10px;
    background: rgba(52, 144, 172, 0.08);
  }
  span,
  strong {
    display: block;
  }
  span {
    color: #86a9b9;
    font-size: 12px;
  }
  strong {
    margin-top: 5px;
    color: #75deef;
    font-size: 20px;
    font-weight: 500;
  }
}
.source-panel dl {
  margin: 12px 0 0;
  font-size: 12px;
  div {
    display: flex;
    justify-content: space-between;
    padding: 7px 0;
  }
  dt {
    color: #779bad;
  }
  dd {
    margin: 0;
    color: #b4d0dc;
  }
}
.map-top {
  position: absolute;
  top: 4px;
  left: calc(min(300px, 25%) + 22px);
  pointer-events: auto;
  p {
    margin: 7px 0 0;
    color: #a1c3d0;
    font-size: 12px;
  }
}
.location {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #d7f7ff;
  font-size: 17px;
  font-weight: 600;
  button {
    padding: 5px 9px;
    border: 1px solid rgba(98, 190, 213, 0.35);
    color: #b9eaf3;
    background: rgba(6, 29, 46, 0.85);
    cursor: pointer;
  }
}
.map-bottom {
  position: absolute;
  right: calc(min(300px, 25%) + 22px);
  bottom: 0;
  left: calc(min(300px, 25%) + 22px);
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 10px;
  pointer-events: auto;
}
.metric-selector {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  padding: 9px;
  background: rgba(5, 24, 40, 0.9);
  border: 1px solid rgba(88, 182, 211, 0.24);
  span {
    padding: 0 5px;
    color: #8aaebd;
    font-size: 12px;
  }
  button {
    padding: 5px 8px;
    border: 1px solid transparent;
    color: #a8c6d3;
    background: transparent;
    font-size: 12px;
    cursor: pointer;
  }
  button.active {
    border-color: rgba(86, 210, 231, 0.5);
    color: #baf6ff;
    background: rgba(59, 184, 207, 0.16);
  }
}
.map-controls {
  display: flex;
  gap: 5px;
  button {
    width: 34px;
    height: 34px;
    border: 1px solid rgba(98, 190, 213, 0.35);
    color: #c6f2fc;
    background: rgba(6, 29, 46, 0.9);
    font-size: 21px;
    cursor: pointer;
  }
}
button:hover,
button:focus-visible {
  color: #fff;
  border-color: #64d9ec;
}
@media (max-width: 1000px) {
  .screen-header {
    grid-template-columns: 1fr auto 1fr;
    padding: 0 16px;
  }
  .header-title h1 {
    font-size: 20px;
  }
  .header-side--right {
    font-size: 0;
  }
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
  .map-bottom {
    left: 235px;
    right: 235px;
  }
  .metric-selector span {
    width: 100%;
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
    height: 440px;
  }
  .map-shade {
    display: none;
  }
  .screen-header {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 68px;
    display: block;
    text-align: center;
  }
  .header-title h1 {
    margin: 12px 0 4px;
    font-size: 18px;
  }
  .header-side {
    display: none;
  }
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
  .map-bottom {
    top: 315px;
    bottom: auto;
    left: 12px;
    right: 12px;
  }
  .metric-selector {
    max-width: calc(100% - 120px);
  }
  .metric-selector span {
    width: 100%;
  }
  .metric-selector button {
    padding: 4px;
  }
  .metric-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .empty-chart {
    min-height: 120px;
  }
  .screen-panel {
    pointer-events: auto;
  }
}
</style>
