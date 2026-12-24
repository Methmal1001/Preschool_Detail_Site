<script setup>
const props = defineProps({ items: { type: Array, required: true } })
const index = defineModel({ type: Number, default: -1 })
const panel = ref(null)
const item = computed(() => props.items[index.value])
const { onKey } = useFocusTrap(panel, () => !!item.value, () => { index.value = -1 })
const move = (step) => { index.value = (index.value + step + props.items.length) % props.items.length }
const keys = (event) => {
  if (event.key === 'ArrowLeft') move(-1)
  else if (event.key === 'ArrowRight') move(1)
  else onKey(event)
}
const youtube = computed(() => item.value?.videoUrl?.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/)?.[1])
</script>

<template>
  <ClientOnly><Teleport to="#teleports">
    <Transition name="fade">
      <div v-if="item" ref="panel" role="dialog" aria-modal="true" :aria-label="item.title" tabindex="-1" class="scope-light fixed inset-0 z-[90] flex flex-col bg-navy-900 text-white outline-none" @keydown="keys">
        <div class="flex items-center justify-between gap-4 p-3 pl-5">
          <p aria-live="polite"><span class="font-display text-lg font-bold">{{ item.title }}</span> <span class="block text-sm text-sky-200 sm:ml-2 sm:inline">{{ item.category }}, {{ index + 1 }} of {{ items.length }}</span></p>
          <button type="button" class="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Close gallery" @click="index = -1"><UiIcon name="X" /></button>
        </div>
        <div class="relative min-h-0 flex-1 px-3 pb-20 sm:px-20 sm:pb-6" @click.self="index = -1">
          <iframe v-if="item.type === 'video' && youtube" :src="`https://www.youtube-nocookie.com/embed/${youtube}`" :title="item.title" allowfullscreen class="mx-auto h-full w-full max-w-5xl rounded-3xl" />
          <video v-else-if="item.type === 'video'" :key="item.id" :src="item.videoUrl" controls autoplay muted playsinline class="mx-auto h-full max-w-full rounded-3xl" />
          <AppImage v-else :key="`image-${item.id}`" :src="item.image" :alt="item.title" sizes="100vw" eager class="mx-auto h-full w-full !bg-transparent !object-contain" />
          <button type="button" class="absolute bottom-4 left-4 grid h-12 w-12 place-items-center rounded-full bg-white text-navy-900 hover:bg-sun-300 sm:bottom-auto sm:top-1/2" aria-label="Previous" @click="move(-1)"><UiIcon name="ArrowLeft" /></button>
          <button type="button" class="absolute bottom-4 right-4 grid h-12 w-12 place-items-center rounded-full bg-white text-navy-900 hover:bg-sun-300 sm:bottom-auto sm:top-1/2" aria-label="Next" @click="move(1)"><UiIcon name="ArrowRight" /></button>
        </div>
      </div>
    </Transition>
  </Teleport></ClientOnly>
</template>
