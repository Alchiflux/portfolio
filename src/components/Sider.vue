<script setup lang="ts">
import { NFlex, NIcon, NButton } from 'naive-ui';
import { LayoutSidebarLeftCollapse } from '@vicons/tabler';
import { projects } from '@/projects';
const emit = defineEmits<{ collapse: [] }>();
</script>

<template>
  <div class="sider">
    <n-flex class="sider-header" justify="space-between" align="center">
      <RouterLink class="brand" to="/">作品集<span>.</span></RouterLink>
      <n-button text size="large" class="sider-toggle" aria-label="收起侧栏" @click="emit('collapse')">
        <n-icon><LayoutSidebarLeftCollapse /></n-icon>
      </n-button>
    </n-flex>
    <nav aria-label="作品导航">
      <RouterLink class="nav-link" to="/" exact-active-class="active"><span class="nav-icon">⌂</span>首页</RouterLink>
      <div class="nav-heading">作品分类</div>
      <RouterLink v-for="project in projects" :key="project.path" class="nav-link" :to="project.path" active-class="active">
        <span class="nav-number">{{ project.number }}</span>{{ project.title }}
      </RouterLink>
    </nav>
    <p class="sider-footer">前端作品展示</p>
  </div>
</template>

<style scoped>
.sider { height: 100%; display: flex; flex-direction: column; padding: 0 14px; }
.sider-header { height: var(--header-height); padding: 0 4px 0 10px; flex-shrink: 0; }
.brand { color: inherit; font-size: 18px; font-weight: 750; text-decoration: none; letter-spacing: -.04em; }
.brand span { color: #647bff; }
.sider-toggle { font-size: 24px; }
nav { padding-top: 30px; }
.nav-link { display: flex; align-items: center; gap: 13px; padding: 11px 12px; border-radius: 8px; color: #7e8798; text-decoration: none; font-size: 13px; transition: .2s; }
.nav-link:hover, .nav-link.active { background: #eef0ff; color: #5365d9; }
.nav-icon { width: 20px; text-align: center; font-size: 20px; line-height: 1; }
.nav-number { width: 20px; font-size: 11px; font-weight: 700; color: #a3aaba; }
.nav-heading { margin: 30px 12px 10px; color: #a5adba; font-size: 11px; }
.sider-footer { margin: auto 12px 24px; color: #a5adba; font-size: 11px; }
@media (prefers-color-scheme: dark) { .nav-link:hover, .nav-link.active { background: #282c43; color: #aab4ff; } }
</style>
