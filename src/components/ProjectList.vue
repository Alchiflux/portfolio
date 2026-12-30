<script setup lang="ts">
import { NIcon, useThemeVars } from "naive-ui";
import { RouterLink } from "vue-router";
import { Box, ChartAreaLine, ChevronRight, LayoutGrid, Messages, ShoppingCart } from "@vicons/tabler";
import { projects } from "@/projects";

defineProps<{ navigation?: boolean }>();
const emit = defineEmits<{ select: [project: (typeof projects)[number]] }>();
const theme = useThemeVars();
const symbols = {
  screen: { icon: ChartAreaLine, color: "#5268e6" },
  twin: { icon: Box, color: "#0b9c91" },
  admin: { icon: LayoutGrid, color: "#9770dc" },
  chat: { icon: Messages, color: "#368ed9" },
  shop: { icon: ShoppingCart, color: "#dd8139" },
};
</script>

<template>
  <ul :class="{ navigation }">
    <li v-for="project in projects" :key="project.path">
      <component
        :is="navigation ? RouterLink : 'button'"
        class="project"
        v-bind="navigation
          ? { to: project.path }
          : { type: 'button', 'aria-haspopup': 'dialog', onClick: () => emit('select', project) }"
      >
        <NIcon
          class="symbol"
          :color="symbols[project.kind].color"
          :component="symbols[project.kind].icon"
          :size="navigation ? 19 : 26"
          aria-hidden="true"
        />
        <span class="title">{{ project.title }}</span>
        <NIcon :component="ChevronRight" :size="navigation ? 15 : 18" aria-hidden="true" />
      </component>
    </li>
  </ul>
</template>

<style scoped>
ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
li + li {
  border-top: 1px solid v-bind("theme.dividerColor");
}
.project {
  display: flex;
  align-items: center;
  gap: clamp(14px, 2vw, 24px);
  width: 100%;
  padding: clamp(18px, 3vw, 28px) 12px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: v-bind("theme.textColor3");
  text-decoration: none;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.2s;
}
.project:hover,
.project:focus-visible {
  background: v-bind("theme.hoverColor");
  color: v-bind("theme.textColor1");
}
.symbol {
  display: grid;
  place-items: center;
  flex: none;
  width: 52px;
  height: 52px;
  border-radius: 15px;
  background: color-mix(in srgb, currentColor 11%, transparent);
}
.title {
  flex: 1;
  font-size: clamp(17px, 1.5vw, 20px);
  font-weight: 600;
  color: v-bind("theme.textColor1");
}
.navigation .project {
  gap: 12px;
  padding: 12px 10px;
  border-radius: 9px;
}
.navigation .symbol {
  width: 36px;
  height: 36px;
  border-radius: 10px;
}
.navigation .title {
  font-size: 14px;
}
.project[aria-current="page"] {
  background: color-mix(in srgb, #647bff 13%, transparent);
  color: v-bind("theme.textColor1");
}
</style>
