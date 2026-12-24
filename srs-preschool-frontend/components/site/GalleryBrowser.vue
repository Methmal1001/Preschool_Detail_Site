<script setup>
const props = defineProps({ items: { type: Array, required: true }, categories: { type: Array, required: true } })
const type = ref('image')
const category = ref('')
const shown = ref(12)
const active = ref(-1)
const filtered = computed(() => props.items.filter(item => item.type === type.value && (!category.value || item.categoryId === category.value)))
const available = computed(() => props.categories.filter(c => props.items.some(item => item.type === type.value && item.categoryId === c.id)))
watch(type, () => { category.value = '' })
watch([type, category], () => { shown.value = 12 })
</script>

<template>
  <div>
    <div class="mb-8 space-y-4">
      <div class="inline-flex rounded-full bg-sky-100 p-1" role="group" aria-label="Media type">
        <button v-for="[key, label, icon] in [['image', 'Photos', 'Images'], ['video', 'Videos', 'Play']]" :key="key" type="button" :aria-pressed="type === key" class="flex min-h-11 items-center gap-2 rounded-full px-5 font-semibold text-navy-900 transition" :class="{ 'bg-white shadow-soft': type === key }" @click="type = key"><UiIcon :name="icon" :size="18" />{{ label }}</button>
      </div>
      <div class="flex flex-wrap gap-2" role="group" aria-label="Category">
        <button v-for="option in [{ id: '', name: 'Everything' }, ...available]" :key="option.id" type="button" :aria-pressed="category === option.id" class="min-h-11 rounded-full px-4 font-semibold transition" :class="category === option.id ? 'bg-navy-900 text-white' : 'bg-navy-900/[.05] text-navy-900 hover:bg-navy-900/10'" @click="category = option.id">{{ option.name }}</button>
      </div>
    </div>
    <UiEmpty v-if="!filtered.length" icon="Images" title="Nothing here yet" text="Try another category, or check back after our next event." />
    <ul v-else class="grid grid-cols-1 gap-4 xs:grid-cols-2 lg:grid-cols-4" data-test="gallery">
      <li v-for="(item, index) in filtered.slice(0, shown)" :key="item.id" :class="{ 'xs:col-span-2 xs:row-span-2': type === 'image' && index % 9 === 0 && filtered.length > 4 }">
        <button type="button" class="group relative block h-full w-full overflow-hidden rounded-4xl text-left" :aria-label="`${item.type === 'video' ? 'Play video' : 'Open photo'}: ${item.title}`" @click="active = index">
          <AppImage :src="item.image" alt="" class="aspect-square h-full w-full transition duration-700 group-hover:scale-105" />
          <span class="scope-light absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-900/85 to-transparent px-5 pb-4 pt-14 font-display text-lg font-semibold text-white">{{ item.title }}</span>
          <span v-if="item.type === 'video'" class="scope-light absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-sun-400 text-navy-900 transition group-hover:scale-110"><UiIcon name="Play" :size="28" /></span>
        </button>
      </li>
    </ul>
    <div v-if="filtered.length > shown" class="mt-8 text-center"><UiButton variant="outline" size="lg" @click="shown += 12">Show more photos</UiButton></div>
    <GalleryLightbox v-model="active" :items="filtered" />
  </div>
</template>
