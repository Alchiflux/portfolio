<script setup lang="ts">
import { ref, shallowRef } from "vue";
import { NButton, NIcon, NModal, useThemeVars } from "naive-ui";
import { ArrowRight, X } from "@vicons/tabler";
import ProjectArtwork from "@/components/ProjectArtwork.vue";
import { projectStyles } from "@/components/projectStyles";
import ProjectList from "@/components/ProjectList.vue";
import { projects } from "@/projects";

type Project = (typeof projects)[number];

const theme = useThemeVars();
const selected = shallowRef<Project>(projects[0]);
const showDetails = ref(false);

function openDetails(project: Project) {
  selected.value = project;
  showDetails.value = true;
}

const details = {
  twin: "可暂停或继续圆环的双轴旋转，观察它与地面网格和坐标轴的相对位置。",
  admin: "可预览侧栏导航、数据卡片和表格布局。业务管理功能仍在开发中。",
  chat: "可预览对话气泡和消息输入区的布局。AI 对话功能仍在开发中。",
  shop: "可预览店铺横幅和商品列表布局。商品浏览与购物功能仍在开发中。",
};
</script>

<template>
  <main class="home" aria-label="作品列表">
    <ProjectList @select="openDetails" />

    <NModal v-model:show="showDetails">
      <div
        class="details"
        :class="{ screen: selected.kind === 'screen' }"
        :style="{
          '--accent': projectStyles[selected.kind].color,
          '--heading': theme.textColor1,
          '--body': theme.textColor2,
          '--divider': theme.dividerColor,
          backgroundColor: theme.modalColor,
          boxShadow: theme.boxShadow3,
        }"
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-title"
      >
        <header>
          <div>
            <h1 id="project-title">{{ selected.title }}</h1>
            <p>{{ selected.kind === "screen" ? "数据来源：国家统计局" : "开发中" }}</p>
          </div>
          <ProjectArtwork class="art" :kind="selected.kind" />
          <NButton class="close" circle quaternary aria-label="关闭" @click="showDetails = false">
            <template #icon><NIcon :component="X" /></template>
          </NButton>
        </header>

        <div class="content">
          <template v-if="selected.kind === 'screen'">
            <p>通过地图查看全国及各省的人口、生产总值、人均生产总值和居民人均可支配收入。</p>
            <h2>主要功能</h2>
            <ul>
              <li>点击省份切换地区，支持缩放、重置地图和返回全国。</li>
              <li>查看历史趋势、同比变化和省级排名，部分指标可与全国对比。</li>
              <li>接口不可用时自动使用本地数据，可手动重新加载。</li>
            </ul>
            <h2>技术实现</h2>
            <p>使用 Vue 3、TypeScript、Leaflet 和 ECharts 构建地图与图表，适配桌面及移动端布局。</p>
          </template>
          <p v-else>{{ details[selected.kind] }}</p>
        </div>

        <footer>
          <NButton class="open" :color="theme.textColor1" :text-color="theme.modalColor"
            icon-placement="right" @click="$router.push(selected.path)">
            {{ selected.kind === "screen" ? "打开作品" : "查看预览" }}
            <template #icon><NIcon :component="ArrowRight" /></template>
          </NButton>
        </footer>
      </div>
    </NModal>
  </main>
</template>

<style scoped>
.home {
  max-width: 1100px;
  margin: auto;
  padding: clamp(20px, 4vw, 56px) clamp(16px, 4vw, 56px);
}
.details {
  --space: clamp(18px, 4vw, 28px);
  display: flex;
  flex-direction: column;
  width: min(440px, 92vw);
  max-height: 90vh;
  max-height: 90dvh;
  overflow: hidden;
  border-radius: 20px;
  color: var(--heading);
}
.details.screen { width: min(600px, 92vw); }
header {
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  padding: 18px 52px 18px var(--space);
  background: linear-gradient(115deg,
    color-mix(in srgb, var(--accent) 7%, transparent),
    color-mix(in srgb, var(--accent) 20%, transparent));
}
h1, h2, p, ul { margin: 0; }
h1 { font-size: clamp(20px, 4vw, 24px); line-height: 1.4; }
header p {
  margin-top: 5px;
  font-size: 13px;
  color: color-mix(in srgb, var(--accent) 48%, var(--heading));
}
.art { width: 28%; max-width: 92px; }
.screen .art { width: 36%; max-width: 176px; }
.close { position: absolute; top: 10px; right: 10px; }
.content {
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 22px var(--space);
  font-size: 15px;
  line-height: 1.75;
  color: var(--body);
}
h2 {
  margin: 16px 0 6px;
  font-size: 16px;
  color: var(--heading);
}
ul { padding-left: 1.25em; }
li::marker { color: var(--accent); }
li + li { margin-top: 5px; }
footer {
  display: flex;
  flex: none;
  justify-content: flex-end;
  padding: 16px var(--space);
  border-top: 1px solid var(--divider);
}
.open { height: 40px; padding: 0 20px; border-radius: 10px; }
@media (max-width: 480px) {
  .open { width: 100%; }
  .content { font-size: 14px; padding-block: 16px; }
  footer { padding-block: 12px; }
}
@media (max-height: 480px) {
  header { padding-block: 10px; }
  .art, header p { display: none; }
  footer { padding-block: 8px; }
}
</style>
