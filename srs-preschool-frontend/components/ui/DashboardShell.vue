<script setup>
/** Shared frame for the parent portal and the admin dashboard: sidebar on desktop, drawer on small screens. */
defineProps({ groups: { type: Array, required: true }, tabs: { type: Array, default: () => [] }, home: { type: String, required: true }, label: { type: String, required: true } })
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
        <component :is="group.folded ? 'details' : 'div'" v-for="group in groups" :key="group.title" :open="group.folded ? group.items.some(i => isCurrent(i.to, home)) : undefined" class="group mt-3 first:mt-1">
          <component :is="group.folded ? 'summary' : 'h2'" v-if="group.title" class="mb-1 flex min-h-9 items-center justify-between px-3 !font-sans text-sm !font-semibold !text-navy-500 [&::-webkit-details-marker]:hidden" :class="{ 'min-h-11 cursor-pointer list-none rounded-2xl hover:bg-sky-50': group.folded }">{{ group.title }}<UiIcon v-if="group.folded" name="ChevronDown" :size="18" class="transition group-open:rotate-180" /></component>
          <ul><li v-for="item in group.items" :key="item.to"><NuxtLink :to="item.to" :aria-current="isCurrent(item.to, home) ? 'page' : undefined" class="flex min-h-12 items-center gap-3 rounded-2xl px-3 text-[1.05rem] font-semibold text-navy-700 transition hover:bg-sky-50 hover:text-navy-900 aria-[current]:bg-sky-200 aria-[current]:text-navy-900"><UiIcon :name="item.icon" />{{ item.label }}<span v-if="item.count" class="scope-light ml-auto rounded-full bg-sun-300 px-2 text-sm text-navy-900">{{ item.count }}<span class="sr-only"> unread</span></span></NuxtLink></li></ul>
        </component>
      </nav>
      <div class="border-t border-navy-900/[.07] p-3">
        <NuxtLink to="/" class="flex min-h-11 items-center gap-3 rounded-2xl px-3 font-semibold hover:bg-sky-50"><UiIcon name="House" />View website</NuxtLink>
        <button type="button" class="flex min-h-11 w-full items-center gap-3 rounded-2xl px-3 font-semibold hover:bg-sky-50" data-test="logout" @click="leave"><UiIcon name="LogOut" />Sign out</button>
      </div>
    </aside>
    <nav class="fixed inset-x-0 bottom-0 z-50 border-t border-navy-900/[.08] bg-white pb-[env(safe-area-inset-bottom)] shadow-lift lg:hidden" aria-label="Quick menu" data-test="tabs">
      <div class="mx-auto grid max-w-xl auto-cols-fr grid-flow-col">
        <NuxtLink v-for="tab in tabs" :key="tab.to" :to="tab.to" :aria-current="isCurrent(tab.to, home) ? 'page' : undefined" class="group flex min-h-[4.25rem] flex-col items-center justify-center gap-0.5 text-xs font-semibold text-navy-700 xs:text-sm"><span class="grid h-8 w-14 place-items-center rounded-full transition group-aria-[current]:bg-sun-200 group-aria-[current]:text-navy-900"><UiIcon :name="tab.icon" :size="23" /></span>{{ tab.label }}</NuxtLink>
        <button type="button" class="flex min-h-[4.25rem] flex-col items-center justify-center gap-0.5 text-xs font-semibold text-navy-700 xs:text-sm" aria-label="Open menu" :aria-expanded="open" @click="open = true"><span class="grid h-8 w-14 place-items-center"><UiIcon name="Menu" :size="23" /></span>Menu</button>
      </div>
    </nav>
    <div class="min-w-0">
      <header class="sticky top-0 z-40 flex h-16 items-center gap-1 border-b sm:h-[4.5rem] sm:gap-3 border-navy-900/[.06] bg-white/95 px-4 backdrop-blur sm:px-8">
        <p class="min-w-0 flex-1 truncate font-display text-lg font-bold text-navy-900">{{ label }}</p>
        <slot name="tools" /><ThemeSwitch />
        <div v-if="session" class="flex items-center gap-2.5"><p class="hidden text-right leading-tight sm:block"><span class="block font-semibold text-navy-900">{{ session.name }}</span><span class="text-sm text-navy-500">{{ session.role }}</span></p><UiAvatar :name="session.name" class="h-10 w-10 rounded-full sm:h-11 sm:w-11" /></div>
      </header>
      <main id="main" tabindex="-1" class="mx-auto max-w-7xl px-4 pb-32 pt-5 outline-none sm:px-8 sm:pt-9 lg:pb-12"><slot /></main>
    </div>
  </div>
</template>
