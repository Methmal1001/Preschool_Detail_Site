<script setup>
import { publicApi } from '~/services/public.js'
const { settings } = useSite()
const { data } = await usePublicData('admissions', async () => {
  const [programs, classes] = await Promise.all([publicApi.programs(), publicApi.classes()])
  return { programs, classes }
})
useSeo({ title: 'Admissions', description: 'Requirements, steps, available classes and the online application form for SRS Preschool.' })
const steps = [['Visit or call', 'See the classrooms and ask your questions.'], ['Apply online', 'Fill in one form and add your documents. It takes about ten minutes.'], ['Meet the teacher', 'A short, friendly play visit with your child.'], ['Hear from us', 'Follow the status online. We aim to reply within five working days.']]
const requirements = ['Child is between 2 and 6 years old on the start date', 'Copy of the birth certificate', 'Immunisation record', 'Contact details for a parent or guardian', 'One emergency contact who is not a parent', 'Details of allergies or medical needs, if any']
const faqs = [['Does my child need to be toilet trained?', 'No. Nursery teachers will support your child’s routine. Tell us what works at home.'], ['Can we start in the middle of a term?', 'Yes, if there is a place in the right class.'], ['What does Waitlisted mean?', 'The class is full right now. We will contact you in order as soon as a place opens.'], ['How do you protect our information?', 'Only admissions staff can open your application. The online tracker never shows medical or contact details.']]
const programOf = id => data.value.programs.find(p => p.id === Number(id))
</script>

<template>
  <div>
    <PageHero title="Joining SRS Preschool" :text="settings.admissionsOpen ? `Applications for ${settings.intake} are open.` : 'Applications are closed at the moment.'" image="/images/apple-desk" alt="A red apple on books beside ABC wooden blocks" tone="sun">
      <UiButton v-if="settings.admissionsOpen" to="/admissions/apply" size="lg" icon-end="ArrowRight">Start an application</UiButton>
      <UiButton to="/admissions/status" size="lg" variant="white">Track an application</UiButton>
    </PageHero>
    <section class="section !pt-10"><div class="wrap">
      <SectionHeading title="How it works" />
      <ol class="grid gap-8 sm:grid-cols-2 lg:grid-cols-4"><li v-for="([title, text], i) in steps" :key="title" v-reveal="i * 90"><span class="grid h-16 w-16 place-items-center rounded-2xl font-display text-3xl font-extrabold text-navy-900" :class="[themeAt(i).strong, i % 2 ? 'rotate-3' : '-rotate-3']">{{ i + 1 }}</span><h3 class="mt-5 text-2xl">{{ title }}</h3><p class="mt-2">{{ text }}</p></li></ol>
    </div></section>
    <section class="section bg-mint-100"><div class="wrap grid gap-12 lg:grid-cols-2 lg:gap-20">
      <div><h2 class="h-section">What you need</h2><ul class="mt-8 space-y-4"><li v-for="item in requirements" :key="item" class="flex gap-3 text-lg"><UiIcon name="CircleCheck" :size="26" class="text-mint-600" />{{ item }}</li></ul></div>
      <div><h2 class="h-section">Available classes</h2>
        <ul class="mt-8 divide-y divide-navy-900/10 rounded-4xl bg-white px-6"><li v-for="item in data.classes" :key="item.id" class="flex flex-wrap items-center justify-between gap-3 py-4"><div><h3 class="text-lg">{{ item.name }}</h3><p>{{ programOf(item.programId)?.title }}, {{ item.schedule }}</p></div><UiBadge v-if="programOf(item.programId)" :value="programOf(item.programId).admission" /></li></ul>
        <SampleTag class="mt-5" />
      </div>
    </div></section>
    <section class="section"><div class="wrap max-w-4xl"><h2 class="h-section">Questions parents ask</h2>
      <div class="mt-8 space-y-3"><details v-for="[question, answer] in faqs" :key="question" class="group rounded-3xl bg-sky-50 px-6"><summary class="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-display text-xl font-bold text-navy-900 [&::-webkit-details-marker]:hidden">{{ question }}<UiIcon name="ChevronDown" class="transition group-open:rotate-180" /></summary><p class="pb-6 text-lg">{{ answer }}</p></details></div>
    </div></section>
    <ApplyBanner />
  </div>
</template>
