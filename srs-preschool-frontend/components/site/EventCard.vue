<script setup>
const props = defineProps({ event: { type: Object, required: true }, tone: { type: String, default: 'sky' } })
const theme = computed(() => themeOf(props.tone))
</script>

<template>
  <article class="card group relative flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift">
    <div class="relative overflow-hidden">
      <AppImage :src="event.image" :alt="`Sample photo for ${event.title}`" class="aspect-[16/10] w-full transition duration-700 group-hover:scale-105" />
      <time :datetime="event.date" class="absolute bottom-3 left-3 grid w-16 rounded-2xl py-2 text-center font-display leading-none text-navy-900" :class="theme.strong"><span class="text-2xl font-extrabold">{{ dayNumber(event.date) }}</span><span class="mt-0.5 text-sm font-semibold">{{ monthShort(event.date) }}</span></time>
    </div>
    <div class="flex flex-1 flex-col p-6">
      <p class="text-sm font-semibold" :class="theme.text">{{ event.category }}</p>
      <h3 class="mt-1 text-xl"><NuxtLink :to="`/events/${event.slug}`" class="after:absolute after:inset-0">{{ event.title }}</NuxtLink></h3>
      <ul class="mt-4 space-y-1.5 text-navy-700">
        <li class="flex gap-2"><UiIcon name="Clock" :size="18" class="mt-0.5" />{{ formatTimeRange(event) }}</li>
        <li class="flex gap-2"><UiIcon name="MapPin" :size="18" class="mt-0.5" />{{ event.location }}</li>
      </ul>
    </div>
  </article>
</template>
