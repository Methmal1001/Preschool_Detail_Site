<script setup>
const colours = ['#FBC93D', '#F5839F', '#5BB4E8', '#50BD8A', '#9A85E1']
const pieces = Array.from({ length: 36 }, (_, i) => ({ left: `${(i * 37) % 100}%`, background: colours[i % 5], animationDelay: `${(i % 9) * 60}ms`, animationDuration: `${1300 + (i % 7) * 160}ms`, '--dx': `${((i * 53) % 160) - 80}px`, borderRadius: i % 3 ? '3px' : '99px' }))
</script>

<template><div class="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true"><span v-for="(style, i) in pieces" :key="i" class="absolute -top-3 h-4 w-3 [animation-fill-mode:both] [animation-name:confetti] [animation-timing-function:cubic-bezier(.2,.6,.5,1)] motion-reduce:hidden" :style="style" /></div></template>
