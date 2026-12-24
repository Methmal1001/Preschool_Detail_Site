<script setup>
import { publicApi } from '~/services/public.js'
const route = useRoute()
const router = useRouter()
const { data: activities } = await usePublicData('activities', () => publicApi.activities())
const category = ref('')
const categories = computed(() => [...new Set(activities.value.map(a => a.category))])
const shown = computed(() => activities.value.filter(a => !category.value || a.category === category.value))
const active = computed(() => activities.value.find(a => String(a.id) === route.query.open))
const last = shallowRef({})
watch(active, (value) => { if (value) last.value = value }, { immediate: true })
const close = () => router.replace({ query: {} })
useSeo({ title: 'Activities', description: 'Painting, music, storytelling, gardening, outdoor games and more: what children do each week at SRS Preschool.' })
</script>

<template>
  <div>
    <PageHero title="What we do all day" text="Play with a purpose, planned by teachers and led by children." image="/images/craft-table" alt="Children drawing at a wooden table covered in pens and painted stones" tone="sun" />
    <section class="section !pt-10"><div class="wrap">
      <div class="mb-10 flex flex-wrap gap-2" role="group" aria-label="Filter activities"><button v-for="value in ['', ...categories]" :key="value" type="button" :aria-pressed="category === value" class="min-h-11 rounded-full px-4 font-semibold transition" :class="category === value ? 'bg-navy-900 text-white' : 'bg-navy-900/[.05] text-navy-900 hover:bg-navy-900/10'" @click="category = value">{{ value || 'All activities' }}</button></div>
      <ul class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-test="activities">
        <li v-for="activity in shown" :key="activity.id">
          <NuxtLink :to="{ query: { open: activity.id } }" :scroll="false" replace class="group block h-full overflow-hidden rounded-4xl transition duration-300 hover:-translate-y-1" :class="themeOf(activity.color).soft">
            <AppImage :src="activity.image" :alt="`Sample photo for ${activity.title}`" class="aspect-[4/3] w-full" />
            <span class="block p-6"><span class="block font-display text-2xl font-bold text-navy-900">{{ activity.title }}</span><span class="mt-2 block">{{ activity.summary }}</span><span class="mt-4 inline-flex items-center gap-2 font-display font-semibold text-navy-900">More details<UiIcon name="ArrowRight" :size="17" class="transition group-hover:translate-x-1" /></span></span>
          </NuxtLink>
        </li>
      </ul>
    </div></section>
    <UiModal :open="!!active" :title="last.title || ''" wide @close="close">
      <AppImage v-if="last.image" :src="last.image" :alt="`Sample photo for ${last.title}`" class="aspect-[16/9] w-full rounded-3xl" />
      <p class="lead mt-6">{{ last.description }}</p>
      <dl class="mt-6 grid gap-4 xs:grid-cols-3"><div v-for="[label, value] in [['Type', last.category], ['How often', last.frequency], ['Ages', last.ageGroup]]" :key="label" class="rounded-2xl bg-sky-50 p-4"><dt class="text-sm">{{ label }}</dt><dd class="font-display text-lg font-bold text-navy-900">{{ value }}</dd></div></dl>
    </UiModal>
    <ApplyBanner />
  </div>
</template>
