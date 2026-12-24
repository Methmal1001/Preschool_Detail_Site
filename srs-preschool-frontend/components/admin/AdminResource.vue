<script setup>
import { resources } from '~/services/resources.js'
import { authApi } from '~/services/auth.js'
import { moveSection } from '~/services/sections.js'

const props = defineProps({ moduleKey: { type: String, required: true } })
const mod = ADMIN_MODULES[props.moduleKey]
const resource = resources[mod.resource || props.moduleKey]
const emit = defineEmits(['changed'])
const route = useRoute()
const toast = useToast()
const { confirm } = useConfirm()
const { session } = useAuth()
const table = useAdminTable(resource, { sort: mod.sort, pageSize: mod.pageSize, baseFilters: mod.baseFilters, filters: Object.fromEntries(mod.filters.map(f => [f.key, ''])) })
const { search, filters, page, result, loading, failure } = table

// Names for related records, used by table cells, filters and select fields.
const LOOKUP_SOURCE = { classId: 'classes', parentId: 'parents', programId: 'programs', teacherIds: 'staff', categoryId: 'galleryCategories' }
const listAll = async key => (await resources[key].list({ pageSize: 1000, sort: 'id' })).items
const lookupOf = async (key) => {
  // In the parents table: each parent's children.
  if (key === 'id') {
    const students = await listAll('students')
    return [...new Set(students.map(s => Number(s.parentId)))].map(id => ({ value: id, label: students.filter(s => Number(s.parentId) === id).map(s => s.name).join(', ') }))
  }
  if (key !== 'link') return (await listAll(LOOKUP_SOURCE[key])).map(item => ({ value: item.id, label: item.name || item.title }))
  const [words, play] = await Promise.all([listAll('wordSets'), listAll('playActivities')])
  return [...words.map(w => ({ value: `word-${w.id}`, label: `Words: ${w.title}` })), ...play.map(p => ({ value: `play-${p.id}`, label: `${p.type}: ${p.title}` }))]
}
const lookups = ref({})
const lookupKeys = [...new Set([...mod.columns.filter(c => c.type === 'ref').map(c => c.key), ...mod.fields.filter(f => f.from).map(f => f.key)])]
const loadLookups = async () => {
  const lists = await Promise.all(lookupKeys.map(lookupOf))
  lookups.value = Object.fromEntries(lookupKeys.map((key, i) => [key, lists[i]]))
}
onMounted(async () => { await loadLookups(); if (route.query.new) openForm(null, route.query.parent ? { parentId: Number(route.query.parent), enrolledOn: schoolToday() } : {}); else if (route.query.edit) resource.get(route.query.edit).then(row => openForm(row)).catch(error => toast.error(error.message)) })
const toolbarFilters = computed(() => mod.filters.map(f => f.from ? { ...f, options: lookups.value[f.key] || [] } : f))

// Create and edit
const editing = ref(null)
const formOpen = ref(false)
const blank = Object.fromEntries(mod.fields.map(f => [f.key, f.default ?? (f.type === 'list' ? [] : f.type === 'checkbox' ? false : f.type === 'date' && mod.group === 'Daily work' ? schoolToday() : '')]))
const activeFields = computed(() => mod.fields.filter(f => (!f.createOnly || !editing.value) && (!f.when || f.when(values))))
const { values, errors, busy, validate, reset, submit } = useForm(blank, Object.fromEntries(mod.fields.filter(f => f.rules).map(f => [f.key, f.rules])))
const optionsOf = field => field.from ? [field.first, ...(lookups.value[field.key] || [])].filter(Boolean) : field.options
const isRequired = field => [].concat(field.rules || []).some(rule => rule('', values))

function openForm(row = null, preset = {}) {
  viewing.value = null
  editing.value = row
  reset()
  Object.assign(values, preset)
  if (row) {
    const source = mod.open ? mod.open(row) : row
    mod.fields.forEach((f) => { if (source[f.key] !== undefined) values[f.key] = structuredClone(toRaw(source[f.key])) })
  }
  formOpen.value = true
}
const save = () => {
  if (!validate(activeFields.value.filter(f => f.rules).map(f => f.key))) return
  return submit(async () => {
    let data = Object.fromEntries(mod.fields.filter(f => !f.createOnly || !editing.value).map(f => [f.key, f.type === 'list' ? values[f.key].map(line => line.trim()).filter(Boolean) : toRaw(values[f.key])]))
    if (mod.prepare) data = mod.prepare(data, editing.value)
    if (props.moduleKey === 'accounts') {
      if (editing.value?.id === session.value.id && (data.role !== session.value.role || data.status !== 'Active')) throw new Error('You cannot change your own role or deactivate yourself.')
    }
    const parents = props.moduleKey === 'parents'
    const login = parents || props.moduleKey === 'accounts'
    if (login && !editing.value && !data.password) { errors.password = `Type a password for the ${parents ? 'parent' : 'staff member'}.`; return }
    if (login) {
      const { password } = data
      const id = editing.value?.id
      const saved = parents ? await authApi.saveParent(id, data) : await authApi.saveStaff(id, data)
      if (password) handover.value = { name: saved.name, email: saved.email, password, id: saved.id, isNew: parents && !id }
    } else if (editing.value) await resource.update(editing.value.id, data)
    else await resource.create(data)
    formOpen.value = false
    toast.success(editing.value ? 'Your changes are saved.' : `The ${mod.singular} was added.`)
    await table.load()
    emit('changed')
  })
}
defineExpose({ reload: () => table.load(), create: preset => openForm(null, preset) })

