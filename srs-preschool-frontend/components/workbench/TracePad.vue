<script setup>
const props = defineProps({ items: { type: Array, required: true }, name: { type: String, required: true } })
const emit = defineEmits(['finish'])
const index = ref(0)
const next = () => index.value === props.items.length - 1 ? emit('finish', 3) : index.value++
</script>

<template>
  <div>
    <DrawPad :guide="items[index]" :name="`${name} ${index + 1}`" />
    <div class="mt-5 flex items-center justify-center gap-4"><UiButton variant="white" size="lg" icon="ArrowLeft" :disabled="!index" @click="index--">Back</UiButton><span class="font-semibold">{{ index + 1 }} of {{ items.length }}</span><UiButton size="lg" variant="sun" icon-end="ArrowRight" @click="next">{{ index === items.length - 1 ? 'Finish' : 'Next' }}</UiButton></div>
  </div>
</template>
