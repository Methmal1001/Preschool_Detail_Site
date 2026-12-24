import { resources } from '~/services/resources.js'

/** One class, one period and an editable row per child. Used by attendance and weekly investment. */
export function useClassSheet({ period: first, load, save, saved }) {
  const { confirm } = useConfirm()
  const toast = useToast()
  const classes = ref([])
  const classId = ref(1)
  const period = ref(first)
  const rows = ref([])
  const loading = ref(true)
  const busy = ref(false)
  const original = ref('')
  const dirty = computed(() => !loading.value && JSON.stringify(rows.value) !== original.value)
  async function refresh() {
    loading.value = true
    try { rows.value = await load(period.value, classId.value); original.value = JSON.stringify(rows.value) } catch (error) { toast.error(error.message) } finally { loading.value = false }
  }
  const mayLeave = async () => !dirty.value || await confirm({ title: 'Leave without saving?', message: 'The changes on this sheet are not saved yet.', action: 'Leave', danger: true })
  async function go(next) {
    if (!await mayLeave()) return
    if (next.classId) classId.value = next.classId
    if (next.period) period.value = next.period
    await refresh()
  }
  async function submit() {
    if (busy.value) return
    busy.value = true
    try { const count = await save(period.value, classId.value, rows.value); toast.success(saved(count)); await refresh() } catch (error) { toast.error(error.message) } finally { busy.value = false }
  }
  const route = useRoute()
  onMounted(async () => {
    classes.value = (await resources.classes.list({ pageSize: 50, sort: 'id' })).items
    const wanted = Number(route.query.class)
    classId.value = classes.value.find(c => c.id === wanted)?.id || classes.value[0]?.id
    await refresh()
  })
  onBeforeRouteLeave(mayLeave)
  return { classes, classId, period, rows, loading, busy, dirty, go, submit }
}
