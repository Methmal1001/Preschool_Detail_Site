<script setup>
definePageMeta({ layout: 'portal' })
const { api } = usePortal()
const { data: children } = await useAsyncData('portal-children', () => api.children())
</script>

<template>
  <div>
    <DashTitle title="My children" text="To correct any of these details, send the office a message." />
    <UiEmpty v-if="!children.length" icon="Baby" title="No children linked yet" text="Your child appears here once an application is approved and enrolled." />
    <div class="grid gap-6 lg:grid-cols-2"><article v-for="(child, i) in children" :key="child.id" class="panel overflow-hidden"><div class="flex items-center gap-5 p-6" :class="themeAt(i).mid"><UiAvatar :name="child.name" class="h-20 w-20 rounded-full" /><div><h2 class="text-2xl">{{ child.name }}</h2><p>{{ formatAge(child.dateOfBirth) }} old</p></div></div>
      <dl class="grid gap-5 p-6 sm:grid-cols-2"><div v-for="[label, value] in [['Class', child.className], ['Teacher', child.teacher], ['Schedule', child.schedule || 'To be confirmed'], ['Room', child.room || 'To be confirmed'], ['Date of birth', formatDate(child.dateOfBirth)], ['Enrolled', formatDate(child.enrolledOn)], ['Emergency contact', child.emergencyContact || 'Not given'], ['Medical notes', child.medicalNotes || 'None recorded']]" :key="label"><dt class="text-sm">{{ label }}</dt><dd class="font-semibold text-navy-900">{{ value }}</dd></div></dl></article></div>
  </div>
</template>
