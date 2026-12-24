<script setup>
definePageMeta({ layout: 'auth' })
useSeo({ title: 'Sign in', description: 'Sign in to the SRS Preschool parent portal.', noindex: true })
const { login, session } = useAuth()
const { settings } = useSite()
const route = useRoute()
const failure = ref('')
const { values, errors, busy, validate } = useForm({ email: '', password: '' }, { email: [required('Enter your email.'), email()], password: required('Enter your password.') })
async function send() {
  if (!validate()) return
  busy.value = true
  failure.value = ''
  try {
    await login(values.email, values.password)
    const home = homeFor(session.value.role)
    const next = String(route.query.next || '')
    await navigateTo(/^\/(portal|admin|workbench|admissions|contact|testimonials)(\/|\?|$)/.test(next) ? next : home)
  } catch (error) { failure.value = error.message } finally { busy.value = false }
}
const demos = [['Parent', 'parent@srs.example', 'Parent@123'], ['New parent', 'newparent@srs.example', 'Parent@123'], ['Teacher', 'teacher@srs.example', 'Teacher@123'], ['Administrator', 'admin@srs.example', 'Admin@123'], ['Admissions officer', 'admissions@srs.example', 'Admin@123'], ['Content editor', 'editor@srs.example', 'Admin@123']]
const use = (address, password) => { Object.assign(values, { email: address, password }); send() }
</script>

<template>
  <div>
    <h1 class="text-4xl tracking-tight">Sign in</h1><p class="lead mt-2">Use the email and password your teacher gave you.</p>
    <form novalidate class="mt-8 space-y-5" data-test="login-form" @submit.prevent="send">
      <p v-if="failure" role="alert" class="rounded-2xl bg-blush-100 px-4 py-3 font-semibold text-blush-600">{{ failure }}</p>
      <UiField v-model="values.email" name="email" label="Email" type="email" autocomplete="username" required :error="errors.email" />
      <UiField v-model="values.password" name="password" label="Password" type="password" autocomplete="current-password" required :error="errors.password" />
      <UiButton type="submit" size="lg" class="w-full" :busy="busy">Sign in</UiButton>
    </form>
    <p class="mt-6 rounded-3xl bg-sky-100 p-4">No login, or forgotten your password? Ask your teacher, or call <a :href="`tel:${settings.phone.replace(/[^\d+]/g, '')}`" class="link whitespace-nowrap">{{ settings.phone }}</a>.</p>
    <div v-if="settings.showSampleLabels" class="mt-8 rounded-4xl bg-sun-100 p-6"><h2 class="text-lg">Try the preview</h2><p class="mt-1">Open a demo account with one click.</p><div class="mt-4 grid gap-2 xs:grid-cols-2"><UiButton v-for="[label, address, password] in demos" :key="address" size="sm" variant="white" :data-test="`demo-${address.split('@')[0]}`" @click="use(address, password)">{{ label }}</UiButton></div></div>
  </div>
</template>
