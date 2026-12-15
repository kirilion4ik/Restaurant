import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(ScrollTrigger, SplitText)
ScrollTrigger.config({ ignoreMobileResize: true })

export { gsap, ScrollTrigger, SplitText }

// The system setting decides until the visitor flips the switch on the site itself.
const KEY = 'polumysok_motion'
const choice = localStorage.getItem(KEY)
const isCalm = choice ? choice === 'off' : matchMedia('(prefers-reduced-motion: reduce)').matches
document.documentElement.classList.toggle('calm', isCalm)
export const calm = () => isCalm

// Scenes are built once per page load, so the switch reloads instead of rebuilding them in place.
export function setMotion(on) {
  localStorage.setItem(KEY, on ? 'on' : 'off')
  location.reload()
}

// v-rise: elements entering together come up as one staggered group.
const seen = new IntersectionObserver(
  (entries) => {
    const els = entries.filter((e) => e.isIntersecting).map((e) => e.target)
    if (!els.length) return
    els.forEach((el) => seen.unobserve(el))
    gsap.to(els, { autoAlpha: 1, y: 0, rotate: 0, duration: 1, ease: 'expo.out', stagger: 0.08, clearProps: 'all' })
  },
  { rootMargin: '0px 0px -8% 0px' }
)
export const rise = {
  mounted(el) {
    if (calm()) return
    gsap.set(el, { autoAlpha: 0, y: 70, rotate: gsap.utils.random(-3, 3) })
    seen.observe(el)
  },
  unmounted(el) {
    seen.unobserve(el)
    gsap.killTweensOf(el)
  }
}

// v-letters: a heading whose letters roll up out of a mask. Use only on elements with plain text
// and a :key on that text, because the split replaces the text node.
export const letters = {
  mounted(el) {
    if (calm()) return
    const split = SplitText.create(el, { type: 'words,chars', mask: 'words' })
    el._letters = gsap.from(split.chars, {
      yPercent: 115, rotate: 8, duration: 0.9, ease: 'expo.out', stagger: { amount: 0.35 }, delay: 0.1,
      scrollTrigger: { trigger: el, start: 'top 92%', once: true },
      onComplete: () => split.revert()
    })
  },
  unmounted(el) {
    el._letters?.scrollTrigger?.kill()
    el._letters?.kill()
  }
}

// v-magnet: the control leans towards the pointer.
export const magnet = {
  mounted(el) {
    if (calm() || !matchMedia('(hover: hover)').matches) return
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' })
    const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' })
    el.addEventListener('pointermove', (e) => {
      const b = el.getBoundingClientRect()
      x((e.clientX - b.left - b.width / 2) * 0.28)
      y((e.clientY - b.top - b.height / 2) * 0.35)
    })
    el.addEventListener('pointerleave', () => (x(0), y(0)))
  },
  unmounted: (el) => gsap.killTweensOf(el)
}
