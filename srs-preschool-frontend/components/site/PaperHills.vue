<script setup>
/** Paper-cut landscape used as a section edge. `base` matches the colour of the section below. */
defineProps({ base: { type: String, default: 'rgb(var(--white))' } })
</script>

<template>
  <svg viewBox="0 0 1440 180" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 92C180 20 330 30 520 84s330 66 520 8 300-60 400-26v114H0z" fill="rgb(var(--hill-back))" />
    <path d="M0 128c150-54 320-46 480-8s300 44 470 0 350-58 490-14v74H0z" fill="rgb(var(--hill-front))" />
    <path d="M0 156c200-34 380-30 560-10s380 22 540-2 240-18 340-2v38H0z" :fill="base" />
  </svg>
</template>
