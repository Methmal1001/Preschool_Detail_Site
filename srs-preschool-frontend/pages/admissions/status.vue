<script setup>
definePageMeta({ layout: 'bench' })
import { admissionsApi } from '~/services/admissions.js'
const route = useRoute()
const { settings } = useSite()
const result = ref(null)
const failure = ref('')
const { values, errors, busy, validate } = useForm({ reference: String(route.query.ref || ''), email: '' }, { reference: required('Enter your reference number.'), email: [required('Enter the email you applied with.'), email()] })
async function check() {
  if (!validate()) return
  busy.value = true
  result.value = null
  failure.value = ''
  try { result.value = await admissionsApi.track(values.reference, values.email) }
  catch (error) { failure.value = error.message }
  finally { busy.value = false }
}
const meaning = { Pending: 'We have received the application and will start checking it soon.', 'Under Review': 'Our admissions team is looking at the application now.', Approved: 'Welcome to SRS! The office will contact you about the next steps.', Rejected: 'We cannot offer a place this time. The office can explain the decision.', Waitlisted: 'The class is full right now. We will contact you when a place opens.' }
useSeo({ title: 'Track an application', description: 'Check the status of an SRS Preschool admission application.', noindex: true })
</script>

<template>
  <div>
    <PageHero title="Track your application" text="Use the reference number we gave you and the email you applied with." tone="mint" :crumbs="[{ label: 'Admissions', to: '/admissions' }]" />
    <section class="section !pt-6"><div class="wrap grid gap-10 lg:grid-cols-2 lg:gap-16">
      <form novalidate class="space-y-5 self-start" data-test="status-form" @submit.prevent="check">
        <UiField v-model="values.reference" name="reference" label="Reference number" placeholder="SRS-2026-123456" required :error="errors.reference" />
        <UiField v-model="values.email" name="email" label="Email" type="email" autocomplete="email" required :error="errors.email" />
        <UiButton type="submit" size="lg" icon="Search" :busy="busy">Check status</UiButton>
        <p v-if="settings.showSampleLabels" class="rounded-2xl bg-sun-100 px-4 py-3">To try it, use your own test application, or sign in to the demo parent account to see a sample one.</p>
      </form>
      <div aria-live="polite">
        <div v-if="result" class="rounded-5xl bg-sky-50 p-8 sm:p-10" data-test="status-result"><p>{{ result.reference }}</p><h2 class="mb-4 mt-1 text-3xl">{{ result.childFirstName }}’s application</h2><UiBadge :value="result.status" class="!text-lg" /><p class="lead mb-8 mt-4">{{ meaning[result.status] }}</p><StatusTimeline :entries="result.timeline" /></div>
        <div v-else-if="failure" class="rounded-4xl bg-blush-100 p-7" role="alert"><h2 class="text-xl">No match found</h2><p class="mt-1">{{ failure }}</p></div>
      </div>
    </div></section>
  </div>
</template>
