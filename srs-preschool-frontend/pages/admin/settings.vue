<script setup>
import { systemApi } from '~/services/system.js'
import { admissionsApi } from '~/services/admissions.js'
definePageMeta({ layout: 'admin' })
const { settings, load } = useSite()
const { confirm } = useConfirm()
const toast = useToast()
const groups = [
  ['Online applications', [['admissionsOpen', 'Accept online applications', 'checkbox', 'When this is off, the “Apply” buttons disappear and nobody can send an application. Families can still check the ones they sent.'], ['intake', 'Current intake', 'text', 'Shown on the admissions pages, such as January 2027.']]],
  ['Bar at the top of the website', [['barShow', 'Show the bar', 'checkbox', 'With a link to “Apply now”, the bar also hides while applications are switched off.'], ['barText', 'Message', 'text', 'Change the month here too when the intake changes.'], ['barPage', 'Link opens', 'select', '', SECTION_PAGES.filter(page => page.value !== 'other').map(page => page.value === 'none' ? { ...page, label: 'No link' } : page)], ['barLabel', 'Words of the link', 'text', 'Leave empty for the usual words.']]],
  ['School details', [['schoolName', 'School name'], ['tagline', 'Tagline'], ['phone', 'Main phone', 'tel'], ['phoneAlt', 'Second phone', 'tel'], ['email', 'Email', 'email'], ['address', 'Address'], ['mapQuery', 'Google Maps search', 'text', 'The place name or address shown on the map.'], ['medium', 'Teaching medium'], ['schoolStart', 'School starts', 'time'], ['schoolEnd', 'School ends', 'time'], ['hoursWeekday', 'Weekday hours, as shown on the website'], ['hoursWeekend', 'Weekend hours']]],
  ['Social media', [['facebook', 'Facebook link'], ['instagram', 'Instagram link'], ['youtube', 'YouTube link']]],
  ['Records and preview', [['retentionMonths', 'Keep rejected applications for (months)', 'number'], ['showSampleLabels', 'Show “Sample content” labels', 'checkbox', 'Turn this off after replacing all sample content.']]]
]
const { values, errors, busy, validate, submit } = useForm(toRaw(settings.value), { schoolName: required(), phone: [required(), phone()], phoneAlt: phone(), email: [required(), email()], address: required(), mapQuery: required(), hoursWeekday: required(), medium: required(), schoolStart: required(), schoolEnd: [required(), (value, form) => value > form.schoolStart ? '' : 'The end must be after the start.'], intake: required(), barText: [(value, form) => form.barShow && !value.trim() ? 'Write the message, or switch the bar off.' : '', value => value.length > 200 ? 'Use at most 200 characters.' : ''], barLabel: value => value.length > 40 ? 'Use at most 40 characters.' : '', facebook: webUrl(), instagram: webUrl(), youtube: webUrl(), retentionMonths: value => value >= 1 ? '' : 'Enter 1 or more.' })
const save = () => validate() && submit(async () => { await systemApi.saveSettings(values); await load(); toast.success('Settings saved.') })
async function purge() {
  const months = settings.value.retentionMonths
  if (!await confirm({ title: 'Delete old applications?', message: `Rejected applications older than ${months} months will disappear from every list.`, action: 'Delete them', danger: true })) return
  try { const count = await admissionsApi.purgeRejected(months); toast.success(count ? `${count} old applications deleted.` : 'There are no applications that old.') } catch (error) { toast.error(error.message) }
}
</script>

<template>
  <div>
    <form novalidate data-test="settings-form" @submit.prevent="save">
      <DashTitle title="System settings"><UiButton type="submit" :busy="busy">Save settings</UiButton></DashTitle>
      <section v-for="[title, fields] in groups" :key="title" class="panel mb-6 p-6 sm:p-8"><h2 class="mb-5 text-xl">{{ title }}</h2><div class="grid gap-5 sm:grid-cols-2"><UiField v-for="[key, label, type, hint, options] in fields" :key="key" v-model="values[key]" :name="key" :label="label" :type="type || 'text'" :hint="hint" :options="options" :error="errors[key]" /></div></section>
    </form>
    <section class="panel p-6 sm:p-8"><h2 class="text-xl">Data</h2><h3 class="mt-5 text-lg">Data retention</h3><p class="mb-4 mt-1">Delete rejected applications older than {{ settings.retentionMonths }} months.</p><UiButton variant="outline" icon="Trash2" @click="purge">Delete old applications</UiButton></section>
  </div>
</template>
