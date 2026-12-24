<script setup>
/** Local photos are stored as name-480/960/1600.webp. Uploaded images are used as they are. */
const props = defineProps({
  src: { type: String, required: true },
  alt: { type: String, required: true },
  sizes: { type: String, default: '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw' },
  eager: Boolean
})
const local = computed(() => /^\/images\/[\w-]+$/.test(props.src))
const attributes = computed(() => local.value
  ? { src: `${props.src}-960.webp`, srcset: [480, 960, 1600].map(w => `${props.src}-${w}.webp ${w}w`).join(', '), sizes: props.sizes }
  : { src: props.src })
</script>

<template>
  <img v-bind="attributes" :alt="alt" :loading="eager ? 'eager' : 'lazy'" :fetchpriority="eager ? 'high' : undefined" decoding="async" class="bg-sky-100 object-cover">
</template>
