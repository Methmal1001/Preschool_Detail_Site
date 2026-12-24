<script setup>
import { siteApi } from '~/services/site.js'

const sent = ref(false)
const { values, errors, busy, checkField, validate, reset, submit } = useForm(
  { name: '', email: '', phone: '', subject: '', message: '' },
  { name: required('Tell us your name.'), email: [required('We need an email to reply to.'), email()], phone: phone(), subject: required('Choose a subject.'), message: [required('Write a short message.'), minLength(10)] }
)
const subjects = ['Visiting the school', 'Admissions', 'Programs and classes', 'Fees', 'Something else']
const send = () => validate() && submit(async () => {
  await siteApi.sendMessage(values)
  sent.value = true
  reset()
})
</script>

<template>
  <div v-if="sent" class="rounded-4xl bg-mint-100 p-8 text-center sm:p-12" role="status">
    <span class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-white text-mint-600"><UiIcon name="CircleCheck" :size="32" /></span>
    <h3 class="mt-5 text-2xl">Message sent</h3>
    <p class="mt-2 text-lg">Thank you. The office usually replies within one working day.</p>
    <UiButton class="mt-6" variant="white" @click="sent = false">Send another message</UiButton>
  </div>
  <form v-else novalidate class="grid gap-5 sm:grid-cols-2" data-test="contact-form" @submit.prevent="send">
    <UiField v-model="values.name" label="Parent name" name="name" autocomplete="name" required :error="errors.name" @blur="checkField('name')" />
    <UiField v-model="values.email" label="Email" type="email" name="email" autocomplete="email" required :error="errors.email" @blur="checkField('email')" />
    <UiField v-model="values.phone" label="Phone number" type="tel" name="phone" autocomplete="tel" :error="errors.phone" @blur="checkField('phone')" />
    <UiField v-model="values.subject" label="Subject" type="select" name="subject" :options="subjects" required :error="errors.subject" @change="checkField('subject')" />
    <UiField v-model="values.message" label="Message" type="textarea" name="message" required :error="errors.message" class="sm:col-span-2" @blur="checkField('message')" />
    <div class="sm:col-span-2"><UiButton type="submit" size="lg" icon="Send" :busy="busy">Send message</UiButton></div>
  </form>
</template>
