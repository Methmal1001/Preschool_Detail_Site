<script setup>
const props = defineProps({ items: { type: Array, required: true } })
const emit = defineEmits(['finish'])
const { say, supported } = useSpeech()
const pages = computed(() => toWords(props.items))
const index = ref(0)
const next = () => index.value === pages.value.length - 1 ? emit('finish', 3) : index.value++
</script>

<template>
  <div class="mx-auto max-w-3xl">
    <div :key="index" class="rise grid items-center gap-6 rounded-5xl bg-white p-8 text-center shadow-lift sm:min-h-96 sm:grid-cols-[1fr_1.4fr] sm:p-12 sm:text-left"><span class="bob text-center text-[7rem] leading-none sm:text-[9rem]">{{ pages[index].picture }}</span><div><p class="font-display text-3xl font-bold leading-snug text-navy-900 sm:text-4xl">{{ pages[index].en }}</p><p lang="si" class="mt-4 text-2xl leading-relaxed">{{ pages[index].si }}</p></div></div>
    <div class="mt-6 flex flex-wrap items-center justify-center gap-3"><UiButton variant="white" size="lg" icon="ArrowLeft" :disabled="!index" @click="index--">Back</UiButton><UiButton v-if="supported" variant="white" size="lg" icon="Volume2" @click="say(pages[index].en)">Read to me</UiButton><UiButton size="lg" variant="sun" icon-end="ArrowRight" data-test="story-next" @click="next">{{ index === pages.length - 1 ? 'The end' : 'Next page' }}</UiButton></div>
  </div>
</template>
