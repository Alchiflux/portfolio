<script setup lang="ts">
import { projects } from "@/projects";
</script>

<template>
  <main class="home">
    <header class="topbar">前端作品集 <span> / 首页</span></header>
    <div class="content">
      <section class="intro">
        <div>
          <p class="intro-number">01 — 05</p>
          <h1>用界面呈现想法<span>.</span></h1>
          <p class="intro-text">
            从数据可视化到交互应用，探索不同场景下的前端实践。
          </p>
          <a href="#projects" class="intro-link">查看作品 <span>↘</span></a>
        </div>
        <div class="intro-art" aria-hidden="true">
          <div class="orbit orbit-one"></div>
          <div class="orbit orbit-two"></div>
          <div class="orb"></div>
          <div class="art-cross">✳</div>
        </div>
      </section>
      <section id="projects" class="projects">
        <div class="section-title">
          <div>
            <p>精选分类</p>
            <h2>作品展示</h2>
          </div>
          <span>共 {{ projects.length }} 个分类</span>
        </div>
        <div class="grid">
          <RouterLink
            v-for="project in projects"
            :key="project.path"
            class="project-card"
            :to="project.path"
          >
            <div class="preview" :class="project.kind">
              <div class="preview-window">
                <i></i><i></i><i></i>
                <div class="preview-shape"></div>
              </div>
              <span class="preview-number">{{ project.number }}</span>
            </div>
            <div class="card-info">
              <div>
                <h3>{{ project.title }}</h3>
                <p>{{ project.description }}</p>
              </div>
              <span class="arrow">↗</span>
            </div>
          </RouterLink>
        </div>
      </section>
      <footer>前端作品集 <span>持续更新中</span></footer>
    </div>
  </main>
</template>

<style scoped>
.home {
  min-height: 100vh;
  background: #f8f9fc;
  color: #1d2538;
}
.topbar {
  height: var(--header-height);
  padding: 0 36px 0 var(--page-header-inset, 36px);
  display: flex;
  align-items: center;
  border-bottom: 1px solid #eaecf2;
  background: #fff;
  font-size: 13px;
  font-weight: 600;
}
.topbar span {
  color: #adb4c1;
  margin-left: 6px;
  font-weight: 400;
}
.content {
  max-width: 1420px;
  margin: auto;
  padding: 40px 48px 24px;
}
.intro {
  position: relative;
  overflow: hidden;
  min-height: 270px;
  display: flex;
  align-items: center;
  padding: 42px 54px;
  border-radius: 14px;
  background: #202a49;
  color: #fff;
}
.intro-number {
  color: #9ba9e7;
  font-size: 12px;
  letter-spacing: 0.16em;
}
h1 {
  margin: 15px 0 12px;
  font-size: clamp(28px, 3vw, 42px);
  letter-spacing: -0.04em;
}
h1 span {
  color: #a9b4ff;
}
.intro-text {
  color: #bdc5dc;
  font-size: 14px;
}
.intro-link {
  display: inline-block;
  margin-top: 20px;
  color: white;
  font-size: 13px;
  text-decoration: none;
}
.intro-link span {
  margin-left: 12px;
}
.intro-art {
  position: absolute;
  right: 13%;
  top: 50%;
  width: 210px;
  height: 210px;
  transform: translateY(-50%);
}
.orbit {
  position: absolute;
  inset: 8px;
  border: 1px solid #7785b5;
  border-radius: 50%;
  transform: rotate(-30deg) scaleY(0.44);
}
.orbit-two {
  transform: rotate(40deg) scaleY(0.44);
}
.orb {
  position: absolute;
  inset: 48px;
  border-radius: 50%;
  background: radial-gradient(
    circle at 30% 25%,
    #c8d0ff,
    #7784e0 36%,
    #3a447b 80%
  );
  box-shadow: 0 0 70px #7b8fff50;
}
.art-cross {
  position: absolute;
  top: 5px;
  right: 0;
  color: #b9c2ff;
}
.projects {
  padding-top: 48px;
}
.section-title {
  display: flex;
  align-items: end;
  justify-content: space-between;
  margin-bottom: 22px;
}
.section-title p {
  color: #8c96a9;
  font-size: 11px;
  margin: 0 0 6px;
}
.section-title h2 {
  margin: 0;
  font-size: 23px;
}
.section-title > span {
  color: #9aa3b3;
  font-size: 12px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}
.project-card {
  overflow: hidden;
  border: 1px solid #eceef4;
  border-radius: 12px;
  background: white;
  color: inherit;
  text-decoration: none;
  transition:
    transform 0.2s,
    box-shadow 0.2s;
}
.project-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 30px #28375b12;
}
.preview {
  position: relative;
  height: 150px;
  overflow: hidden;
  background: #d9e1f7;
}
.preview.twin {
  background: #d4e8e5;
}
.preview.admin {
  background: #e5e4f4;
}
.preview.chat {
  background: #e7e4fa;
}
.preview.shop {
  background: #f0e6dd;
}
.preview-window {
  position: absolute;
  width: 62%;
  height: 100px;
  left: 19%;
  top: 30px;
  padding: 8px;
  border: 1px solid #ffffffa0;
  border-radius: 7px 7px 0 0;
  background: #ffffff8a;
  box-shadow: 0 12px 24px #5060801a;
}
.preview-window i {
  display: inline-block;
  width: 4px;
  height: 4px;
  margin-right: 3px;
  border-radius: 50%;
  background: #a8b2cb;
  vertical-align: top;
}
.preview-shape {
  width: 75%;
  height: 55px;
  margin: 10px auto;
  border-radius: 5px;
  background: linear-gradient(135deg, #687fbc, #aebfea);
}
.twin .preview-shape {
  background: linear-gradient(135deg, #609f99, #badcd1);
}
.admin .preview-shape {
  background: repeating-linear-gradient(0deg, #b8b7dc 0 8px, #e5e5f5 8px 13px);
}
.chat .preview-shape {
  background: repeating-linear-gradient(0deg, #b6a9e2 0 8px, #ece9fb 8px 14px);
}
.shop .preview-shape {
  background: linear-gradient(
    90deg,
    #d7bbab 31%,
    #f1e7df 31% 35%,
    #cbb7aa 35% 66%,
    #f1e7df 66% 70%,
    #e0c9b6 70%
  );
}
.preview-number {
  position: absolute;
  right: 15px;
  top: 12px;
  color: #66728e;
  font-size: 11px;
}
.card-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px;
}
.card-info h3 {
  margin: 0 0 6px;
  font-size: 15px;
}
.card-info p {
  margin: 0;
  color: #98a0af;
  font-size: 12px;
}
.arrow {
  color: #9ba5b9;
  font-size: 18px;
}
footer {
  display: flex;
  justify-content: space-between;
  margin-top: 50px;
  padding-top: 20px;
  border-top: 1px solid #e9ebf1;
  color: #a0a8b6;
  font-size: 11px;
}
@media (max-width: 1000px) {
  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .content {
    padding: 30px 24px;
  }
}
.intro-art {
  opacity: 0.8;
}
@media (max-width: 650px) {
  .grid {
    grid-template-columns: 1fr;
  }
  .intro {
    padding: 35px 25px;
  }
  .intro-art {
    opacity: 0.18;
    right: -35px;
  }
  .intro > div:first-child {
    position: relative;
    z-index: 1;
  }
  .topbar {
    padding-left: var(--page-header-inset, 24px);
  }
}
</style>
