<script setup lang="ts">
import { useId } from "vue";
import type { projects } from "@/projects";

const gradientId = useId();
defineProps<{ kind: (typeof projects)[number]["kind"] }>();
</script>

<template>
  <svg
    :viewBox="kind === 'screen' ? '0 0 340 160' : '0 0 180 160'"
    fill="none"
    aria-hidden="true"
  >
    <g v-if="kind === 'screen'">
      <defs>
        <linearGradient :id="gradientId" x2="0" y2="1">
          <stop stop-color="#758aff" stop-opacity=".55" />
          <stop offset="1" stop-color="#758aff" stop-opacity="0" />
        </linearGradient>
      </defs>
      <rect x="45" y="16" width="246" height="132" rx="12" fill="white" />
      <path d="M64 34h46" stroke="#889dff" stroke-width="6" stroke-linecap="round" />
      <path d="M64 60h206M64 84h206M64 108h206M64 132h206" stroke="#e9edff" />
      <path d="M64 117 103 87 134 99 178 61 209 76 268 39V133H64Z" :fill="`url(#${gradientId})`" />
      <path d="M64 117 103 87 134 99 178 61 209 76 268 39" stroke="#5268e6" stroke-width="4" stroke-linejoin="round" />
      <circle cx="178" cy="61" r="6" fill="white" stroke="#5268e6" stroke-width="3" />
      <circle cx="45" cy="76" r="29" stroke="#d1dcff" stroke-width="13" fill="white" />
      <circle cx="45" cy="76" r="29" stroke="#7087fc" stroke-width="13" stroke-dasharray="118 182" transform="rotate(-90 45 76)" />
      <rect x="237" y="80" width="90" height="66" rx="10" fill="#5268e6" />
      <path d="M255 130v-14m18 14v-28m18 28v-21m18 21V96" stroke="white" stroke-width="9" stroke-linecap="round" />
    </g>
    <g v-else-if="kind === 'twin'">
      <path d="M6 102 90 60l84 42-84 42Z" fill="#94ded5" stroke="white" stroke-width="2" />
      <g v-for="([x,y,h], i) in [[92,98,76],[53,118,49],[119,126,34]]" :key="i" :transform="'translate('+x+' '+y+')'">
        <path :d="'M0 0l-23 -12v-'+h+'l23 12Z'" fill="#5acabb" />
        <path :d="'M0 0l23 -12v-'+h+'l-23 12Z'" fill="#13998e" />
        <path :transform="'translate(0 -'+h+')'" d="M0 0l-23 -12 23 -12 23 12Z" fill="#edfffa" />
        <path v-for="n in Math.floor((h-4)/10)" :key="n" :transform="'translate(0 -'+n*10+')'" d="M-19 -10 -4 -2m8 0 15 -8" stroke="#b8fff2" stroke-width="3" />
      </g>
    </g>
    <g v-else-if="kind === 'admin'" transform="rotate(6 90 80)">
      <rect x="17" y="25" width="148" height="110" rx="10" fill="white" />
      <path d="M49 25H27a10 10 0 0 0-10 10v90a10 10 0 0 0 10 10h22Z" fill="#9166dc" />
      <path d="M29 42h8m-8 19h8m-8 12h8m-8 12h8" stroke="white" stroke-width="4" stroke-linecap="round" />
      <rect v-for="x in [60,93,126]" :key="x" :x="x" y="39" width="27" height="22" rx="4" fill="#e6dcfc" />
      <path d="M63 78h86m-86 13h86m-86 13h86m-86 13h86" stroke="#d2bcfb" stroke-width="5" stroke-linecap="round" />
      <circle cx="143" cy="113" r="24" fill="#a37be9" />
      <path d="m133 113 7 7 13 -15" stroke="white" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
    </g>
    <g v-else-if="kind === 'chat'">
      <g transform="rotate(-8 70 60)">
        <path d="M37 24h76q18 0 18 18v32q0 18-18 18H53l-22 15V91Q19 88 19 74V42q0-18 18-18" fill="white" />
        <path d="M40 48h66M40 64h45" stroke="#89c7ff" stroke-width="7" stroke-linecap="round" />
      </g>
      <g transform="rotate(7 113 100)">
        <path d="M82 70h65q17 0 17 17v25q0 14-14 17v14l-20-14H82q-17 0-17-17V87q0-17 17-17" fill="#489fec" />
        <circle v-for="x in [96,115,134]" :key="x" :cx="x" cy="100" r="5" fill="white" />
      </g>
    </g>
    <g v-else>
      <g transform="rotate(-9 80 90)">
        <path d="M49 61V40a22 22 0 0 1 44 0v21" stroke="#cf7130" stroke-width="7" />
        <path d="M32 45h78l9 85H23Z" fill="#ffac64" />
        <path d="M110 45l14 10 10 68-15 7Z" fill="#df7939" />
        <path d="M49 62a22 22 0 0 0 44 0" stroke="white" stroke-width="6" stroke-linecap="round" />
      </g>
      <g transform="rotate(9 130 110)">
        <path d="M112 92V76a14 14 0 0 1 28 0v16" stroke="#f79248" stroke-width="5" />
        <path d="M96 83h60l6 57H90Z" fill="white" />
        <path d="M112 98a14 14 0 0 0 28 0" stroke="#ffac64" stroke-width="5" stroke-linecap="round" />
      </g>
    </g>
  </svg>
</template>
