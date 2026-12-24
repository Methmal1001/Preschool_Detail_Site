<script setup>
definePageMeta({ layout: 'portal' })
const { api } = usePortal()
const { data: children } = await useAsyncData('portal-children', () => api.children())
</script>

<template>
  <div>
    <DashTitle title="My children" text="These details are kept by the teacher." />
    <NoChildYet v-if="!children.length" />
    <div v-else class="grid gap-5 lg:grid-cols-2"><article v-for="(child, i) in children" :key="child.id" class="overflow-hidden rounded-4xl bg-white shadow-soft" data-test="child">
      <div class="flex items-center gap-4 p-5" :class="themeAt(i).mid"><UiAvatar :name="child.name" class="h-16 w-16 shrink-0 rounded-full" /><div class="min-w-0 flex-1"><h2 class="text-2xl leading-tight">{{ child.name }}</h2><p>{{ child.className }}</p></div></div>
      <dl class="grid grid-cols-2 gap-4 p-5"><div v-for="[label, value] in [[child.teachers.length > 1 ? 'Teachers' : 'Teacher', child.teachers.join(', ') || 'To be confirmed'], ['Time', child.schedule || 'To be confirmed'], ['Age', formatAge(child.dateOfBirth)], ['Date of birth', formatDate(child.dateOfBirth)], ['Emergency phone', child.emergencyContact || 'Not given'], ['Health notes', child.medicalNotes || 'None']]" :key="label"><dt class="text-sm">{{ label }}</dt><dd class="break-words font-semibold text-navy-900">{{ value }}</dd></div></dl>
      <div class="grid grid-cols-1 gap-2 px-5 pb-5 xs:grid-cols-2"><UiButton to="/portal/attendance" variant="outline" icon="ClipboardCheck">Attendance</UiButton><UiButton to="/portal/investment" variant="outline" icon="PiggyBank">Investment</UiButton></div>
    </article></div>
    <p v-if="children.length" class="mt-6 flex items-start gap-3 rounded-3xl bg-sky-100 p-5"><UiIcon name="Info" class="mt-0.5" /><span>Is something wrong or missing? <NuxtLink to="/portal/messages" class="link">Write to the teacher</NuxtLink> and they will correct it.</span></p>
  </div>
</template>
