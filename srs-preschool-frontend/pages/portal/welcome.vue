<script setup>
definePageMeta({ layout: 'bench' })
useHead({ title: 'Add your child | SRS Preschool' })
const { session, logout } = useAuth()
const { api } = usePortal()
const { data: children, refresh } = await useAsyncData('welcome-children', () => api.children())
const adding = ref(!children.value.length)
async function saved(child) {
  await refresh()
  adding.value = false
  useToast().success(`${child.name} is added.`)
  await nextTick()
  window.scrollTo({ top: 0 })
}
</script>

<template>
  <div class="wrap max-w-xl py-8 sm:py-12">
    <h1 class="text-3xl leading-tight sm:text-5xl">Welcome, {{ session?.name.split(' ')[0] }}!</h1><p lang="si" class="mt-1 text-xl font-semibold">සාදරයෙන් පිළිගනිමු!</p>
    <template v-if="adding">
      <p class="lead mt-3">{{ children.length ? 'Tell us about your next child.' : 'First, tell us about your child. It takes one minute.' }}</p>
      <section class="mt-6 rounded-4xl bg-white p-5 shadow-soft sm:p-8"><ChildForm @saved="saved" /></section>
      <div class="mt-5 text-center"><UiButton v-if="children.length" variant="ghost" @click="adding = false">Cancel</UiButton><UiButton v-else variant="ghost" icon="LogOut" @click="logout">Sign out</UiButton></div>
    </template>
    <div v-else class="relative mt-6 overflow-hidden rounded-4xl bg-white p-5 shadow-soft sm:p-8" data-test="children-added">
      <ConfettiBurst />
      <h2 class="text-2xl">Your children</h2>
      <ul class="mt-4 space-y-3"><li v-for="(child, i) in children" :key="child.id" class="flex items-center gap-4 rounded-3xl p-3" :class="themeAt(i).mid"><UiAvatar :name="child.name" class="h-14 w-14 rounded-full" /><span><span class="block font-display text-xl font-bold text-navy-900">{{ child.name }}</span>{{ child.className }}</span></li></ul>
      <div class="relative z-20 mt-6 grid gap-3"><UiButton size="lg" variant="sun" to="/portal" icon-end="ArrowRight">Open my calendar</UiButton><UiButton size="lg" variant="outline" icon="Plus" @click="adding = true">Add another child</UiButton></div>
    </div>
  </div>
</template>
