<script setup>
definePageMeta({ layout: 'portal' })
const { api } = usePortal()
const { data: children, refresh } = await useAsyncData('portal-children', () => api.children())
const editing = ref(null)
const open = ref(false)
const edit = (child = null) => { editing.value = child; open.value = true }
async function saved(child) { open.value = false; useToast().success(`${child.name}’s details are saved.`); await refresh() }
</script>

<template>
  <div>
    <DashTitle title="My children"><UiButton icon="Plus" variant="sun" data-test="add-child" @click="edit()">Add a child</UiButton></DashTitle>
    <div class="grid gap-5 lg:grid-cols-2"><article v-for="(child, i) in children" :key="child.id" class="overflow-hidden rounded-4xl bg-white shadow-soft">
      <div class="flex items-center gap-4 p-5" :class="themeAt(i).mid"><UiAvatar :name="child.name" class="h-16 w-16 shrink-0 rounded-full" /><div class="min-w-0 flex-1"><h2 class="text-2xl leading-tight">{{ child.name }}</h2><p>{{ child.className }}</p></div><button type="button" class="icon-btn !h-12 !w-12 bg-white" :aria-label="`Change details of ${child.name}`" data-test="edit-child" @click="edit(child)"><UiIcon name="Pencil" /></button></div>
      <dl class="grid grid-cols-2 gap-4 p-5"><div v-for="[label, value] in [['Teacher', child.teacher], ['Time', child.schedule || 'To be confirmed'], ['Age', formatAge(child.dateOfBirth)], ['Date of birth', formatDate(child.dateOfBirth)], ['Emergency phone', child.emergencyContact || 'Not given'], ['Health notes', child.medicalNotes || 'None']]" :key="label"><dt class="text-sm">{{ label }}</dt><dd class="break-words font-semibold text-navy-900">{{ value }}</dd></div></dl>
      <div class="grid grid-cols-1 gap-2 px-5 pb-5 xs:grid-cols-2"><UiButton to="/portal/attendance" variant="outline" icon="ClipboardCheck">Attendance</UiButton><UiButton to="/portal/investment" variant="outline" icon="PiggyBank">Investment</UiButton></div>
    </article></div>
    <UiModal :open="open" :title="editing ? 'Change details' : 'Add a child'" @close="open = false"><ChildForm :key="editing?.id || 'new'" :child="editing" @saved="saved" /></UiModal>
  </div>
</template>
