<script setup>
definePageMeta({ layout: 'auth' })
useSeo({ title: 'Create an account', description: 'Create an SRS Preschool parent account.', noindex: true })
const { register } = useAuth()
const { settings } = useSite()
const { values, errors, busy, checkField, validate, submit } = useForm({ name: '', email: '', phone: '', password: '', confirm: '', terms: false }, {
  name: required('Enter your full name.'), email: [required('Enter your email.'), email()], phone: [required('Enter your phone number.'), phone()],
  password: [required('Choose a password.'), strongPassword()], confirm: [required('Type the password again.'), sameAs('password', 'The passwords do not match.')], terms: required('Please agree to continue.')
})
const send = () => validate() && submit(async () => { await register(values); useToast().success('Your account is ready.'); await navigateTo('/portal') })
</script>

<template>
  <div>
    <h1 class="text-4xl tracking-tight">Create a parent account</h1><p class="lead mt-2">Follow applications, class news and events in one place.</p>
    <p v-if="settings.showSampleLabels" class="mt-4 rounded-2xl bg-sun-100 px-4 py-3">Preview version: the account is kept only in this browser. Do not reuse a real password.</p>
    <form novalidate class="mt-7 space-y-5" data-test="register-form" @submit.prevent="send">
      <UiField v-model="values.name" name="name" label="Full name" autocomplete="name" required :error="errors.name" @blur="checkField('name')" />
      <UiField v-model="values.email" name="email" label="Email" type="email" autocomplete="email" required :error="errors.email" @blur="checkField('email')" />
      <UiField v-model="values.phone" name="phone" label="Phone number" type="tel" autocomplete="tel" required :error="errors.phone" @blur="checkField('phone')" />
      <UiField v-model="values.password" name="password" label="Password" type="password" autocomplete="new-password" hint="At least 8 characters with a letter and a number." required :error="errors.password" @blur="checkField('password')" />
      <UiField v-model="values.confirm" name="confirm" label="Confirm password" type="password" autocomplete="new-password" required :error="errors.confirm" @blur="checkField('confirm')" />
      <UiField v-model="values.terms" name="terms" type="checkbox" required label="I agree to the terms and the privacy page." :error="errors.terms" />
      <UiButton type="submit" size="lg" class="w-full" :busy="busy">Create account</UiButton>
    </form>
    <p class="mt-5">Already registered? <NuxtLink to="/login" class="link">Sign in</NuxtLink></p>
  </div>
</template>
