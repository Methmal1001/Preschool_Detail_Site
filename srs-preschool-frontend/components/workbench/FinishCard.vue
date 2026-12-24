<script setup>
defineProps({ title: { type: String, default: 'Well done!' }, text: { type: String, default: '' }, stars: { type: Number, default: 3 } })
defineEmits(['again'])
</script>

<template>
  <div class="relative overflow-hidden rounded-5xl bg-sun-100 px-6 py-12 text-center" role="status" data-test="finish">
    <ConfettiBurst />
    <div class="flex justify-center gap-2" role="img" :aria-label="`${stars} of 3 stars`"><UiIcon v-for="n in 3" :key="n" name="Star" :size="n === 2 ? 72 : 54" class="pop-in self-end" :class="n <= stars ? 'fill-sun-400 text-sun-400' : 'text-navy-400'" :style="{ animationDelay: `${n * 160}ms` }" /></div>
    <h2 class="mt-5 text-4xl">{{ title }}</h2><p lang="si" class="mt-1 text-2xl font-semibold text-navy-800">හරිම හොඳයි!</p>
    <p v-if="text" class="mt-3 text-lg">{{ text }}</p>
    <div class="relative z-20 mt-7 flex flex-wrap justify-center gap-3"><UiButton size="lg" variant="sun" icon="RotateCcw" @click="$emit('again')">Play again</UiButton><UiButton to="/workbench" size="lg" variant="white">Back to the workbench</UiButton></div>
  </div>
</template>
