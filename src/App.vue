<script setup lang="ts">
import {
  NConfigProvider,
  NLayout,
  NLayoutSider,
  NLayoutContent,
  darkTheme,
  useOsTheme,
} from "naive-ui";
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useSiderStore } from "@/stores/sider";
import Sider from "@/components/Sider.vue";

const osTheme = useOsTheme();
const theme = computed(() => (osTheme.value === "dark" ? darkTheme : null));
const themeOverrides = { common: { fontFamily: "inherit" } };
const sider = useSiderStore();
const route = useRoute();
const showSider = computed(() => route.name !== "home");
</script>

<template>
  <n-config-provider :theme="theme" :theme-overrides="themeOverrides">
    <n-layout :has-sider="showSider">
      <n-layout-sider
        v-if="showSider"
        bordered
        :collapsed="sider.collapsed"
        collapse-mode="transform"
        :collapsed-width="0"
        :inert="sider.collapsed"
      >
        <Sider @collapse="sider.collapsed = true" />
      </n-layout-sider>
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

</style>