// Sign-in details to pass on to a parent, shown once after they are set.
const handover = ref(null)
const handoverText = computed(() => handover.value ? `SRS Preschool\nWebsite: ${window.location.origin}/login\nEmail: ${handover.value.email}\nPassword: ${handover.value.password}` : '')
async function copyLogin() {
  try { await navigator.clipboard.writeText(handoverText.value); toast.success('Copied. Paste it into a message.') } catch { toast.error('Copying is blocked in this browser. Please write the details down.') }
}

// View
const viewing = ref(null)
const lastViewed = ref(null)
async function view(row) {
  viewing.value = lastViewed.value = row
  const changes = mod.onView?.(row)
  if (changes) { viewing.value = lastViewed.value = await resource.update(row.id, changes); table.load() }
}
const detailRows = computed(() => {
  const row = lastViewed.value
  if (!row) return []
  const extra = (mod.details || []).map(([key, label]) => ({ key, label }))
  const known = [...mod.columns.slice(1), ...extra]
  const rest = mod.fields.filter(f => (!f.when || f.when(row)) && !['password', 'image'].includes(f.type) && f.key !== mod.columns[0].key && f.key !== 'password' && !known.some(c => c.key === f.key))
  return [...known.map(c => ({ ...c, type: c.type === 'long' ? 'text' : c.type })), ...rest.map(f => ({ key: f.key, label: f.label, empty: f.first?.label, type: f.from ? 'ref' : f.type === 'date' ? 'date' : f.type === 'checkbox' ? 'bool' : f.type }))]
})
const plain = (row, item) => item.type === 'bool' ? (row[item.key] ? 'Yes' : 'No') : Array.isArray(row[item.key]) ? row[item.key].join(', ') : row[item.key]

// Row actions
async function run(task, message) {
  try { await task(); toast.success(message); await table.load(); emit('changed') } catch (error) { toast.error(error.message) }
}
const canToggle = mod.columns.some(c => c.type === 'published')
function togglePublish(row) {
  const problem = !row.published && mod.canPublish?.(row)
  if (problem) return toast.error(problem)
  return run(() => resource.update(row.id, { published: !row.published }), row.published ? 'Hidden from the website.' : 'Published on the website.')
}
async function remove(row) {
  if (props.moduleKey === 'accounts' && row.id === session.value.id) return toast.error('You cannot delete the account you are signed in with.')
  const problem = mod.canDelete?.(row)
  if (problem) return toast.error(problem)
  const name = row[mod.columns[0].key]
  if (await confirm({ title: `Delete this ${mod.singular}?`, message: `“${name}” will disappear from the website and from every list.`, action: 'Delete', danger: true })) await run(() => resource.remove(row.id), `The ${mod.singular} was deleted.`)
}
</script>

