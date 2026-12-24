<script setup>
import { systemApi } from '~/services/system.js'
definePageMeta({ layout: 'admin' })
const { content, load } = useSite()
const groups = [
  ['Home page', [['heroTitle', 'Main heading'], ['heroText', 'Text under the heading', 'textarea'], ['introTitle', 'Introduction heading'], ['introText', 'Introduction', 'textarea']]],
  ['About us', [['story', 'Our story', 'textarea'], ['vision', 'Vision', 'textarea'], ['mission', 'Mission', 'textarea'], ['philosophy', 'Educational philosophy', 'textarea'], ['environment', 'Learning environment', 'textarea'], ['development', 'Child development', 'textarea']]],
  ['Principal', [['principalName', 'Name'], ['principalMessage', 'Welcome message', 'textarea']]]
]
const { values, errors, busy, validate, submit } = useForm(toRaw(content.value), Object.fromEntries(groups.flatMap(g => g[1]).map(([key]) => [key, required()])))
const save = () => validate() && submit(async () => { await systemApi.saveContent(values); await load(); useToast().success('The website text is updated.') })
</script>

<template>
  <form novalidate data-test="content-form" @submit.prevent="save">
    <DashTitle title="Website content" text="Edit the words on the home and about pages."><UiButton to="/" variant="outline" icon="Eye">View website</UiButton><UiButton type="submit" :busy="busy">Save changes</UiButton></DashTitle>
    <section v-for="[title, fields] in groups" :key="title" class="panel mb-6 p-6 sm:p-8"><h2 class="mb-5 text-xl">{{ title }}</h2><div class="space-y-5"><UiField v-for="[key, label, type] in fields" :key="key" v-model="values[key]" :name="key" :label="label" :type="type || 'text'" required :error="errors[key]" /></div></section>
  </form>
</template>
