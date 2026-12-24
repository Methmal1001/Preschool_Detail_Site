<script setup>
import { publicApi } from '~/services/public.js'
const { data: staff } = await usePublicData('staff', () => publicApi.staff())
useSeo({ title: 'Teachers and staff', description: 'Meet the qualified early-years teachers and support staff at SRS Preschool.' })
</script>

<template>
  <div>
    <PageHero title="Teachers and staff" text="The people who tie the shoelaces, tell the stories and notice the small wins." image="/images/writing-together" alt="Two children working together at a yellow table" tone="sun" sample />
    <section class="section !pt-10"><div class="wrap"><ul class="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" data-test="staff">
      <li v-for="(person, i) in staff" :key="person.id" v-reveal="(i % 4) * 80"><StaffCard :person="person">
        <p class="mt-2">{{ person.bio }}</p>
        <dl class="mt-3 space-y-1.5"><div class="flex gap-2"><dt><span class="sr-only">Qualification</span><UiIcon name="GraduationCap" class="text-navy-500" /></dt><dd>{{ person.qualification }}</dd></div><div class="flex gap-2"><dt><span class="sr-only">Experience</span><UiIcon name="Award" class="text-navy-500" /></dt><dd>{{ person.experience }} years’ experience</dd></div></dl>
      </StaffCard></li>
    </ul></div></section>
    <ApplyBanner />
  </div>
</template>
