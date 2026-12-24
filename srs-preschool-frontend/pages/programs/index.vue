<script setup>
import { publicApi } from '~/services/public.js'
const { data: programs } = await usePublicData('programs', () => publicApi.programs())
useSeo({ title: 'Our classes', description: 'Baby Class and Upper Class at SRS Preschool. Sinhala medium, 8.30 to 11.30 am, with daily English practice.' })
</script>

<template>
  <div>
    <PageHero title="Our two classes" text="Baby Class and Upper Class meet every weekday morning, in Sinhala, with English practice every day." image="/images/toddler-toys" alt="A toddler sitting among soft toys and wooden food" tone="mint" />
    <section class="section !pt-10"><div class="wrap">
      <ul class="grid gap-6 md:grid-cols-2" data-test="programs"><li v-for="program in programs" :key="program.id"><ProgramCard :program="program" /></li></ul>
      <UiEmpty v-if="!programs.length" title="Class details are coming soon" text="Contact us and we will help you." />
    </div></section>
    <ApplyBanner />
  </div>
</template>
