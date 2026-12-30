<script setup lang="ts">
import { NButton } from "naive-ui";
import { computed } from "vue";
import { regionalMetrics } from "../metrics";
import { rankRegions, useStatistics, type Series } from "../statistics";

const props = defineProps<{
  regionName: string;
  metricIndex: number;
  national?: Series;
}>();

const { rows, status, offline, retry } = useStatistics(() => ({ ranking: true }));
const titles = ["常住人口", "地区生产总值", "人均GDP", "人均可支配收入"];
const ranking = computed(() => rankRegions(rows.value, regionalMetrics[props.metricIndex]!));
const first = computed(() => ranking.value[0]);
const selected = computed(() => ranking.value.find(item => item.name === props.regionName));

const comparison = computed(() => {
  const local = selected.value;
  if (!local) return;
  const country = props.national?.points.find(point =>
    point.code === local.code && point.unit === local.unit,
  );
  if (country?.value == null || country.value <= 0) return;
  const difference = local.value - country.value;
  const nationalValue = country.value.toLocaleString("zh-CN") + " " + country.unit;
  if (props.metricIndex < 2) {
    return {
      nationalValue,
      label: "占全国比重",
      value: (100 * local.value / country.value).toFixed(2) + "%",
    };
  }
  return {
    nationalValue,
    label: difference === 0 ? "与全国相比" : difference > 0 ? "高于全国" : "低于全国",
    value: difference === 0 ? "持平" : Math.abs(difference).toLocaleString("zh-CN") + " " + local.unit,
  };
});
</script>

<template>
  <section class="screen-panel comparison-panel">
    <div class="panel-heading">
      <h2>{{ titles[metricIndex] }}排名</h2>
      <span v-if="first">{{ first.period }} · {{ first.unit }}</span>
    </div>

    <div v-if="!first" class="message" role="status">
      {{ status === "loading" ? "正在加载省级排名" : status === "error" ? "省级排名加载失败" : "暂无省级排名数据" }}
      <NButton v-if="status === 'error'" text color="#75deef" @click="retry">重试</NButton>
    </div>
    <template v-else>
      <div v-if="regionName !== '全国'" class="region-summary">
        <template v-if="selected">
          <span>{{ regionName }} · 第 {{ selected.rank }} 名</span>
          <strong>{{ selected.value.toLocaleString("zh-CN") }} {{ selected.unit }}</strong>
          <template v-if="comparison">
            <span>全国</span>
            <span>{{ comparison.nationalValue }}</span>
            <span>{{ comparison.label }}</span>
            <strong>{{ comparison.value }}</strong>
          </template>
        </template>
        <span v-else>{{ regionName }}暂无排名</span>
      </div>
      <ol :key="metricIndex" tabindex="0" :aria-label="regionalMetrics[metricIndex]?.name + '省级排名'">
        <li
          v-for="item in ranking"
          :key="item.name"
          :class="{ active: item.name === regionName }"
        >
          <span class="rank" :class="{ leading: item.rank <= 3 }">{{ item.rank }}</span>
          <div>
            <div class="label">
              <span>{{ item.name }}</span>
              <strong>{{ item.value.toLocaleString("zh-CN") }}</strong>
            </div>
            <div class="track" aria-hidden="true">
              <div :style="{ width: item.width + '%' }"></div>
            </div>
          </div>
        </li>
      </ol>
    </template>
    <footer>
      <NButton
        v-if="offline"
        text
        size="tiny"
        color="#89afc2"
        title="当前显示本地数据，点击重新加载排名"
        aria-label="重新加载排名"
        @click="retry"
      >离线 ↻</NButton>
      <span v-if="first">{{ ranking.length }} 个地区</span>
    </footer>
  </section>
</template>

<style scoped lang="less">
.comparison-panel {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}
.region-summary {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 4px;
  margin-top: 10px;
  padding: 8px;
  color: #b8e4f1;
  background: rgba(42, 169, 203, 0.12);
  font-size: 12px;
  :nth-child(even) { text-align: right; }
  strong { color: #63e4ed; }
}
ol {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  margin: 6px -5px 0 0;
  padding: 0 5px 0 0;
  list-style: none;
  scrollbar-width: thin;
  scrollbar-color: #30586c transparent;
  &:focus-visible { outline: 1px solid #57d9ec; }
}
li {
  display: grid;
  grid-template-columns: 23px 1fr;
  gap: 9px;
  padding: clamp(6px, 1vh, 13px) 0;
  font-size: 13px;
  color: #c2dfea;
  &.active {
    color: #68eddf;
    .track div { background: #60e2d8; }
  }
}
.rank {
  text-align: center;
  color: #8eb1c3;
  font-style: italic;
  font-weight: 600;
  &.leading {
    color: #ffcf87;
    background: rgba(233, 168, 69, 0.13);
    align-self: start;
    border-radius: 2px;
  }
}
.label {
  display: flex;
  justify-content: space-between;
  gap: 5px;
  strong {
    color: #dbf6ff;
    font-weight: 500;
    white-space: nowrap;
  }
}
.track {
  margin-top: 5px;
  height: 5px;
  background: rgba(87, 173, 210, 0.13);
  div {
    height: 100%;
    background: linear-gradient(90deg, #267abe, #57dbef);
  }
}
footer {
  display: flex;
  justify-content: space-between;
  gap: 4px;
  padding-top: 10px;
  border-top: 1px solid rgba(89, 180, 205, 0.2);
  color: #81a5b8;
  font-size: 12px;
}
@container (max-width: 230px) {
  li, footer { font-size: 11px; }
  li { gap: 4px; }
  .region-summary {
    padding-inline: 4px;
    font-size: 11px;
  }
}
@media (max-height: 800px) and (min-width: 701px) {
  .region-summary { margin-top: 4px; padding-block: 4px; row-gap: 1px; }
  footer { padding-top: 4px; }
  li { padding-block: 4px; }
  .track { margin-top: 3px; height: 4px; }
}
@media (max-width: 700px) {
  .comparison-panel { flex: none; height: 440px; }
}
</style>
