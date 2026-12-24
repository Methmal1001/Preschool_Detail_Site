<script setup>
import { publicApi } from '~/services/public.js'
import { admissionsApi } from '~/services/admissions.js'
import { createPortalApi } from '~/services/portal.js'

const { settings } = useSite()
const { session, isParent, isAdmin } = useAuth()
const route = useRoute()
const { data: programs } = await usePublicData('apply-programs', () => publicApi.programs())
const choices = computed(() => programs.value.filter(p => p.admission !== 'Closed').map(p => ({ value: p.id, label: `${p.title} (${p.ageGroup})${p.admission === 'Waitlist' ? ', waitlist only' : ''}` })))
useSeo({ title: 'Apply online', description: 'Apply for a place at SRS Preschool. The online form takes about ten minutes.' })

const { values, errors, busy, checkField, validate, submit } = useForm({
  childName: '', dateOfBirth: '', gender: '', programId: '', startDate: '', previousSchool: '',
  guardianName: '', relationship: '', email: '', phone: '', address: '', emergencyName: '', emergencyPhone: '', emergencyRelationship: '',
  allergies: '', medicalNotes: '', documents: [], photoConsent: false, consentAccurate: false, consentTerms: false
}, {
  childName: required('Enter your child’s full name.'), dateOfBirth: [required('Enter the date of birth.'), childAge(2, 6)], gender: required('Choose an option.'), programId: required('Choose a class.'),
  startDate: [required('Choose a start date.'), value => value >= schoolToday() ? '' : 'Choose a date in the future.'],
  guardianName: required('Enter your full name.'), relationship: required('Choose an option.'), email: [required('We need an email to contact you.'), email()], phone: [required('We need a phone number.'), phone()], address: required('Enter your home address.'),
  emergencyName: required('Enter a name.'), emergencyPhone: [required('Enter a phone number.'), phone()], emergencyRelationship: required('Tell us how they know your child.'),
  consentAccurate: required('Please confirm this.'), consentTerms: required('Please confirm this.')
})
const steps = [
  { title: 'Your child', fields: ['childName', 'dateOfBirth', 'gender', 'programId', 'startDate'] },
  { title: 'Parent or guardian', fields: ['guardianName', 'relationship', 'email', 'phone', 'address', 'emergencyName', 'emergencyPhone', 'emergencyRelationship'] },
  { title: 'Health', fields: [] }, { title: 'Documents', fields: [] }, { title: 'Check and send', fields: ['consentAccurate', 'consentTerms'] }
]
const step = ref(0)
const done = ref(null)
const heading = ref(null)
const go = async (index) => { step.value = index; await nextTick(); heading.value?.focus(); heading.value?.scrollIntoView({ block: 'center' }) }
const next = () => validate(steps[step.value].fields) && go(step.value + 1)
const send = () => validate(steps[4].fields) && submit(async () => {
  done.value = await admissionsApi.submit(toRaw(values), session.value)
  await nextTick()
  heading.value?.focus()
  window.scrollTo({ top: 0 })
})
onMounted(async () => {
  const wanted = Number(route.query.program)
  if (choices.value.some(c => c.value === wanted)) values.programId = wanted
  if (isParent.value) {
    const profile = await createPortalApi(session.value).profile().catch(() => null)
    if (profile) Object.assign(values, { guardianName: profile.name, email: profile.email, phone: profile.phone, address: profile.address })
  }
})
const programName = computed(() => programs.value.find(p => p.id === values.programId)?.title || '')
const summary = computed(() => [['Child', values.childName], ['Date of birth', formatDate(values.dateOfBirth)], ['Class', programName.value], ['Start date', formatDate(values.startDate)], ['Parent or guardian', `${values.guardianName} (${values.relationship})`], ['Email', values.email], ['Phone', values.phone], ['Emergency contact', `${values.emergencyName}, ${values.emergencyPhone}`], ['Allergies', values.allergies || 'None given'], ['Medical notes', values.medicalNotes || 'None given'], ['Documents', values.documents.map(d => d.name).join(', ') || 'None added. You can bring them to the office.']])
const relations = ['Mother', 'Father', 'Guardian', 'Grandparent', 'Other']
</script>

