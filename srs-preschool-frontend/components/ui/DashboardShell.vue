<script setup>
/** Shared frame for the parent portal and the admin dashboard: sidebar on desktop, drawer on small screens. */
defineProps({ groups: { type: Array, required: true }, home: { type: String, required: true }, label: { type: String, required: true } })
const route = useRoute()
const { session, logout } = useAuth()
const open = ref(false)
const panel = ref(null)
const { onKey } = useFocusTrap(panel, open, () => { open.value = false })
watch(() => route.fullPath, () => { open.value = false })
const isCurrent = (to, home) => to === home ? route.path === home : route.path.startsWith(to)
const leave = () => { open.value = false; logout() }
</script>

<template>
  <div class="min-h-dvh bg-sky-50 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
    <a href="#main" class="sr-only z-[90] rounded-full bg-navy-900 px-5 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
    <Transition name="fade"><div v-if="open" class="scope-light fixed inset-0 z-[60] bg-navy-900/60 lg:hidden" @click="open = false" /></Transition>
    <aside
      ref="panel" :role="open ? 'dialog' : undefined" :aria-label="`${label} menu`" tabindex="-1" class="fixed inset-y-0 left-0 z-[61] flex w-72 max-w-[86vw] flex-col bg-white outline-none transition-transform duration-300 lg:visible lg:sticky lg:top-0 lg:h-dvh lg:w-auto lg:translate-x-0 lg:border-r lg:border-navy-900/[.07]"
      :class="open ? 'visible' : 'invisible -translate-x-full'" @keydown="open && onKey($event)"
    >
      <div class="flex h-[4.5rem] shrink-0 items-center justify-between px-5"><BrandLogo :to="home" /><button type="button" class="icon-btn lg:hidden" aria-label="Close menu" @click="open = false"><UiIcon name="X" /></button></div>
      <nav class="flex-1 overflow-y-auto px-3 pb-4" :aria-label="label">
        <div v-for="group in groups" :key="group.title" class="mt-4 first:mt-1">
          <h2 v-if="group.title" class="mb-1 px-3 !font-sans text-sm !font-semibold !text-navy-500">{{ group.title }}</h2>
          <ul><li v-for="item in group.items" :key="item.to"><NuxtLink :to="item.to" :aria-current="isCurrent(item.to, home) ? 'page' : undefined" class="flex min-h-11 items-center gap-3 rounded-2xl px-3 font-semibold text-navy-700 transition hover:bg-sky-50 hover:text-navy-900 aria-[current]:bg-sky-200 aria-[current]:text-navy-900"><UiIcon :name="item.icon" />{{ item.label }}<span v-if="item.count" class="scope-light ml-auto rounded-full bg-sun-300 px-2 text-sm text-navy-900">{{ item.count }}<span class="sr-only"> unread</span></span></NuxtLink></li></ul>
        </div>
      </nav>
      <div class="border-t border-navy-900/[.07] p-3">
        <NuxtLink to="/" class="flex min-h-11 items-center gap-3 rounded-2xl px-3 font-semibold hover:bg-sky-50"><UiIcon name="House" />View website</NuxtLink>
        <button type="button" class="flex min-h-11 w-full items-center gap-3 rounded-2xl px-3 font-semibold hover:bg-sky-50" data-test="logout" @click="leave"><UiIcon name="LogOut" />Sign out</button>
      </div>
    </aside>
    <div class="min-w-0">
      <header class="sticky top-0 z-40 flex h-[4.5rem] items-center gap-3 border-b border-navy-900/[.06] bg-white/95 px-4 backdrop-blur sm:px-8">
        <button type="button" class="icon-btn -ml-2 lg:hidden" aria-label="Open menu" :aria-expanded="open" @click="open = true"><UiIcon name="Menu" :size="24" /></button>
        <p class="min-w-0 flex-1 truncate font-display text-lg font-bold text-navy-900">{{ label }}</p>
        <slot name="tools" /><ThemeSwitch />
        <div v-if="session" class="flex items-center gap-2.5"><p class="hidden text-right leading-tight sm:block"><span class="block font-semibold text-navy-900">{{ session.name }}</span><span class="text-sm text-navy-500">{{ session.role }}</span></p><UiAvatar :name="session.name" class="h-11 w-11 rounded-full" /></div>
      </header>
      <main id="main" tabindex="-1" class="mx-auto max-w-7xl px-4 py-7 outline-none sm:px-8 sm:py-9"><slot /></main>
    </div>
  </div>
</template>
