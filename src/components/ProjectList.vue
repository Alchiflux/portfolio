<script setup lang="ts">
import { NIcon, useThemeVars } from "naive-ui";
import { RouterLink } from "vue-router";
import { projectStyles } from "./projectStyles";
import ProjectArtwork from "./ProjectArtwork.vue";
import { ArrowRight, ChevronRight } from "@vicons/tabler";
import { projects } from "@/projects";

defineProps<{ navigation?: boolean }>();
const emit = defineEmits<{ select: [project: (typeof projects)[number]] }>();
const theme = useThemeVars();
</script>

<template>
  <ul :class="navigation ? 'navigation' : 'cards'">
    <li v-for="project in projects" :key="project.path" :class="project.kind">
      <RouterLink v-if="navigation" class="project" :to="project.path">
        <NIcon
          class="symbol"
          :color="projectStyles[project.kind].color"
          :component="projectStyles[project.kind].icon"
          :size="19"
          aria-hidden="true"
        />
        <span class="title">{{ project.title }}</span>
        <NIcon :component="ChevronRight" :size="15" aria-hidden="true" />
      </RouterLink>
      <button
        v-else
        class="card"
        type="button"
        aria-haspopup="dialog"
        :style="{ '--accent': projectStyles[project.kind].color }"
        @click="emit('select', project)"
      >
        <span class="copy">
          <span class="title">{{ project.title }}</span>
          <span class="description">{{ projectStyles[project.kind].summary }}</span>
          <span class="action">
            查看详情
            <NIcon :component="ArrowRight" :size="17" aria-hidden="true" />
          </span>
        </span>
        <ProjectArtwork class="art" :kind="project.kind" />
      </button>
    </li>
  </ul>
</template>

<style scoped>
ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}
.cards .screen {
  grid-column: 1 / -1;
}
.card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 100%;
  padding: clamp(22px, 3vw, 34px);
  border: 1px solid color-mix(in srgb, var(--accent) 14%, transparent);
  border-radius: 20px;
  background: linear-gradient(115deg, transparent, color-mix(in srgb, var(--accent) 11%, transparent)),
    color-mix(in srgb, var(--accent) 6%, v-bind("theme.cardColor"));
  color: v-bind("theme.textColor1");
  text-align: left;
  cursor: pointer;
}
.title {
  font-weight: 600;
  flex: 1;
}
.card .title {
  font-size: clamp(20px, 2vw, 24px);
}
.screen .card .title {
  font-size: clamp(24px, 3vw, 32px);
}
.description {
  display: block;
  margin-top: 6px;
  font-size: 14px;
  line-height: 1.65;
  color: v-bind("theme.textColor2");
}
.action {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-top: 28px;
  font-size: 14px;
  font-weight: 600;
  color: color-mix(in srgb, var(--accent) 53%, v-bind("theme.textColor1"));
}
.art {
  flex: none;
  width: 42%;
  max-width: 170px;
  filter: drop-shadow(0 9px 9px color-mix(in srgb, var(--accent) 18%, transparent));
}
.screen .art {
  max-width: 360px;
}
.card:is(:hover, :focus-visible) {
  border-color: color-mix(in srgb, var(--accent) 55%, transparent);
  box-shadow: 0 8px 24px color-mix(in srgb, var(--accent) 12%, transparent);
}
@media (prefers-reduced-motion: no-preference) {
  .card, .art { transition: transform .2s, border-color .2s, box-shadow .2s; }
  .card:hover { transform: translateY(-3px); }
  .card:hover .art { transform: scale(1.04); }
}
@media (max-width: 760px) {
  .cards { grid-template-columns: 1fr; gap: 14px; }
  .card { padding: 20px; border-radius: 16px; }
  .action { margin-top: 18px; }
  .art { width: 36%; max-width: 130px; }
  .screen .art { width: 44%; }
}
.project:focus-visible, .card:focus-visible {
  outline: 2px solid v-bind("theme.primaryColor");
  outline-offset: 3px;
}
.navigation li + li {
  border-top: 1px solid v-bind("theme.dividerColor");
}
.project {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 10px;
  border-radius: 9px;
  color: v-bind("theme.textColor3");
  text-decoration: none;
  font-size: 14px;
  transition: background-color 0.2s;
}
.project .title {
  color: v-bind("theme.textColor1");
}
.project:hover, .project:focus-visible {
  background: v-bind("theme.hoverColor");
  color: v-bind("theme.textColor1");
}
.symbol {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 11%, transparent);
}
.project[aria-current="page"] {
  background: color-mix(in srgb, #647bff 13%, transparent);
  color: v-bind("theme.textColor1");
}
</style>