<template>
  <div class="bg-sky-100 pb-20">
    <div class="wrap max-w-4xl pt-10 sm:pt-14">
      <div v-if="done" class="rounded-5xl bg-white p-8 text-center shadow-soft sm:p-14" data-test="apply-done">
        <span class="mx-auto grid h-20 w-20 place-items-center rounded-full bg-mint-200 text-mint-600"><UiIcon name="PartyPopper" :size="36" /></span>
        <h1 ref="heading" tabindex="-1" class="mt-6 text-4xl outline-none">We have your application</h1>
        <p class="lead mt-3">Keep this reference number. We will contact you with our answer. You can also check it here with this number and your email.</p>
        <p class="mx-auto mt-7 w-fit select-all rounded-3xl bg-sun-200 px-7 py-5 font-display text-2xl font-extrabold tracking-wide text-navy-900 sm:text-4xl" data-test="reference">{{ done.reference }}</p>
        <div class="mt-8 flex flex-wrap justify-center gap-3"><UiButton :to="isAdmin ? '/admin/admissions' : isParent ? '/portal/applications' : { path: '/admissions/status', query: { ref: done.reference } }" size="lg">Check the status</UiButton><UiButton to="/" size="lg" variant="outline">Back to the home page</UiButton></div>
      </div>
      <div v-else-if="!settings.admissionsOpen" class="rounded-5xl bg-white p-8 sm:p-14"><h1 class="text-4xl">Applications are closed</h1><p class="lead mt-3">Send us a message and we will tell you when the next intake opens.</p><UiButton to="/contact" class="mt-6" size="lg">Contact the office</UiButton></div>
      <template v-else>
        <h1 class="text-4xl tracking-tight sm:text-5xl">Apply for a place</h1>
        <p class="lead mt-3">About ten minutes. Your details are seen only by our teachers and office.</p>
        <p v-if="settings.showSampleLabels" class="mt-4 flex gap-2 rounded-2xl bg-sun-200 px-4 py-3 text-navy-900"><UiIcon name="Info" class="mt-0.5" />Preview version: what you enter is saved only in this browser. Please use made-up details.</p>
        <ol class="mt-8 grid grid-cols-5 gap-2" aria-label="Progress"><li v-for="(item, i) in steps" :key="item.title" :aria-current="i === step ? 'step' : undefined"><span class="block h-2.5 rounded-full transition-colors duration-500" :class="i <= step ? 'bg-navy-900' : 'bg-white'" /><span class="mt-2 hidden text-sm font-semibold sm:block" :class="i === step ? 'text-navy-900' : 'text-navy-500'">{{ item.title }}</span></li></ol>
        <form novalidate class="mt-6 rounded-5xl bg-white p-6 shadow-soft sm:p-12" data-test="apply-form" @submit.prevent="step < 4 ? next() : send()">
          <p class="font-semibold text-sky-700">Step {{ step + 1 }} of 5</p>
          <h2 ref="heading" tabindex="-1" class="mb-7 mt-1 text-3xl outline-none">{{ steps[step].title }}</h2>
          <div v-if="step === 0" class="grid gap-5 sm:grid-cols-2">
            <UiField v-model="values.childName" name="childName" label="Child’s full name" required :error="errors.childName" class="sm:col-span-2" @blur="checkField('childName')" />
            <UiField v-model="values.dateOfBirth" name="dateOfBirth" label="Date of birth" type="date" required :error="errors.dateOfBirth" @change="checkField('dateOfBirth')" />
            <UiField v-model="values.gender" name="gender" label="Gender" type="select" :options="['Girl', 'Boy', 'Prefer not to say']" required :error="errors.gender" @change="checkField('gender')" />
            <UiField v-model="values.programId" name="programId" label="Class" type="select" :options="choices" required :error="errors.programId" @change="checkField('programId')" />
            <UiField v-model="values.startDate" name="startDate" label="Preferred start date" type="date" required :error="errors.startDate" @change="checkField('startDate')" />
            <UiField v-model="values.previousSchool" label="Previous preschool or daycare" hint="Leave empty if this is the first one." class="sm:col-span-2" />
          </div>
          <div v-else-if="step === 1" class="grid gap-5 sm:grid-cols-2">
            <UiField v-model="values.guardianName" name="guardianName" label="Your full name" autocomplete="name" required :error="errors.guardianName" @blur="checkField('guardianName')" />
            <UiField v-model="values.relationship" name="relationship" label="Relationship to child" type="select" :options="relations" required :error="errors.relationship" @change="checkField('relationship')" />
            <UiField v-model="values.email" name="email" label="Email" type="email" autocomplete="email" required :error="errors.email" @blur="checkField('email')" />
            <UiField v-model="values.phone" name="phone" label="Phone number" type="tel" autocomplete="tel" required :error="errors.phone" @blur="checkField('phone')" />
            <UiField v-model="values.address" name="address" label="Home address" autocomplete="street-address" required :error="errors.address" class="sm:col-span-2" @blur="checkField('address')" />
            <h3 class="mt-4 text-xl sm:col-span-2">Emergency contact</h3>
            <UiField v-model="values.emergencyName" name="emergencyName" label="Full name" required :error="errors.emergencyName" @blur="checkField('emergencyName')" />
            <UiField v-model="values.emergencyPhone" name="emergencyPhone" label="Phone number" type="tel" required :error="errors.emergencyPhone" @blur="checkField('emergencyPhone')" />
            <UiField v-model="values.emergencyRelationship" name="emergencyRelationship" label="Relationship to child" placeholder="Aunt, neighbour, family friend" required :error="errors.emergencyRelationship" class="sm:col-span-2" @blur="checkField('emergencyRelationship')" />
          </div>
          <div v-else-if="step === 2" class="grid gap-5">
            <UiField v-model="values.allergies" name="allergies" label="Allergies" hint="Food, medicine, insects or anything else. Leave empty if none." />
            <UiField v-model="values.medicalNotes" label="Medical conditions, medicines or extra support" type="textarea" hint="Shared only with your child’s teacher." />
          </div>
          <DocumentPicker v-else-if="step === 3" v-model="values.documents" />
          <div v-else>
            <dl class="divide-y divide-navy-900/10 rounded-3xl bg-sky-50 px-6"><div v-for="[label, value] in summary" :key="label" class="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]"><dt>{{ label }}</dt><dd class="break-words font-semibold text-navy-900">{{ value }}</dd></div></dl>
            <div class="mt-7 space-y-3">
              <UiField v-model="values.photoConsent" type="checkbox" label="Optional: the school may publish photos and videos that include my child." hint="You can change this at any time." />
              <UiField v-model="values.consentAccurate" name="consentAccurate" type="checkbox" required label="The information I have given is correct, and I am this child’s parent or legal guardian." :error="errors.consentAccurate" />
              <UiField v-model="values.consentTerms" name="consentTerms" type="checkbox" required label="I agree to the terms and to the school using these details to process the application." :error="errors.consentTerms" />
              <p><NuxtLink to="/terms" target="_blank" class="link">Read the terms</NuxtLink> <NuxtLink to="/privacy" target="_blank" class="link ml-4">Read the privacy page</NuxtLink></p>
            </div>
          </div>
          <div class="mt-10 flex flex-wrap justify-between gap-3">
            <UiButton v-if="step" variant="outline" size="lg" icon="ArrowLeft" @click="go(step - 1)">Back</UiButton><span v-else />
            <UiButton type="submit" size="lg" :variant="step === 4 ? 'sun' : 'primary'" :busy="busy" data-test="next">{{ step === 4 ? 'Send application' : 'Continue' }}</UiButton>
          </div>
        </form>
      </template>
    </div>
  </div>
</template>
