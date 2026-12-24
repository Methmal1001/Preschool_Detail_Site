<script setup>
definePageMeta({ layout: 'portal' })
const { session } = useAuth()
const { api } = usePortal()
const { data: profile } = await useAsyncData('portal-profile', () => api.profile())
const { name, phone: number, address, photoConsent } = profile.value
const { values, errors, busy, validate, submit } = useForm({ name, phone: number, address, photoConsent }, { name: required('Enter your name.'), phone: [required('Enter your phone number.'), phone()] })
const save = () => validate() && submit(async () => { await api.updateProfile(values); session.value = { ...session.value, name: values.name }; useToast().success('Your details are saved.') })
</script>

<template>
  <div>
    <DashTitle title="My account" :text="session?.email" />
    <div class="grid gap-6 lg:grid-cols-2">
      <form novalidate class="panel space-y-5 self-start p-6 sm:p-8" data-test="account-form" @submit.prevent="save"><h2 class="text-xl">Your details</h2><UiField v-model="values.name" name="name" label="Full name" required :error="errors.name" /><UiField v-model="values.phone" name="phone" label="Phone number" type="tel" required :error="errors.phone" /><UiField v-model="values.address" label="Home address" /><UiField v-model="values.photoConsent" type="checkbox" label="The school may publish photos and videos that include my child." hint="Untick this at any time and the office will review existing images." /><UiButton type="submit" :busy="busy">Save changes</UiButton></form>
      <PasswordForm />
    </div>
  </div>
</template>
