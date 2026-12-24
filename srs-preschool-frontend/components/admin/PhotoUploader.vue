<script setup>
import { resources } from '~/services/resources.js'
/** Adds many photos to the gallery at once: choose or drop files, check the names, save. */
const emit = defineEmits(['added'])
const toast = useToast()
const photos = ref([])
const problems = ref([])
const categories = ref([])
const categoryId = ref('')
const consent = ref(false)
const reading = ref(0)
const saving = ref(false)
const over = ref(false)
let nextId = 1
onMounted(async () => { categories.value = (await resources.galleryCategories.list({ pageSize: 100, sort: 'name' })).items.map(c => ({ value: c.id, label: c.name })) })
const nameOf = file => file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim().slice(0, 80) || 'Photo'
async function add(files) {
  const list = [...files]
  problems.value = []
  reading.value += list.length
  for (const file of list) {
    try { photos.value.push({ id: nextId++, title: nameOf(file), image: await readImage(file) }) } catch (error) { problems.value.push(error.message) } finally { reading.value-- }
  }
}
const choose = (event) => { const files = [...event.target.files]; event.target.value = ''; return add(files) }
const drop = (event) => { over.value = false; return add(event.dataTransfer.files) }
async function save() {
  if (!categoryId.value) { problems.value = ['Choose a category.']; return }
  saving.value = true
  problems.value = []
  let count = 0
  try {
    while (photos.value.length) {
      const { title, image } = photos.value[0]
      await resources.gallery.create({ title: title.trim() || 'Photo', image, categoryId: categoryId.value, type: 'image', videoUrl: '', consentConfirmed: consent.value, published: consent.value })
      photos.value.shift()
      count++
    }
    consent.value = false
  } catch (error) { problems.value = [error.message] } finally {
    saving.value = false
    if (count) { toast.success(`${count} ${count === 1 ? 'photo' : 'photos'} added to the gallery.`); emit('added') }
  }
}
</script>

<template>
  <section class="panel mb-7 p-4 sm:p-6" data-test="photo-uploader">
    <label class="flex cursor-pointer flex-col items-center gap-1 rounded-4xl border-[3px] border-dashed px-4 py-8 text-center transition focus-within:ring-4 focus-within:ring-sky-300" :class="over ? 'scale-[1.01] border-sky-500 bg-sky-200' : 'border-sky-300 bg-sky-50 hover:bg-sky-100'" @dragover.prevent="over = true" @dragleave="over = false" @drop.prevent="drop">
      <span class="bob mb-2 grid h-16 w-16 place-items-center rounded-3xl bg-white text-sky-700 shadow-soft"><UiIcon name="Images" :size="32" /></span>
      <span class="font-display text-xl font-bold text-navy-900">{{ reading ? `Preparing ${reading} ${reading === 1 ? 'photo' : 'photos'}…` : 'Add photos to the gallery' }}</span>
      <span>Tap to choose, or drop them here. Every image type works, also iPhone photos.</span>
      <input type="file" multiple :accept="IMAGE_ACCEPT" class="sr-only" aria-label="Choose photos" @change="choose">
    </label>
    <ul v-if="problems.length" role="alert" class="mt-4 space-y-1 rounded-2xl bg-blush-100 px-4 py-3 font-semibold text-blush-600"><li v-for="line in problems" :key="line" class="break-words">{{ line }}</li></ul>
    <form v-if="photos.length" class="mt-5" @submit.prevent="save">
      <ul class="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5"><li v-for="photo in photos" :key="photo.id" class="pop-in relative rounded-3xl bg-sky-50 p-2" data-test="new-photo"><img :src="photo.image" alt="" class="aspect-[4/3] w-full rounded-2xl object-cover"><button type="button" class="icon-btn absolute right-3 top-3 bg-white shadow-soft" :aria-label="`Remove ${photo.title}`" @click="photos = photos.filter(p => p !== photo)"><UiIcon name="X" /></button><input v-model="photo.title" type="text" class="input mt-2 !px-3 !py-2" aria-label="Name of the photo" maxlength="80"></li></ul>
      <div class="mt-5 grid gap-4 sm:grid-cols-2 sm:items-end"><UiField v-model="categoryId" name="photoCategory" label="Category" type="select" :options="categories" required /><UiField v-model="consent" name="photoConsent" type="checkbox" label="Parents of every child shown have given consent. Show the photos on the website." /></div>
      <p v-if="!consent" class="mt-3">Without consent the photos are saved as drafts and nobody else sees them.</p>
      <UiButton type="submit" size="lg" class="mt-5 w-full sm:w-auto" icon="Check" :busy="saving" :disabled="!!reading" data-test="save-photos">Save {{ photos.length }} {{ photos.length === 1 ? 'photo' : 'photos' }}</UiButton>
    </form>
  </section>
</template>
