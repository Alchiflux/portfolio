<script setup lang="ts">
import {
  NButton,
  NConfigProvider,
  NIcon,
  NLayout,
  NLayoutSider,
  NLayoutContent,
  darkTheme,
  useOsTheme,
} from "naive-ui";
import { LayoutSidebarLeftExpand } from "@vicons/tabler";
import { computed, ref } from "vue";
import Sider from "@/components/Sider.vue";

const osTheme = useOsTheme();
const theme = computed(() => (osTheme.value === "dark" ? darkTheme : null));
const themeOverrides = { common: { fontFamily: "inherit" } };
const collapsed = ref(false);
const showExpandButton = ref(false);

function expandSider() {
  showExpandButton.value = false;
  collapsed.value = false;
}
</script>

<template>
  <n-config-provider :theme="theme" :theme-overrides="themeOverrides">
    <n-layout has-sider :class="{ 'is-collapsed': collapsed }">
      <n-layout-sider
        bordered
        v-model:collapsed="collapsed"
        collapse-mode="width"
        :collapsed-width="0"
        @after-leave="showExpandButton = true"
        collapsible
      >
        <sider @collapse="collapsed = true" />
      </n-layout-sider>
      <n-button
        v-if="collapsed && showExpandButton"
        class="sider-expand"
        text
        size="large"
        aria-label="展开侧栏"
        @click="expandSider"
      >
        <n-icon><LayoutSidebarLeftExpand /></n-icon>
      </n-button>
      <n-layout-content>
        <RouterView />
      </n-layout-content>
    </n-layout>
  </n-config-provider>
</template>

<style scoped>
.n-config-provider,
.n-layout {
  height: 100vh;
}

.n-layout {
  position: relative;
}

.is-collapsed {
  --page-header-inset: 62px;
}

.sider-expand {
  position: absolute;
  z-index: 999;
  top: calc((var(--header-height) - 30px) / 2);
  left: 16px;
  font-size: 30px;
}
</style>
