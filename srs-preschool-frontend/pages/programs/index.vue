<script setup>
import { publicApi } from '~/services/public.js'
const { data: programs } = await usePublicData('programs', () => publicApi.programs())
const age = ref('')
const ages = [2, 3, 4, 5, 6]
const range = text => (text.match(/\d+/g) || [0, 99]).map(Number)
const shown = computed(() => programs.value.filter((p) => { const [low, high] = range(p.ageGroup); return !age.value || (age.value >= low && age.value <= (high ?? low)) }))
useSeo({ title: 'Programs and classes', description: 'Nursery, pre-kindergarten, kindergarten and enrichment programs for children aged two to six at SRS Preschool.' })
</script>

<template>
  <div>
    <PageHero title="Programs and classes" text="Seven ways to learn through play. Choose your child’s age to see what fits." image="/images/toddler-toys" alt="A toddler sitting among soft toys and wooden food" tone="mint" />
    <section class="section !pt-10"><div class="wrap">
      <div class="mb-10 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by age">
        <span class="mr-2 font-display text-lg font-bold text-navy-900">My child is</span>
        <button v-for="value in ['', ...ages]" :key="value" type="button" :aria-pressed="age === value" class="min-h-11 min-w-11 rounded-full px-4 font-semibold transition" :class="age === value ? 'bg-navy-900 text-white' : 'bg-navy-900/[.05] text-navy-900 hover:bg-navy-900/10'" @click="age = value">{{ value || 'Any age' }}</button>
      </div>
      <ul class="grid gap-6 md:grid-cols-2 lg:grid-cols-3" data-test="programs"><li v-for="program in shown" :key="program.id"><ProgramCard :program="program" /></li></ul>
      <UiEmpty v-if="!shown.length" title="No programs for this age right now" text="Contact us and we will help you find the best fit." />
    </div></section>
    <ApplyBanner />
  </div>
</template>
