<script setup lang="ts">
import { useLoop } from "@tresjs/core";
import type { Mesh } from "three";
import { useTemplateRef } from "vue";

const props = defineProps<{ rotating: boolean }>();
const donut = useTemplateRef<Mesh>("donut");
const { onBeforeRender } = useLoop();

onBeforeRender(({ delta }) => {
  if (!props.rotating || !donut.value) return;
  donut.value.rotation.x += delta * 0.5;
  donut.value.rotation.y += delta * 0.3;
});
</script>

<template>
  <TresPerspectiveCamera :position="[7, 7, 7]" :look-at="[0, 0, 0]" />
  <TresMesh ref="donut" :position="[0, 2, 0]">
    <TresTorusGeometry :args="[1, 0.4, 16, 32]" />
    <TresMeshBasicMaterial color="#ff6b35" />
  </TresMesh>
  <TresAxesHelper />
  <TresGridHelper />
</template>
