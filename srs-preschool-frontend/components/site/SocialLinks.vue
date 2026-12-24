<script setup>
const { settings } = useSite()
const links = computed(() => [
  { name: 'Facebook', url: settings.value.facebook, path: 'M14 8.5h2.5V5H14c-2.5 0-4 1.6-4 4v2H7.5v3.500H10V21h3.500v-6.500h2.600l.5-3.500h-3.100V9.200c0-.5.2-.7.5-.7z' },
  { name: 'Instagram', url: settings.value.instagram, path: 'M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3zm4 2.700a4.300 4.300 0 1 1 0 8.600 4.300 4.300 0 0 1 0-8.600zm0 2a2.300 2.300 0 1 0 0 4.600 2.300 2.300 0 0 0 0-4.600zM16.800 6a1.100 1.100 0 1 1 0 2.200 1.100 1.100 0 0 1 0-2.200z' },
  { name: 'YouTube', url: settings.value.youtube, path: 'M21.500 8.200a2.700 2.700 0 0 0-1.900-1.900C18 5.800 12 5.800 12 5.800s-6 0-7.600.5a2.700 2.700 0 0 0-1.900 1.900C2 9.800 2 12 2 12s0 2.200.5 3.800c.2.9 1 1.600 1.900 1.900 1.600.5 7.600.5 7.600.5s6 0 7.600-.5a2.700 2.700 0 0 0 1.900-1.900c.5-1.600.5-3.800.5-3.800s0-2.200-.5-3.800zM10 15V9l5.200 3z' }
].filter(link => link.url))
</script>

<template>
  <ul class="flex gap-2">
    <li v-for="link in links" :key="link.name">
      <a :href="link.url" target="_blank" rel="noopener noreferrer" :aria-label="`${link.name} (opens in a new tab)`" class="grid h-11 w-11 place-items-center rounded-full bg-sky-200 text-navy-900 transition hover:bg-sun-300 hover:text-[#16213F]">
        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path :d="link.path" /></svg>
      </a>
    </li>
  </ul>
</template>
