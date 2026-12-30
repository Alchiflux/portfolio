<script setup lang="ts">
import { NButton } from "naive-ui";
import { computed } from "vue";
import { signed, type Series, type Status } from "../statistics";

const props = defineProps<{ metrics: Series[]; status: Status; offline: boolean }>();
const selected = defineModel<number>({ required: true });
defineEmits<{ retry: [] }>();
const labels = ["年末人口", "GDP（现价）", "人均GDP（现价）", "人均可支配收入"];

const percent = new Intl.NumberFormat("zh-CN", {
  style: "percent",
  signDisplay: "exceptZero",
  minimumFractionDigits: 2,
});

function yearChange({ points, latest }: Series) {
  if (latest?.value == null || !latest.unit) return;
  const previous = points.find(point =>
    point.code === (Number.parseInt(latest.code) - 1) + "YY",
  );
  if (previous?.value == null || previous.unit !== latest.unit) return;
  const delta = latest.value - previous.value;
  return {
    delta,
    amount: signed.format(delta) + " " + latest.unit,
    rate: previous.value > 0 ? percent.format(delta / previous.value) : "—",
  };
}

function sparkline({ points, latest }: Series) {
  const values = points.map(p => p.unit === latest?.unit ? p.value : null);
  const numbers = values.filter(value => value !== null);
  if (numbers.length < 2) return "";
  const min = Math.min(...numbers);
  const range = Math.max(...numbers) - min;
  return values.map((value, i) => {
    if (value === null) return "";
    const x = (i / (values.length - 1)) * 80;
    const y = range ? 24 - ((value - min) / range) * 22 : 13;
    return (values[i - 1] == null ? "M" : "L") + x + " " + y;
  }).join(" ");
}

const rows = computed(() => props.metrics.map(metric => ({
  ...metric,
  change: yearChange(metric),
  path: sparkline(metric),
})));
const period = computed(() => {
  const periods = new Set(rows.value.map(row => row.latest?.period).filter(Boolean));
  return periods.size === 1 ? [...periods][0] : "";
});
</script>

<template>
  <section class="screen-panel changes">
    <div class="panel-heading">
      <h2>指标同比变化</h2>
      <span>
        {{ period }}
        <NButton
          v-if="offline"
          text
          size="tiny"
          color="#89afc2"
          title="当前显示本地数据，点击重新加载年度数据"
          aria-label="重新加载年度数据"
          @click="$emit('retry')"
        >离线 ↻</NButton>
      </span>
    </div>
    <div v-if="status !== 'ready'" class="message" role="status">
      {{ status === "loading" ? "正在加载年度数据" : "年度数据加载失败" }}
      <NButton v-if="status === 'error'" text color="#75deef" @click="$emit('retry')">重试</NButton>
    </div>
    <div v-else class="changes-list">
      <button
        v-for="(row, index) in rows"
        :key="row.indicatorId"
        type="button"
        :aria-pressed="selected === index"
        :class="{ negative: (row.change?.delta ?? 0) < 0 }"
        :title="'查看' + row.name + '趋势和省级排名'"
        @click="selected = index"
      >
        <span>
          {{ labels[index] }}
          <small>
            {{ !period && row.latest ? row.latest.period + " · " : "" }}
            {{ row.change?.amount ?? (row.latest ? "暂无同比数据" : "暂无数据") }}
          </small>
        </span>
        <svg viewBox="-2 -2 84 30" aria-hidden="true">
          <path
            :d="row.path"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            vector-effect="non-scaling-stroke"
            fill="none"
          />
        </svg>
        <strong>{{ row.change?.rate ?? "—" }}</strong>
      </button>
    </div>
  </section>
</template>

<style scoped lang="less">
.changes {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  min-height: 290px;
}
.changes-list {
  display: grid;
  gap: 4px;
  margin-top: 10px;
  button {
    --accent: #5ee3cf;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 21% 68px;
    align-items: center;
    gap: 6px;
    min-height: 55px;
    padding: 5px 8px;
    text-align: left;
    color: #c4e1ec;
    background: transparent;
    border: none;
    border-left: 2px solid transparent;
    cursor: pointer;
    &.negative { --accent: #ffad84; }
    &:hover { background: rgba(74, 183, 220, 0.08); }
    &[aria-pressed="true"] {
      color: #ecfcff;
      border-color: #57d9ec;
      background: linear-gradient(90deg, rgba(44, 171, 211, 0.22), rgba(44, 171, 211, 0.06));
    }
    &:focus-visible { outline: 1px solid #57d9ec; }
  }
  span { font-size: 13px; }
  small {
    display: block;
    margin-top: 2px;
    color: #92b8ca;
    font-size: 12px;
  }
  svg, strong { color: var(--accent); }
  strong { font-size: 16px; font-weight: 600; text-align: right; }
}
@container (max-width: 274px) {
  .changes-list {
    button {
      grid-template-columns: 1fr 20% 58px;
      padding-inline: 5px;
      gap: 4px;
    }
    span, small { font-size: 12px; }
    strong { font-size: 14px; }
  }
}
@container (max-width: 226px) {
  .changes-list {
    button { grid-template-columns: 1fr auto; }
    svg { display: none; }
  }
}
@media (max-height: 740px) and (min-width: 701px) {
  .changes {
    min-height: 232px;
  }
  .changes-list {
    margin-top: 5px;
    gap: 1px;
    button { min-height: 42px; padding-block: 1px; }
  }
}
</style>
