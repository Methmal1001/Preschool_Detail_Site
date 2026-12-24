/**
 * Splash screen, shown on every full page load or refresh.
 * It is plain HTML and CSS at the top of <body>, so it paints before any script or stylesheet arrives
 * and also covers the portal and admin pages, which are built in the browser.
 * plugins/splash.client.js takes it away when the page is ready. Without JavaScript it leaves by itself.
 */
const stars = [[8, 14], [17, 38], [26, 9], [35, 27], [46, 12], [58, 32], [63, 8], [72, 42], [90, 40], [93, 11], [12, 58], [82, 60]]
  .map(([x, y], i) => `<i class="sp-star" style="left:${x}%;top:${y}%;animation-delay:${i * 130}ms"></i>`).join('')

const css = `
#splash{position:fixed;inset:0;z-index:200;overflow:hidden;display:grid;place-items:center;text-align:center;background:linear-gradient(#BFE3F9,#EAF6FD);color:#16213F;animation:sp-leave .5s 9s forwards}
.dark #splash{background:linear-gradient(#0B1230,#24306B);color:#F4F7FF}
#splash.out{animation:sp-leave .55s cubic-bezier(.6,0,.8,.4) forwards}
#splash:not(.out)~#__nuxt .rise{animation-play-state:paused}
.sp-orb{position:absolute;left:50%;top:13%;width:clamp(110px,24vmin,190px);aspect-ratio:1;margin-left:calc(clamp(110px,24vmin,190px)/-2);border-radius:50%;background:#FBC93D;box-shadow:0 0 0 18px rgb(251 201 61/.28),0 0 0 40px rgb(251 201 61/.13);animation:sp-rise 1.1s cubic-bezier(.2,.8,.2,1) both}
.dark .sp-orb{background:#FFEAA3;box-shadow:0 0 0 18px rgb(255 234 163/.12),0 0 0 40px rgb(255 234 163/.06)}
.sp-star{display:none;position:absolute;width:5px;height:5px;border-radius:50%;background:#FFEAA3;animation:sp-blink 1.4s ease-in-out infinite alternate}
.dark .sp-star{display:block}
.sp-hills{position:absolute;left:0;bottom:0;width:100%;height:27%}
.sp-hills path:first-child{fill:#8AD8B1}.sp-hills path:last-child{fill:#50BD8A}
.dark .sp-hills path:first-child{fill:#2B5F5B}.dark .sp-hills path:last-child{fill:#1E3E44}
.sp-mid{position:relative;margin-top:21vh}
.sp-blocks{display:flex;justify-content:center;gap:clamp(10px,2.4vmin,18px)}
.sp-blocks b{display:grid;place-items:center;width:clamp(68px,17vmin,112px);aspect-ratio:1;border-radius:26%;color:#16213F;font:800 clamp(42px,11vmin,72px)/1 "Gabarito Variable",system-ui,sans-serif;animation:sp-drop .65s cubic-bezier(.2,.9,.3,1.3) both}
.sp-blocks b:nth-child(1){background:#FFADC2;--t:-7deg;animation-delay:.25s}
.sp-blocks b:nth-child(2){background:#FFDC6B;--t:4deg;animation-delay:.4s}
.sp-blocks b:nth-child(3){background:#BDAEF0;--t:-3deg;animation-delay:.55s}
.sp-name{margin:22px 0 0;font:800 clamp(26px,5.6vmin,40px)/1.15 "Gabarito Variable",system-ui,sans-serif;animation:sp-up .5s .8s both}
.sp-hello{margin:6px 0 0;font:600 clamp(18px,3.6vmin,24px)/1.5 "Noto Sans Sinhala Variable","Iskoola Pota",sans-serif;animation:sp-up .5s .95s both}
@keyframes sp-rise{from{transform:translateY(60vh)}}
@keyframes sp-drop{from{transform:translateY(-70vh) rotate(-40deg)}to{transform:rotate(var(--t))}}
@keyframes sp-up{from{opacity:0;transform:translateY(16px)}}
@keyframes sp-blink{from{opacity:.25}}
@keyframes sp-leave{to{transform:translateY(-100%);visibility:hidden}}
@media (prefers-reduced-motion:reduce){#splash *{animation:none!important}#splash.out{animation:none;display:none}}
@media print{#splash{display:none}}`.replace(/\n/g, '')

const html = `<style>${css}</style><noscript><style>#splash{display:none}</style></noscript>
<div id="splash" aria-hidden="true">${stars}<span class="sp-orb"></span><svg class="sp-hills" viewBox="0 0 100 30" preserveAspectRatio="none"><path d="M0 14C18 0 34 2 52 11s32 8 48-3v22H0z"/><path d="M0 22c20-10 38-6 56-1s30 3 44-5v14H0z"/></svg><div class="sp-mid"><div class="sp-blocks"><b>S</b><b>R</b><b>S</b></div><p class="sp-name">SRS Preschool</p><p class="sp-hello" lang="si">ආයුබෝවන්!</p></div></div>`

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('render:html', (page) => { page.bodyPrepend.unshift(html) })
})
