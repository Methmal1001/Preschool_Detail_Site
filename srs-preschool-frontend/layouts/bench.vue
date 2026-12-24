<script setup>
/** A calm frame for children and first-time parents: no menus, just a way home. */
const { session } = useAuth()
const home = computed(() => homeFor(session.value?.role))
const route = useRoute()
</script>

<template>
  <div class="min-h-dvh overflow-x-clip bg-sky-50">
    <a href="#main" class="sr-only z-[90] rounded-full bg-navy-900 px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
    <header class="sticky top-0 z-50 border-b border-navy-900/[.06] bg-white/95 pt-[env(safe-area-inset-top)] backdrop-blur"><div class="wrap flex h-[4.5rem] items-center justify-between gap-2"><BrandLogo :to="home" /><div class="flex items-center gap-1"><ThemeSwitch /><UiButton v-if="route.path !== '/portal/welcome'" :to="home" variant="ghost" icon="House">Home</UiButton></div></div></header>
    <main id="main" tabindex="-1" class="outline-none"><slot /></main>
  </div>
</template>
