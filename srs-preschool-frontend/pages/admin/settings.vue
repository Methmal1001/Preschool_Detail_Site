<script setup>
import { systemApi } from '~/services/system.js'
import { admissionsApi } from '~/services/admissions.js'
definePageMeta({ layout: 'admin' })
const { settings, load } = useSite()
const { confirm } = useConfirm()
const toast = useToast()
const groups = [
  ['School details', [['schoolName', 'School name'], ['tagline', 'Tagline'], ['phone', 'Main phone', 'tel'], ['phoneAlt', 'Second phone', 'tel'], ['email', 'Email', 'email'], ['address', 'Address'], ['mapQuery', 'Google Maps search', 'text', 'The place name or address shown on the map.'], ['medium', 'Teaching medium'], ['schoolStart', 'School starts', 'time'], ['schoolEnd', 'School ends', 'time'], ['hoursWeekday', 'Weekday hours, as shown on the website'], ['hoursWeekend', 'Weekend hours']]],
  ['Social media', [['facebook', 'Facebook link'], ['instagram', 'Instagram link'], ['youtube', 'YouTube link']]],
  ['Admissions and preview', [['intake', 'Current intake'], ['retentionMonths', 'Keep rejected applications for (months)', 'number'], ['admissionsOpen', 'Accept online applications', 'checkbox'], ['showSampleLabels', 'Show “Sample content” labels', 'checkbox', 'Turn this off after replacing all sample content.']]]
]
const { values, errors, busy, validate, submit } = useForm(toRaw(settings.value), { schoolName: required(), phone: [required(), phone()], phoneAlt: phone(), email: [required(), email()], address: required(), mapQuery: required(), hoursWeekday: required(), medium: required(), schoolStart: required(), schoolEnd: [required(), (value, form) => value > form.schoolStart ? '' : 'The end must be after the start.'], intake: required(), facebook: webUrl(), instagram: webUrl(), youtube: webUrl(), retentionMonths: value => value >= 1 ? '' : 'Enter 1 or more.' })
const save = () => validate() && submit(async () => { await systemApi.saveSettings(values); await load(); toast.success('Settings saved.') })
async function purge() {
  const months = settings.value.retentionMonths
  if (!await confirm({ title: 'Delete old applications?', message: `Rejected applications older than ${months} months will be removed permanently.`, action: 'Delete them', danger: true })) return
  try { const count = await admissionsApi.purgeRejected(months); toast.success(count ? `${count} old applications deleted.` : 'There are no applications that old.') } catch (error) { toast.error(error.message) }
}
async function resetDemo() {
  if (!await confirm({ title: 'Reset the demo data?', message: 'Every change made in this browser will be lost and the sample data restored.', action: 'Reset', danger: true })) return
  systemApi.resetDemo()
  window.location.reload()
}
</script>

<template>
  <div>
    <form novalidate data-test="settings-form" @submit.prevent="save">
      <DashTitle title="System settings"><UiButton type="submit" :busy="busy">Save settings</UiButton></DashTitle>
      <section v-for="[title, fields] in groups" :key="title" class="panel mb-6 p-6 sm:p-8"><h2 class="mb-5 text-xl">{{ title }}</h2><div class="grid gap-5 sm:grid-cols-2"><UiField v-for="[key, label, type, hint] in fields" :key="key" v-model="values[key]" :name="key" :label="label" :type="type || 'text'" :hint="hint" :error="errors[key]" /></div></section>
    </form>
    <section class="panel p-6 sm:p-8"><h2 class="text-xl">Data</h2><div class="mt-5 grid gap-6 sm:grid-cols-2"><div><h3 class="text-lg">Data retention</h3><p class="mb-4 mt-1">Delete rejected applications older than {{ settings.retentionMonths }} months.</p><UiButton variant="outline" icon="Trash2" @click="purge">Delete old applications</UiButton></div><div><h3 class="text-lg">Demo data</h3><p class="mb-4 mt-1">Restore the original sample data in this browser.</p><UiButton variant="outline" data-test="reset-demo" @click="resetDemo">Reset demo data</UiButton></div></div></section>
  </div>
</template>
