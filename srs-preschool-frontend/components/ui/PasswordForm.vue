<script setup>
import { authApi } from '~/services/auth.js'
const { session } = useAuth()
const { values, errors, busy, validate, reset, submit } = useForm({ current: '', next: '', confirm: '' }, { current: required('Enter your current password.'), next: [required('Choose a new password.'), strongPassword()], confirm: [required('Type it again.'), sameAs('next', 'The passwords do not match.')] })
const save = () => validate() && submit(async () => { await authApi.changePassword(session.value.email, values.current, values.next); reset(); useToast().success('Your password has been changed.') })
</script>

<template>
  <form novalidate class="panel space-y-5 self-start p-6 sm:p-8" @submit.prevent="save">
    <h2 class="text-xl">Change password</h2>
    <UiField v-model="values.current" label="Current password" type="password" autocomplete="current-password" required :error="errors.current" />
    <UiField v-model="values.next" label="New password" type="password" autocomplete="new-password" hint="At least 8 characters with a letter and a number." required :error="errors.next" />
    <UiField v-model="values.confirm" label="Confirm new password" type="password" autocomplete="new-password" required :error="errors.confirm" />
    <UiButton type="submit" :busy="busy">Change password</UiButton>
  </form>
</template>
