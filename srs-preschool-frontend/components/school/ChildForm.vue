<script setup>
import { publicApi } from '~/services/public.js'
/** One short form for one child. Used at the first sign-in and later from My children. */
const props = defineProps({ child: { type: Object, default: null }, label: { type: String, default: 'Save my child' } })
const emit = defineEmits(['saved'])
const { api } = usePortal()
const classes = ref([])
const blank = { name: '', dateOfBirth: '', gender: '', classId: '', emergencyContact: '', medicalNotes: '' }
const start = Object.fromEntries(Object.keys(blank).map(key => [key, props.child?.[key] ?? '']))
const { values, errors, busy, checkField, validate, submit } = useForm(start, {
  name: required('Type your child’s name.'), dateOfBirth: [required('Choose the date of birth.'), childAge(2, 6)], gender: required('Choose one.'), classId: required('Choose a class.'),
  emergencyContact: [required('Type a phone number.'), phone()]
})
onMounted(async () => { classes.value = await publicApi.classes() })
const save = () => validate() && submit(async () => {
  const data = { ...toRaw(values) }
  emit('saved', props.child ? await api.updateChild(props.child.id, data) : await api.addChild(data))
})
const pick = (key, value) => { values[key] = value; checkField(key) }
</script>

<template>
  <form novalidate class="space-y-6" data-test="child-form" @submit.prevent="save">
    <UiField v-model="values.name" name="name" label="Child’s full name" required :error="errors.name" @blur="checkField('name')" />
    <UiField v-model="values.dateOfBirth" name="dateOfBirth" label="Date of birth" type="date" :max="schoolToday()" required :error="errors.dateOfBirth" @change="checkField('dateOfBirth')" />
    <fieldset v-for="[key, title, options] in [['gender', 'My child is a', [['Girl', 'Girl'], ['Boy', 'Boy']]], ['classId', 'Class', classes.map(c => [c.id, c.name])]]" :key="key">
      <legend class="mb-1.5 font-semibold text-navy-900">{{ title }}<span class="text-blush-600" aria-hidden="true"> *</span></legend>
      <div class="grid grid-cols-2 gap-3"><label v-for="([value, text], i) in options" :key="value" class="cursor-pointer"><input type="radio" :name="key" :value="value" :checked="values[key] === value" :aria-invalid="errors[key] ? 'true' : undefined" class="peer sr-only" @change="pick(key, value)"><span class="flex min-h-14 items-center justify-center gap-2 rounded-3xl border-[3px] border-navy-900/10 px-2 text-center font-display text-lg font-bold text-navy-900 transition active:scale-95 peer-checked:border-navy-900 peer-focus-visible:ring-4 peer-focus-visible:ring-sky-400" :class="values[key] === value ? themeAt(i + (key === 'classId' ? 1 : 3)).mid : ''"><UiIcon v-if="values[key] === value" name="Check" :size="19" />{{ text }}</span></label></div>
      <p v-if="errors[key]" class="mt-1.5 text-sm font-semibold text-blush-600">{{ errors[key] }}</p>
    </fieldset>
    <UiField v-model="values.emergencyContact" name="emergencyContact" label="Phone number for emergencies" type="tel" required :error="errors.emergencyContact" @blur="checkField('emergencyContact')" />
    <UiField v-model="values.medicalNotes" name="medicalNotes" label="Allergies or health notes" type="textarea" :rows="2" hint="Leave empty if there are none. Only the teachers can see this." />
    <UiButton type="submit" size="lg" class="w-full" variant="sun" icon="Check" :busy="busy">{{ label }}</UiButton>
  </form>
</template>
