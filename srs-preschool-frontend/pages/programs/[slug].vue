<script setup>
import { publicApi } from '~/services/public.js'
const route = useRoute()
const { settings } = useSite()
const { data } = await useAsyncData(`program-${route.params.slug}`, async () => {
  const [program, classes, all] = await Promise.all([publicApi.program(route.params.slug), publicApi.classes(), publicApi.programs()])
  return { program, classes: classes.filter(c => Number(c.programId) === program?.id), others: all.filter(p => p.slug !== route.params.slug).slice(0, 3) }
})
if (!data.value?.program && import.meta.server) setResponseStatus(useRequestEvent(), 404)
const program = computed(() => data.value?.program)
const theme = computed(() => themeOf(program.value?.color))
useSeo({ title: () => program.value?.title || 'Program', description: () => program.value?.description || '', image: program.value?.image?.startsWith('/images/') ? `${program.value.image}-960.webp` : undefined })
</script>

<template>
  <div v-if="program">
    <PageHero :title="program.title" :text="program.description" :image="program.image" :alt="`Sample photo for ${program.title}`" :tone="program.color" :crumbs="[{ label: 'Our classes', to: '/programs' }]">
      <UiButton v-if="settings.admissionsOpen && program.admission !== 'Closed'" :to="{ path: '/admissions/apply', query: { program: program.id } }" size="lg" icon-end="ArrowRight">{{ program.admission === 'Waitlist' ? 'Join the waitlist' : 'Apply for this class' }}</UiButton>
      <UiBadge :value="program.admission" class="!bg-white !px-4 !py-2 !text-base">Admission: {{ program.admission }}</UiBadge>
    </PageHero>
    <section class="section !pt-10"><div class="wrap grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
      <div class="space-y-12">
        <div><h2 class="text-3xl">What children learn</h2><ul class="mt-5 space-y-3"><li v-for="item in program.objectives" :key="item" class="flex gap-3 text-lg"><span class="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-navy-900" :class="theme.strong"><UiIcon name="Check" :size="16" /></span>{{ item }}</li></ul></div>
        <div><h2 class="text-3xl">What we do together</h2><ul class="mt-5 flex flex-wrap gap-3"><li v-for="item in program.activities" :key="item" class="rounded-full px-5 py-2.5 text-lg font-semibold text-navy-900" :class="theme.mid">{{ item }}</li></ul></div>
        <div v-if="data.classes.length"><h2 class="text-3xl">Class times</h2><ul class="mt-5 grid gap-4 sm:grid-cols-2"><li v-for="item in data.classes" :key="item.id" class="panel p-5"><h3 class="text-xl">{{ item.name }}</h3><p class="mt-1">{{ item.schedule }}</p><p>Up to {{ item.capacity }} children</p></li></ul></div>
      </div>
      <aside class="self-start rounded-4xl p-7" :class="theme.soft">
        <h2 class="text-2xl">At a glance</h2>
        <dl class="mt-5 space-y-5"><div><dt class="font-semibold text-navy-900">Age group</dt><dd>{{ program.ageGroup }}</dd></div><div><dt class="font-semibold text-navy-900">Class information</dt><dd>{{ program.classInfo }}</dd></div><div><dt class="font-semibold text-navy-900">Facilities</dt><dd>{{ program.facilities.join(', ') }}</dd></div></dl>
        <SampleTag class="mt-6" />
      </aside>
    </div></section>
    <section class="section bg-sky-50"><div class="wrap"><SectionHeading title="The other class" to="/programs" link-label="Both classes" /><ul class="grid gap-6 md:grid-cols-2"><li v-for="item in data.others" :key="item.id"><ProgramCard :program="item" /></li></ul></div></section>
  </div>
  <div v-else class="wrap section"><UiEmpty title="This class is not available" text="It may have been renamed or unpublished."><UiButton to="/programs">See our classes</UiButton></UiEmpty></div>
</template>
