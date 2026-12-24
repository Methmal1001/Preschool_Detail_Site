<script setup>
const props = defineProps({ count: { type: Number, default: 30 } })
// A fixed scatter, so the server and the browser draw the same sky.
const spot = (n, seed) => { const x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x) }
const stars = Array.from({ length: props.count }, (_, i) => ({ left: `${(spot(i, 1) * 98).toFixed(1)}%`, top: `${(spot(i, 2) * 64).toFixed(1)}%`, width: `${2 + Math.floor(spot(i, 3) * 4)}px`, animationDelay: `${(spot(i, 4) * 3).toFixed(1)}s` }))
</script>

<template><div class="absolute inset-0 hidden dark:block" aria-hidden="true"><span v-for="(style, i) in stars" :key="i" class="twinkle absolute aspect-square rounded-full bg-[#FFEAA3]" :style="style" /></div></template>
