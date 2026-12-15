import { gsap, calm } from './index.js'

// A copy of the plate drops into the cart button, so the add is visible where it lands.
export function flyToCart(plate) {
  const target = document.querySelector('[data-cart-target]')
  if (!plate || !target || calm()) return
  const a = plate.getBoundingClientRect()
  const b = target.getBoundingClientRect()
  const ghost = plate.cloneNode(true)
  Object.assign(ghost.style, { position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, margin: 0, zIndex: 55, pointerEvents: 'none', transition: 'none' })
  document.body.append(ghost)
  const dx = b.left + b.width / 2 - a.left - a.width / 2
  const dy = b.top + b.height / 2 - a.top - a.height / 2
  gsap.timeline({ onComplete: () => ghost.remove() })
    .to(ghost, { x: dx, duration: 0.85, ease: 'power2.in' }, 0)
    .to(ghost, { y: dy, duration: 0.85, ease: 'back.in(1.1)' }, 0)
    .to(ghost, { scale: 0.08, rotate: 540, duration: 0.85, ease: 'power2.in' }, 0)
    .fromTo(target, { scale: 1 }, { scale: 1.25, duration: 0.14, yoyo: true, repeat: 1, ease: 'power2.out', clearProps: 'scale' }, 0.82)
}
