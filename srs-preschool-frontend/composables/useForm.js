import { reactive, ref, nextTick } from 'vue'

/** Small form helper: values, per-field errors, validation and submit state. */
export function useForm(initial, rules = {}) {
  const values = reactive(structuredClone(initial))
  const errors = reactive({})
  const busy = ref(false)

  const checkField = (key) => {
    const list = [].concat(rules[key] || [])
    errors[key] = list.map(rule => rule(values[key], values)).find(Boolean) || ''
    return !errors[key]
  }
  const validate = (keys = Object.keys(rules)) => {
    const valid = keys.map(checkField).every(Boolean)
    if (!valid) focusFirstError()
    return valid
  }
  const focusFirstError = () => nextTick(() => document.querySelector('[aria-invalid="true"]')?.focus())
  const reset = () => {
    Object.assign(values, structuredClone(initial))
    Object.keys(errors).forEach(key => { errors[key] = '' })
  }
  /** Runs an async task, mapping field errors from the API back on to the form. */
  const submit = async (task) => {
    if (busy.value) return
    busy.value = true
    try {
      return await task()
    } catch (error) {
      if (error.fields) { Object.assign(errors, error.fields); focusFirstError() }
      useToast().error(error.message)
    } finally {
      busy.value = false
    }
  }
  return { values, errors, busy, checkField, validate, reset, submit }
}
