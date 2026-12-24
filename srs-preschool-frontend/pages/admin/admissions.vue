<script setup>
import { resources } from '~/services/resources.js'
import { authApi } from '~/services/auth.js'
import { admissionsApi, ADMISSION_STATUSES } from '~/services/admissions.js'
definePageMeta({ layout: 'admin' })
const route = useRoute()
const toast = useToast()
const { settings } = useSite()
const { confirm } = useConfirm()
const table = useAdminTable(resources.admissions, { filters: { status: ADMISSION_STATUSES.includes(route.query.status) ? route.query.status : '', programId: '' } })
const { search, filters, page, result, loading } = table
const programs = ref([])
const classes = ref([])
const columns = [{ key: 'childName', label: 'Child', primary: true, sort: true }, { key: 'reference', label: 'Reference' }, { key: 'programId', label: 'Program', type: 'ref' }, { key: 'guardianName', label: 'Parent', sort: true }, { key: 'createdAt', label: 'Received', type: 'date', sort: true }, { key: 'status', label: 'Status', type: 'badge' }]
const toolbar = computed(() => [{ key: 'status', label: 'Status', options: ADMISSION_STATUSES }, { key: 'programId', label: 'Program', options: programs.value }])
const open = ref(false)
const current = ref(null)
const status = ref('')
const note = ref('')
const classId = ref('')
const busy = ref(false)
const hasLogin = ref(false)
watch(() => current.value?.studentId && current.value.parentId, async (id) => { hasLogin.value = !!id && await authApi.hasLogin(id) })
function view(row) { current.value = row; status.value = row.status; note.value = ''; classId.value = ''; open.value = true }
onMounted(async () => {
  const [p, c] = await Promise.all([resources.programs.list({ pageSize: 100, sort: 'order' }), resources.classes.list({ pageSize: 100, sort: 'name' })])
  programs.value = p.items.map(i => ({ value: i.id, label: i.title }))
  classes.value = c.items.map(i => ({ value: i.id, label: i.name }))
  if (route.query.view) resources.admissions.get(route.query.view).then(view).catch(error => toast.error(error.message))
})
async function act(task, message) {
  busy.value = true
  try { view(await task()); toast.success(message); await table.load() } catch (error) { toast.error(error.message) } finally { busy.value = false }
}
async function saveStatus() {
  const { id, childName } = current.value
  if (['Approved', 'Rejected'].includes(status.value) && !await confirm({ title: `Mark as ${status.value.toLowerCase()}?`, message: `The parent of ${childName} can see this decision when they check their application.`, action: `Mark as ${status.value.toLowerCase()}`, danger: status.value === 'Rejected' })) return
  await act(() => admissionsApi.changeStatus(id, status.value, note.value.trim()), 'Saved. Now tell the family.')
}
const enrol = () => act(() => admissionsApi.enrol(current.value.id, classId.value), 'The child is enrolled as a student.')
async function remove(row) {
  if (!await confirm({ title: 'Delete this application?', message: `All details for ${row.childName} (${row.reference}) will disappear from every list.`, action: 'Delete', danger: true })) return
  try { await resources.admissions.remove(row.id); toast.success('The application was deleted.'); await table.load() } catch (error) { toast.error(error.message) }
}
const sections = computed(() => {
  const a = current.value
  if (!a) return []
  return [
    ['Child', [['Date of birth', `${formatDate(a.dateOfBirth)} (${formatAge(a.dateOfBirth)})`], ['Gender', a.gender], ['Program', programs.value.find(p => p.value === Number(a.programId))?.label], ['Preferred start', formatDate(a.startDate)], ['Previous education', a.previousSchool || 'None given'], ['Photo consent', a.photoConsent ? 'Given' : 'Not given']]],
    ['Parent and emergency contact', [['Parent', `${a.guardianName} (${a.relationship})`], ['Email', a.email], ['Phone', a.phone], ['Address', a.address], ['Emergency contact', `${a.emergencyName} (${a.emergencyRelationship})`], ['Emergency phone', a.emergencyPhone]]],
    ['Health (confidential)', [['Allergies', a.allergies || 'None given'], ['Medical notes', a.medicalNotes || 'None given']]]
  ]
})
</script>

