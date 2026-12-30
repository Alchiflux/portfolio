<script setup lang="ts">
import { TresCanvas } from "@tresjs/core";
import { NButton } from "naive-ui";
import { onUnmounted, ref } from "vue";
import SiderExpand from "@/components/SiderExpand.vue";
import { useSiderStore } from "@/stores/sider";
import FirstExperience from "./FirstExperience.vue";

const rotating = ref(true);
const sider = useSiderStore();
const narrowScreen = window.matchMedia("(max-width: 650px)");

function collapseOnSmallScreen() {
  if (narrowScreen.matches) sider.collapsed = true;
}

collapseOnSmallScreen();
narrowScreen.addEventListener("change", collapseOnSmallScreen);
onUnmounted(() => narrowScreen.removeEventListener("change", collapseOnSmallScreen));
</script>

<template>
  <main class="twin">
    <header>
      <SiderExpand />
      <RouterLink to="/">← 返回作品展示</RouterLink>
      <NButton size="small" @click="rotating = !rotating">
        {{ rotating ? "暂停旋转" : "继续旋转" }}
      </NButton>
    </header>
    <div class="scene" role="img" aria-label="三维网格上方的橙色圆环">
      <TresCanvas clear-color="#82DBC5" :antialias="true">
        <FirstExperience :rotating="rotating" />
      </TresCanvas>
    </div>
  </main>
</template>

<style scoped>
.twin {
  height: 100dvh;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
}
header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
}
a {
  color: inherit;
  margin-right: auto;
  text-decoration: none;
}
.scene {
  position: relative;
  overflow: hidden;
}
</style>
