<script setup lang="ts">
import { ref, shallowRef } from "vue";
import { NButton, NIcon, NModal, useThemeVars } from "naive-ui";
import { ArrowRight } from "@vicons/tabler";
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
  screen: "通过地图查看全国及各省份的人口与经济统计，点击省份可切换地区。数据来自国家统计局。",
  twin: "可预览网格地面上的建筑布局。空间场景与设备状态展示仍在开发中。",
  admin: "可预览侧栏导航、数据卡片和表格布局。业务管理功能仍在开发中。",
  chat: "可预览对话气泡和消息输入区的布局。AI 对话功能仍在开发中。",
  shop: "可预览店铺横幅和商品列表布局。商品浏览与购物功能仍在开发中。",
};
</script>

<template>
  <main class="home" aria-label="作品列表">
    <ProjectList @select="openDetails" />

    <NModal
      v-model:show="showDetails"
      preset="card"
      :title="selected.title"
      :bordered="false"
      style="width: min(440px, 92vw); border-radius: 16px"
    >
      {{ details[selected.kind] }}
      <template #footer>
        <NButton
          type="primary"
          icon-placement="right"
          @click="$router.push(selected.path)"
        >
          {{ selected.kind === "screen" ? "打开作品" : "查看预览" }}
          <template #icon><NIcon :component="ArrowRight" /></template>
        </NButton>
      </template>
    </NModal>
  </main>
</template>

<style scoped>
.home {
  max-width: 960px;
  margin: auto;
  padding: clamp(20px, 5vw, 72px) clamp(16px, 4vw, 56px);
  color: v-bind("theme.textColor1");
}
</style>