<template>
  <div>
    <DashTitle title="Admissions" :text="settings.admissionsOpen ? 'Open an application to read it in full or change its status.' : 'New applications are switched off in System settings. You can still read and answer the ones you have.'"><UiButton v-if="settings.admissionsOpen" to="/admissions/apply" icon="Plus" data-test="add">New application</UiButton></DashTitle>
    <section class="panel">
      <AdminToolbar v-model:search="search" :filters="toolbar" :values="filters" :filtered="table.filtered.value" label="Applications" @clear="table.clear" />
      <div v-if="!result.total && !loading" class="p-5 pt-0"><UiEmpty icon="ClipboardList" title="No applications found" text="Try a different search or clear the filters." /></div>
      <AdminTable v-else :rows="result.items" :columns="columns" :lookups="{ programId: programs }" :aria-sort="table.ariaSort" :loading="loading" label="Applications" @sort="table.toggleSort" @open="view"><template #actions="{ row }"><button type="button" class="icon-btn" :aria-label="`Open ${row.childName}`" title="Open" @click="view(row)"><UiIcon name="Eye" /></button><button type="button" class="icon-btn hover:!bg-blush-100 hover:!text-blush-600" :aria-label="`Delete ${row.childName}`" title="Delete" @click="remove(row)"><UiIcon name="Trash2" /></button></template></AdminTable>
      <div v-if="result.total" class="border-t border-navy-900/[.07] p-4 sm:px-5"><UiPagination v-model:page="page" :total="result.total" :total-pages="result.totalPages" :page-size="result.pageSize" /></div>
    </section>
    <UiModal :open="open" :title="current?.childName || ''" wide @close="open = false">
      <div v-if="current" class="space-y-8" data-test="admission-detail">
        <div class="flex flex-wrap items-center justify-between gap-3"><p>{{ current.reference }}</p><UiBadge :value="current.status" /></div>
        <form class="grid gap-4 rounded-3xl bg-sky-50 p-5 sm:grid-cols-[1fr_1.5fr_auto] sm:items-end" @submit.prevent="saveStatus"><UiField v-model="status" name="status" label="Status" type="select" :options="ADMISSION_STATUSES" /><UiField v-model="note" name="note" label="Message to the family" placeholder="Optional" /><UiButton type="submit" class="min-h-[3.25rem]" :disabled="status === current.status" :busy="busy" data-test="save-status">Update</UiButton></form>
        <TellFamily v-if="current.status !== 'Pending'" :item="current" @told="row => { current = row }" />
        <form v-if="current.status === 'Approved' && !current.studentId" class="grid gap-4 rounded-3xl bg-mint-100 p-5 sm:grid-cols-[1fr_auto] sm:items-end" @submit.prevent="enrol"><UiField v-model="classId" label="Enrol in a class" type="select" :options="classes" /><UiButton type="submit" class="min-h-[3.25rem]" :disabled="!classId" :busy="busy">Enrol child</UiButton></form>
        <div v-if="current.studentId" class="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-mint-100 p-5"><p class="flex items-center gap-2 font-semibold text-mint-600"><UiIcon name="CircleCheck" />Enrolled as a student</p><UiButton v-if="!hasLogin" :to="{ path: '/admin/parents', query: { edit: current.parentId } }" icon="Users" data-test="make-login">Make the parent’s login</UiButton><p v-else>The parent sees the child in their login.</p></div>
        <section v-for="[title, rows] in sections" :key="title"><h3 class="mb-3 text-lg">{{ title }}</h3><dl class="grid gap-4 sm:grid-cols-2"><div v-for="[label, value] in rows" :key="label"><dt class="text-sm text-navy-500">{{ label }}</dt><dd class="break-words font-medium text-navy-900">{{ value }}</dd></div></dl></section>
        <section><h3 class="mb-3 text-lg">Documents</h3><ul v-if="current.documents.length" class="space-y-2"><li v-for="doc in current.documents" :key="doc.id" class="flex items-center gap-3"><UiIcon name="FileText" class="text-navy-500" /><a v-if="doc.hasFile" :href="admissionsApi.documentLink(current.id, doc)" class="link break-all" data-test="document">{{ doc.name }}</a><span v-else class="break-all">{{ doc.name }}</span><span class="text-sm text-navy-500">{{ formatSize(doc.size) }}</span></li></ul><p v-else>No documents added.</p></section>
        <section><h3 class="mb-4 text-lg">History</h3><StatusTimeline :entries="current.timeline" /><ChangedBy resource="admissions" :item="current" /></section>
      </div>
    </UiModal>
  </div>
</template>
