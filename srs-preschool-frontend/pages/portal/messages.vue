<script setup>
definePageMeta({ layout: 'portal' })
const { api } = usePortal()
const { data: messages, refresh } = await useAsyncData('portal-messages', () => api.messages())
const { values, errors, busy, validate, reset, submit } = useForm({ subject: '', message: '' }, { subject: required('Add a subject.'), message: [required('Write a message.'), minLength(10)] })
const send = () => validate() && submit(async () => { await api.sendMessage(values); reset(); await refresh(); useToast().success('Your message was sent to the office.') })
</script>

<template>
  <div>
    <DashTitle title="Message the office" text="For urgent matters, please call." />
    <div class="grid gap-6 lg:grid-cols-2">
      <form novalidate class="panel space-y-5 self-start p-6 sm:p-8" data-test="portal-message" @submit.prevent="send"><UiField v-model="values.subject" name="subject" label="Subject" required :error="errors.subject" /><UiField v-model="values.message" name="message" label="Message" type="textarea" :rows="6" required :error="errors.message" /><UiButton type="submit" icon="Send" :busy="busy">Send message</UiButton></form>
      <section class="panel p-6 sm:p-8"><h2 class="mb-5 text-xl">Sent messages</h2><p v-if="!messages.length">You have not sent any messages yet.</p><ul class="space-y-6"><li v-for="item in messages" :key="item.id"><div class="flex flex-wrap justify-between gap-2"><h3 class="text-lg">{{ item.subject }}</h3><UiBadge :value="item.status">{{ { New: 'Sent', Read: 'Seen', Replied: 'Answered' }[item.status] }}</UiBadge></div><p class="mt-1 whitespace-pre-line">{{ item.message }}</p><p v-if="item.reply" class="mt-3 whitespace-pre-line rounded-2xl bg-mint-50 p-4"><span class="block font-semibold text-navy-900">Reply from the office</span>{{ item.reply }}</p></li></ul></section>
    </div>
  </div>
</template>