<template>
  <div>
    <DashTitle :title="mod.label"><UiButton v-if="!mod.noCreate" icon="Plus" data-test="add" @click="openForm()">Add {{ mod.singular }}</UiButton></DashTitle>
    <slot name="top" />
    <section class="panel">
      <AdminToolbar v-model:search="search" :filters="toolbarFilters" :values="filters" :filtered="table.filtered.value" :label="mod.label" @clear="table.clear" />
      <div v-if="failure" class="p-5"><UiEmpty icon="CircleAlert" title="This list could not be loaded" :text="failure"><UiButton @click="table.load">Try again</UiButton></UiEmpty></div>
      <div v-else-if="!result.total && !loading" class="p-5 pt-0"><UiEmpty :icon="mod.icon" :title="table.filtered.value ? 'No matches' : `No ${mod.label.toLowerCase()} yet`" :text="table.filtered.value ? 'Try a different search or clear the filters.' : ''" /></div>
      <AdminTable v-else :rows="result.items" :columns="mod.columns" :lookups="lookups" :aria-sort="table.ariaSort" :loading="loading" :label="mod.label" @sort="table.toggleSort" @open="view">
        <template #actions="{ row }">
          <button v-for="action in (mod.actions || []).filter(a => a.when(row))" :key="action.label" type="button" class="icon-btn" :aria-label="`${action.label} ${row[mod.columns[0].key]}`" :title="action.label" @click="action.to ? navigateTo(action.to(row)) : action.step ? run(() => moveSection(row.id, action.step), 'Moved.') : run(() => resource.update(row.id, action.changes), `Marked as ${action.changes.status.toLowerCase()}.`)"><UiIcon :name="action.icon" /></button>
          <button v-if="canToggle" type="button" class="icon-btn" :aria-label="`${row.published ? 'Unpublish' : 'Publish'} ${row[mod.columns[0].key]}`" :title="row.published ? 'Unpublish' : 'Publish'" data-test="toggle" @click="togglePublish(row)"><UiIcon :name="row.published ? 'EyeOff' : 'Eye'" /></button>
          <button type="button" class="icon-btn" :aria-label="`${mod.editLabel || 'Edit'} ${row[mod.columns[0].key]}`" :title="mod.editLabel || 'Edit'" data-test="edit" @click="openForm(row)"><UiIcon :name="mod.editIcon || 'Pencil'" /></button>
          <button type="button" class="icon-btn hover:!bg-blush-100 hover:!text-blush-600" :aria-label="`Delete ${row[mod.columns[0].key]}`" title="Delete" data-test="delete" @click="remove(row)"><UiIcon name="Trash2" /></button>
        </template>
      </AdminTable>
      <div v-if="result.total" class="border-t border-navy-900/[.07] p-4 sm:px-5"><UiPagination v-model:page="page" :total="result.total" :total-pages="result.totalPages" :page-size="result.pageSize" /></div>
    </section>

    <UiModal :open="!!viewing" :title="lastViewed?.[mod.columns[0].key] || ''" wide @close="viewing = null">
      <template v-if="lastViewed">
        <AppImage v-if="lastViewed.image" :src="lastViewed.image" alt="" class="mb-6 aspect-[16/8] w-full rounded-3xl" />
        <dl class="grid gap-5 sm:grid-cols-2"><div v-for="item in detailRows" :key="item.key" :class="{ 'sm:col-span-2': ['textarea', 'list'].includes(item.type) || item.key === 'message' }"><dt class="text-sm text-navy-500">{{ item.label }}</dt><dd class="whitespace-pre-line break-words font-medium text-navy-900"><AdminCell v-if="['badge', 'published', 'yesno', 'stars', 'date', 'ref', 'capital'].includes(item.type)" :row="lastViewed" :column="item" :lookups="lookups" /><template v-else>{{ plain(lastViewed, item) || 'Not given' }}</template></dd></div></dl>
        <ChangedBy :resource="mod.resource || moduleKey" :item="lastViewed" />
      </template>
      <template #footer><UiButton variant="ghost" @click="viewing = null">Close</UiButton><UiButton :icon="mod.editIcon || 'Pencil'" @click="openForm(lastViewed)">{{ mod.editLabel || 'Edit' }}</UiButton></template>
    </UiModal>

    <UiModal :open="!!handover" :title="`Give this to ${handover?.name || ''}`" @close="handover = null">
      <p class="text-lg">{{ handover?.name }} can sign in with these details.</p>
      <pre class="mt-4 whitespace-pre-wrap break-words rounded-3xl bg-sun-100 p-5 font-sans text-lg font-semibold text-navy-900" data-test="handover">{{ handoverText }}</pre>
      <p class="mt-3">The password is not shown again. You can set a new one at any time.</p>
      <p v-if="handover?.isNew" class="mt-3 font-semibold text-navy-900">Next, add their child, so the parent sees the child’s details after signing in.</p>
      <template #footer><UiButton variant="ghost" @click="handover = null">Done</UiButton><UiButton :variant="handover?.isNew ? 'outline' : 'primary'" icon="FileText" @click="copyLogin">Copy</UiButton><UiButton v-if="handover?.isNew" :to="addChildLink(handover)" variant="sun" icon="Baby" data-test="add-child">Add their child</UiButton></template>
    </UiModal>

    <UiModal :open="formOpen" :title="editing ? `${mod.editLabel || 'Edit'} ${mod.editLabel ? 'to' : ''} ${mod.singular}` : `Add ${mod.singular}`" wide @close="formOpen = false">
      <form id="resource-form" novalidate class="grid gap-5 sm:grid-cols-2" @submit.prevent="save">
        <template v-for="field in activeFields" :key="field.key">
          <ImageField v-if="field.type === 'image'" v-model="values[field.key]" :label="field.label" :hint="field.hint" :error="errors[field.key]" :upload-only="field.uploadOnly" :required="isRequired(field)" class="sm:col-span-2" />
          <UiField v-else v-model="values[field.key]" :name="field.key" :label="field.label" :type="field.type" :options="optionsOf(field)" :hint="field.hint" :rows="field.rows" :placeholder="field.placeholder" :required="isRequired(field)" :error="errors[field.key]" :class="{ 'sm:col-span-2': field.wide }" />
        </template>
      </form>
      <template #footer><UiButton variant="ghost" @click="formOpen = false">Cancel</UiButton><UiButton type="submit" form="resource-form" :busy="busy" data-test="save">Save</UiButton></template>
    </UiModal>
  </div>
</template>
