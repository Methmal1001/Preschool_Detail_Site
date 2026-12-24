<script setup>
const props = defineProps({ label: { type: String, required: true }, error: { type: String, default: '' }, hint: { type: String, default: '' }, required: Boolean, uploadOnly: Boolean })
const model = defineModel({ type: String, default: '' })
const problem = ref('')
const busy = ref(false)
const id = useId()
const library = ['paint-girl', 'playground', 'hero-jump', 'camera-play', 'class-group', 'friends', 'backpacks', 'drawing-class', 'reading-girl', 'reading-boy', 'letters-table', 'rain-boots', 'wood-blocks', 'toys-flat', 'picture-blocks', 'story-wall', 'balloons', 'sprinkler', 'paint-brushes', 'craft-table', 'seedlings', 'sprout-pots', 'bricks', 'toddler-toys', 'apple-desk', 'stacking', 'craft-tools', 'watercolour', 'leaves', 'writing-together', 'hide-seek', 'love-to-learn', 'finger-paint', 'piano', 'dress-up', 'friends-letters']
async function upload(event) {
  const file = event.target.files[0]
  event.target.value = ''
  problem.value = ''
  if (!file) return
  busy.value = true
  try { model.value = await readImage(file) } catch (error) { problem.value = error.message } finally { busy.value = false }
}
const message = computed(() => problem.value || props.error)
</script>

<template>
  <fieldset :aria-describedby="message ? `${id}-error` : undefined">
    <legend class="mb-1.5 font-semibold text-navy-900">{{ label }}<span v-if="required" class="text-blush-600" aria-hidden="true"> *</span></legend>
    <div class="flex flex-wrap items-center gap-4">
      <AppImage v-if="model" :src="model" alt="Selected image" sizes="160px" class="h-24 w-36 rounded-2xl" />
      <span v-else class="grid h-24 w-36 place-items-center rounded-2xl bg-sky-50 text-navy-400"><UiIcon name="Image" :size="28" /></span>
      <div class="flex flex-wrap gap-2">
        <label class="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-navy-900/15 px-5 font-display font-semibold text-navy-900 focus-within:ring-4 focus-within:ring-sky-300 hover:border-navy-900/40"><UiIcon name="Upload" :size="18" />{{ busy ? 'Working…' : 'Upload' }}<input type="file" :accept="IMAGE_ACCEPT" class="sr-only" :aria-label="`Upload ${label}`" :aria-invalid="message ? 'true' : undefined" @change="upload"></label>
        <UiButton v-if="model" variant="ghost" @click="model = ''">Remove</UiButton>
      </div>
    </div>
    <details v-if="!uploadOnly" class="mt-3"><summary class="w-fit cursor-pointer py-1 font-semibold text-sky-700">Pick a sample photo</summary>
      <ul class="mt-2 grid max-h-56 grid-cols-3 gap-2 overflow-y-auto rounded-2xl bg-sky-50 p-3 sm:grid-cols-6"><li v-for="name in library" :key="name"><button type="button" class="block w-full overflow-hidden rounded-xl" :class="{ 'ring-4 ring-sky-500': model === `/images/${name}` }" :aria-label="`Use photo ${name.replaceAll('-', ' ')}`" :aria-pressed="model === `/images/${name}`" @click="model = `/images/${name}`"><AppImage :src="`/images/${name}`" alt="" sizes="120px" class="aspect-square w-full" /></button></li></ul>
    </details>
    <p v-if="hint" class="mt-1.5 text-sm text-navy-500">{{ hint }}</p>
    <p v-if="message" :id="`${id}-error`" role="alert" class="mt-1.5 text-sm font-semibold text-blush-600">{{ message }}</p>
  </fieldset>
</template>
