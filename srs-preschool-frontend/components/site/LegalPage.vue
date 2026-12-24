<script setup>
defineProps({ title: { type: String, required: true }, intro: { type: String, required: true }, sections: { type: Array, required: true } })
</script>

<template>
  <div>
    <PageHero :title="title" :text="intro" tone="sky" sample />
    <section class="section !pt-6"><div class="wrap max-w-3xl space-y-10">
      <div v-for="[heading, ...paragraphs] in sections" :key="heading"><h2 class="text-2xl">{{ heading }}</h2><p v-for="text in paragraphs" :key="text" class="lead mt-3">{{ text }}</p></div>
    </div></section>
  </div>
</template>
