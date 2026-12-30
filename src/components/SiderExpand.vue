<script setup lang="ts">
import { NButton, NIcon } from "naive-ui";
import { LayoutSidebarLeftExpand } from "@vicons/tabler";
import { useSiderStore } from "@/stores/sider";

const sider = useSiderStore();
</script>

<template>
  <NButton
    v-if="sider.collapsed"
    text
    class="sider-expand"
    aria-label="展开侧栏"
    title="展开侧栏"
    @click="sider.collapsed = false"
  >
    <NIcon :size="22" :component="LayoutSidebarLeftExpand" />
  </NButton>
</template>

<style scoped>
.sider-expand {
  flex: none;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  color: #fff;
  background: #4859cc;
}
.sider-expand:hover,
.sider-expand:focus-visible {
  color: #fff;
  background: #3545b2;
}
</style>
