<script setup>
const { settings } = useSite()
const query = computed(() => encodeURIComponent(settings.value.mapQuery))
</script>

<template>
  <div class="relative overflow-hidden rounded-4xl bg-sky-100">
    <iframe :src="`https://www.google.com/maps?q=${query}&output=embed`" title="Map showing the preschool location" loading="lazy" referrerpolicy="no-referrer-when-downgrade" class="h-full min-h-80 w-full border-0" />
    <a :href="`https://www.google.com/maps/dir/?api=1&destination=${query}`" target="_blank" rel="noopener noreferrer" class="absolute bottom-4 left-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-navy-900 px-5 font-display font-semibold text-white hover:bg-navy-700"><UiIcon name="MapPin" :size="18" />Get directions</a>
  </div>
</template>
