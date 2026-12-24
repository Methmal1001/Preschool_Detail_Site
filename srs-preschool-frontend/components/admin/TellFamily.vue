<script setup>
import { resources } from '~/services/resources.js'
import { ADMISSION_MEANING } from '~/services/admissions.js'
/** Sends the answer to the family by email, WhatsApp or phone, with the message already written. */
const props = defineProps({ item: { type: Object, required: true } })
const emit = defineEmits(['told'])
const { settings } = useSite()
const toast = useToast()
const digits = computed(() => props.item.phone.replace(/\D/g, '').replace(/^0/, '94'))
const message = computed(() => {
  const { guardianName, childName, reference, status, timeline } = props.item
  const note = timeline.at(-1)?.status === status && status !== 'Pending' ? timeline.at(-1).note : ''
  return [`Dear ${guardianName},`, `Application ${reference} for ${childName}: ${status}.`, ADMISSION_MEANING[status], note, `Check it at any time: ${window.location.origin}/admissions/status?ref=${reference}`, `${settings.value.name || 'SRS Preschool'}, ${settings.value.phone}`].filter(Boolean).join('\n\n')
})
const links = computed(() => [
  ['Email', 'Mail', `mailto:${props.item.email}?subject=${encodeURIComponent(`SRS Preschool application ${props.item.reference}`)}&body=${encodeURIComponent(message.value)}`],
  ['WhatsApp', 'MessageCircle', `https://wa.me/${digits.value}?text=${encodeURIComponent(message.value)}`],
  ['Call', 'Phone', `tel:${props.item.phone.replace(/[^\d+]/g, '')}`]
])
const copy = async () => { try { await navigator.clipboard.writeText(message.value); toast.success('The message is copied.') } catch { toast.error('Copying is blocked in this browser.') } }
const markTold = async () => { emit('told', await resources.admissions.update(props.item.id, { toldAt: new Date().toISOString() })) }
</script>

<template>
  <section class="rounded-3xl bg-sun-100 p-5" data-test="tell-family">
    <div class="flex flex-wrap items-center justify-between gap-2"><h3 class="text-lg">Tell the family</h3><p v-if="item.toldAt" class="flex items-center gap-1.5 font-semibold text-mint-600"><UiIcon name="CircleCheck" />Told on {{ formatDate(item.toldAt) }}</p><p v-else class="font-semibold text-navy-900">Not told yet</p></div>
    <details class="mt-2"><summary class="link inline-flex min-h-11 cursor-pointer items-center">Read the message</summary><p class="whitespace-pre-line break-words rounded-2xl bg-white p-4" data-test="message">{{ message }}</p></details>
    <div class="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"><UiButton v-for="[label, icon, href] in links" :key="label" :href="href" :target="label === 'WhatsApp' ? '_blank' : undefined" rel="noopener" variant="white" :icon="icon">{{ label }}</UiButton><UiButton variant="white" icon="FileText" @click="copy">Copy</UiButton></div>
    <UiButton v-if="!item.toldAt" class="mt-3" icon="Check" data-test="told" @click="markTold">I have told the family</UiButton>
  </section>
</template>
