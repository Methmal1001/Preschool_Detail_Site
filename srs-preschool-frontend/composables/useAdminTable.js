/** Search, filter, sort and pagination state for one resource list. */
export function useAdminTable(resource, { sort = '-createdAt', pageSize = 8, baseFilters = {}, filters: initial = {} } = {}) {
  const search = ref('')
  const filters = reactive({ ...initial })
  const order = ref(sort)
  const page = ref(1)
  const result = ref({ items: [], total: 0, totalPages: 1, pageSize })
  const loading = ref(true)
  const failure = ref('')
  let request = 0
  let timer

  async function load() {
    const current = ++request
    loading.value = true
    failure.value = ''
    try {
      const data = await resource.list({ page: page.value, pageSize, search: search.value, sort: order.value, filters: { ...filters, ...baseFilters } })
      if (current !== request) return
      result.value = data
      page.value = data.page
    } catch (error) {
      if (current === request) failure.value = error.message
    } finally {
      if (current === request) loading.value = false
    }
  }
  const restart = () => { if (page.value === 1) load(); else page.value = 1 }
  watch(search, () => { clearTimeout(timer); timer = setTimeout(restart, 200) })
  watch([filters, order], restart)
  watch(page, load)
  onMounted(load)
  onBeforeUnmount(() => clearTimeout(timer))

  const toggleSort = (key) => { order.value = order.value === key ? `-${key}` : key }
  const ariaSort = key => order.value === key ? 'ascending' : order.value === `-${key}` ? 'descending' : 'none'
  const filtered = computed(() => !!search.value || Object.values(filters).some(Boolean))
  const clear = () => { search.value = ''; Object.keys(filters).forEach((key) => { filters[key] = '' }) }
  return { search, filters, order, page, result, loading, failure, load, toggleSort, ariaSort, filtered, clear }
}
