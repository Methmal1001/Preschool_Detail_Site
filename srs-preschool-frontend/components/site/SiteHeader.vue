<script setup>
const { settings } = useSite()
const { session } = useAuth()
const route = useRoute()
const open = ref(false)
const panel = ref(null)
const { onKey } = useFocusTrap(panel, open, () => { open.value = false })
watch(() => route.fullPath, () => { open.value = false })

const links = [
  { label: 'Home', to: '/' }, { label: 'About Us', to: '/about' }, { label: 'Our Classes', to: '/programs' }, { label: 'Admissions', to: '/admissions' },
  { label: 'Gallery', to: '/gallery' }, { label: 'Activities', to: '/activities' }, { label: 'Events', to: '/events' }, { label: 'Contact Us', to: '/contact' }
]
const isCurrent = to => to === '/' ? route.path === '/' : route.path.startsWith(to)
const account = computed(() => session.value ? { label: 'My home', icon: 'House', to: homeFor(session.value.role) } : { label: 'Sign in', icon: 'User', to: '/login' })
// A bar that asks people to apply hides itself while applications are switched off.
const bar = computed(() => settings.value.barShow && settings.value.barText && (settings.value.admissionsOpen || settings.value.barPage !== '/admissions/apply'))
</script>

<template>
  <div v-if="bar" class="scope-light bg-navy-900 !text-white" data-test="top-bar">
    <p class="wrap flex min-h-11 flex-wrap items-center justify-center gap-x-3 py-2 text-center text-sm">
      <span class="min-w-0 break-words">{{ settings.barText }}</span>
      <NuxtLink v-if="settings.barPage !== 'none'" :to="settings.barPage" class="font-semibold text-sun-300 underline underline-offset-4">{{ settings.barLabel || SECTION_PAGES.find(p => p.value === settings.barPage)?.label }}</NuxtLink>
    </p>
  </div>
  <header class="sticky top-0 z-50 border-b border-navy-900/[.06] bg-white/95 backdrop-blur">
    <div class="wrap flex h-[4.5rem] items-center justify-between gap-3">
      <BrandLogo />
      <nav class="hidden xl:block" aria-label="Main">
        <ul class="flex items-center">
          <li v-for="link in links" :key="link.to">
            <NuxtLink :to="link.to" :aria-current="isCurrent(link.to) ? 'page' : undefined" class="relative block whitespace-nowrap px-2 py-3 2xl:px-3 font-semibold text-navy-700 transition hover:text-navy-900 aria-[current]:text-navy-900 after:absolute after:inset-x-2 after:bottom-1.5 after:h-1 after:origin-left after:scale-x-0 after:rounded-full after:bg-sun-400 after:transition-transform hover:after:scale-x-100 aria-[current]:after:scale-x-100">{{ link.label }}</NuxtLink>
          </li>
        </ul>
      </nav>
      <div class="flex items-center gap-2">
        <ThemeSwitch class="hidden xs:block" />
        <UiButton :to="account.to" variant="sun" class="whitespace-nowrap !px-3.5 xs:!px-5 [&_svg]:hidden xs:[&_svg]:block" :icon="account.icon">{{ account.label }}</UiButton>
        <button type="button" class="icon-btn xl:hidden" aria-label="Open menu" :aria-expanded="open" @click="open = true"><UiIcon name="Menu" :size="26" /></button>
      </div>
    </div>
  </header>
  <ClientOnly><Teleport to="#teleports">
    <Transition name="fade">
      <div v-if="open" ref="panel" role="dialog" aria-modal="true" aria-label="Menu" tabindex="-1" class="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-sky-100 outline-none xl:hidden" @keydown="onKey">
        <div class="wrap flex h-[4.5rem] shrink-0 items-center justify-between">
          <BrandLogo @click="open = false" />
          <div class="flex items-center gap-2">
            <ThemeSwitch />
            <button type="button" class="icon-btn bg-white" aria-label="Close menu" @click="open = false"><UiIcon name="X" :size="24" /></button>
          </div>
        </div>
        <nav class="wrap flex-1 py-4" aria-label="Mobile">
          <ul>
            <li v-for="link in links" :key="link.to">
              <NuxtLink :to="link.to" :aria-current="isCurrent(link.to) ? 'page' : undefined" class="flex items-center justify-between rounded-2xl px-4 py-3 font-display text-2xl font-bold text-navy-900 aria-[current]:bg-white" @click="open = false">{{ link.label }}<UiIcon name="ChevronRight" /></NuxtLink>
            </li>
          </ul>
        </nav>
        <div class="wrap grid gap-3 pb-8">
          <UiButton :to="account.to" variant="sun" size="lg" :icon="account.icon" @click="open = false">{{ account.label }}</UiButton>
        </div>
      </div>
    </Transition>
  </Teleport></ClientOnly>
</template>
