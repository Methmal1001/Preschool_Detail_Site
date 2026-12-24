/** v-reveal fades content in as it scrolls into view. v-reveal="120" adds a delay in milliseconds. */
export default defineNuxtPlugin((nuxtApp) => {
  let observer
  nuxtApp.vueApp.directive('reveal', {
    getSSRProps: () => ({}),
    mounted(el, { value }) {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
      if (el.getBoundingClientRect().top < innerHeight * 0.9) return
      observer ||= new IntersectionObserver((entries) => {
        entries.filter(entry => entry.isIntersecting).forEach(({ target }) => {
          target.classList.add('reveal-in')
          target.classList.remove('reveal')
          observer.unobserve(target)
        })
      }, { rootMargin: '0px 0px -8% 0px' })
      if (value) el.style.setProperty('--reveal-delay', `${value}ms`)
      el.classList.add('reveal')
      observer.observe(el)
    },
    unmounted: el => observer?.unobserve(el)
  })
})
