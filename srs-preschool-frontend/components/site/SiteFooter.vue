<script setup>
const { settings } = useSite()
const groups = computed(() => [
  { title: 'Our school', links: [['About us', '/about'], ['Teachers and staff', '/staff'], ['Parent testimonials', '/testimonials'], ['Gallery', '/gallery']] },
  { title: 'Learning', links: [['Our classes', '/programs'], ['Activities', '/activities'], ['Events and notices', '/events']] },
  { title: 'Families', links: [['Admissions', '/admissions'], ...(settings.value.admissionsOpen ? [['Apply online', '/admissions/apply']] : []), ['Track an application', '/admissions/status'], ['Contact us', '/contact'], ['Parent sign in', '/login']] }
])
const phoneHref = computed(() => `tel:${settings.value.phone.replace(/[^\d+]/g, '')}`)
</script>

<template>
  <footer class="scope-light relative bg-navy-900 pt-20 text-sky-100">
    <div class="absolute inset-x-0 top-0 h-3 bg-[linear-gradient(90deg,#93CFF3_0_20%,#FFDC6B_20%_40%,#FFADC2_40%_60%,#8AD8B1_60%_80%,#BDAEF0_80%)]" />
    <div class="wrap grid gap-12 lg:grid-cols-[1.3fr_2fr]">
      <div>
        <BrandLogo light />
        <p class="mt-5 max-w-xs text-lg">{{ settings.tagline }}.</p>
        <address class="mt-6 space-y-1 not-italic">
          <p>{{ settings.address }}</p>
          <p><a :href="phoneHref" class="inline-block py-1 font-semibold text-white hover:underline">{{ settings.phone }}</a></p>
          <p><a :href="`mailto:${settings.email}`" class="inline-block break-all py-1 font-semibold text-white hover:underline">{{ settings.email }}</a></p>
        </address>
        <SocialLinks class="mt-5" />
      </div>
      <div class="grid grid-cols-1 gap-8 xs:grid-cols-2 md:grid-cols-3">
        <nav v-for="group in groups" :key="group.title" :aria-label="group.title">
          <h2 class="mb-3 text-lg text-white">{{ group.title }}</h2>
          <ul><li v-for="[label, to] in group.links" :key="to"><NuxtLink :to="to" class="inline-block py-1.5 hover:text-white hover:underline">{{ label }}</NuxtLink></li></ul>
        </nav>
      </div>
    </div>
    <div class="wrap mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 py-6 text-sm">
      <p>© {{ new Date().getFullYear() }} {{ settings.schoolName }}. <span v-if="settings.showSampleLabels">Names, photos, figures and contact details on this preview are samples.</span></p>
      <p class="flex gap-5"><NuxtLink to="/privacy" class="py-1 hover:underline">Privacy</NuxtLink><NuxtLink to="/terms" class="py-1 hover:underline">Terms</NuxtLink></p>
    </div>
  </footer>
</template>
