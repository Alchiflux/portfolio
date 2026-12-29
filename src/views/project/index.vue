<script setup lang="ts">
import { computed } from "vue";
import { projects } from "@/projects";
const props = defineProps<{ kind: "twin" | "admin" | "chat" | "shop" }>();
const project = computed(
  () => projects.find((item) => item.kind === props.kind)!,
);
</script>
<template>
  <main class="project-page">
    <section class="content">
      <RouterLink class="back" to="/">← 返回作品展示</RouterLink>
      <div class="heading">
        <div>
          <p class="number">{{ project.number }} / 05</p>
          <h1>{{ project.title }}</h1>
          <p class="description">{{ project.description }}</p>
        </div>
        <span class="status">页面建设中</span>
      </div>
      <div class="canvas" :class="kind">
        <div v-if="kind === 'twin'" class="twin-scene" aria-hidden="true">
          <div class="grid-floor"></div>
          <div class="building building-one"></div>
          <div class="building building-two"></div>
          <div class="building building-three"></div>
        </div>
        <div
          v-else-if="kind === 'admin'"
          class="mock admin-mock"
          aria-hidden="true"
        >
          <div class="mock-side"></div>
          <div class="mock-body">
            <div class="mock-line"></div>
            <div class="mock-cards"><i></i><i></i><i></i></div>
            <div class="mock-table"></div>
          </div>
        </div>
        <div
          v-else-if="kind === 'chat'"
          class="mock chat-mock"
          aria-hidden="true"
        >
          <div class="mock-side"></div>
          <div class="mock-body">
            <div class="bubble"></div>
            <div class="bubble second"></div>
            <div class="mock-input"></div>
          </div>
        </div>
        <div v-else class="mock shop-mock" aria-hidden="true">
          <div class="shop-banner"></div>
          <div class="shop-items"><i></i><i></i><i></i></div>
        </div>
      </div>
      <p class="note">此页面用于展示界面方向，具体项目内容将逐步补充。</p>
    </section>
  </main>
</template>
<style scoped>
.project-page {
  min-height: 100vh;
  background: #f8f9fc;
  color: #1d2538;
}
.topbar {
  display: flex;
  align-items: center;
  gap: 8px;
  height: var(--header-height);
  padding: 0 36px 0 var(--page-header-inset, 36px);
  border-bottom: 1px solid #eaecf2;
  background: white;
  font-size: 13px;
}
.topbar a {
  color: #8993a4;
  text-decoration: none;
}
.topbar span {
  color: #c3c9d3;
}
.content {
  max-width: 1200px;
  margin: auto;
  padding: 40px 48px;
}
.back {
  color: #7a85a0;
  font-size: 13px;
  text-decoration: none;
}
.heading {
  display: flex;
  justify-content: space-between;
  align-items: end;
  margin: 40px 0 30px;
}
.number {
  color: #7e8bc0;
  font-size: 11px;
  letter-spacing: 0.12em;
}
h1 {
  font-size: 34px;
  margin: 8px 0;
}
.description,
.note {
  color: #8e98a9;
  font-size: 13px;
}
.status {
  padding: 6px 10px;
  border-radius: 20px;
  background: #e9ecfa;
  color: #6574ba;
  font-size: 12px;
}
.canvas {
  height: 400px;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: 14px;
  background: #e4e8f6;
}
.canvas.twin {
  background: #1f3046;
}
.canvas.shop {
  background: #eee5df;
}
.canvas.chat {
  background: #e8e5f7;
}
.mock {
  display: flex;
  width: min(70%, 620px);
  height: 70%;
  overflow: hidden;
  border-radius: 9px;
  background: white;
  box-shadow: 0 20px 50px #45547725;
}
.mock-side {
  width: 22%;
  background: #e1e5f1;
}
.mock-body {
  flex: 1;
  padding: 25px;
}
.mock-line {
  width: 35%;
  height: 12px;
  background: #d8ddec;
  border-radius: 4px;
}
.mock-cards,
.shop-items {
  display: flex;
  gap: 12px;
  margin-top: 25px;
}
.mock-cards i {
  flex: 1;
  height: 55px;
  background: #eef0f8;
  border-radius: 5px;
}
.mock-table {
  height: 85px;
  margin-top: 20px;
  background: repeating-linear-gradient(#eff1f7 0 10px, white 10px 22px);
}
.bubble {
  width: 55%;
  height: 38px;
  border-radius: 8px;
  background: #eeecf8;
}
.bubble.second {
  width: 65%;
  margin: 20px 0 0 auto;
  background: #d7ddfa;
}
.mock-input {
  height: 30px;
  margin-top: 55px;
  border: 1px solid #e5e7f0;
  border-radius: 6px;
}
.shop-mock {
  display: block;
  padding: 20px;
}
.shop-banner {
  height: 45%;
  background: #e7d9cd;
}
.shop-items {
  height: 35%;
}
.shop-items i {
  flex: 1;
  background: #f0e9e3;
}
.twin-scene {
  position: relative;
  width: 320px;
  height: 220px;
}
.grid-floor {
  position: absolute;
  inset: 40px 0 0;
  transform: rotateX(60deg) rotateZ(-35deg);
  background:
    repeating-linear-gradient(0deg, transparent 0 23px, #6c9fba55 24px),
    repeating-linear-gradient(90deg, transparent 0 23px, #6c9fba55 24px);
}
.building {
  position: absolute;
  bottom: 60px;
  width: 65px;
  background: linear-gradient(135deg, #90c6d5, #396780);
  border: 1px solid #a2dbe5;
  transform: skewY(-10deg);
  box-shadow: 12px 10px 0 #294e65;
}
.building-one {
  height: 100px;
  left: 80px;
}
.building-two {
  height: 150px;
  left: 155px;
}
.building-three {
  height: 70px;
  left: 225px;
}
.note {
  margin-top: 20px;
}
@media (max-width: 650px) {
  .content {
    padding: 30px 24px;
  }
  .heading {
    align-items: start;
    gap: 15px;
  }
  .canvas {
    height: 300px;
  }
  .mock {
    width: 85%;
  }
  .topbar {
    padding-left: var(--page-header-inset, 24px);
  }
}
</style>
