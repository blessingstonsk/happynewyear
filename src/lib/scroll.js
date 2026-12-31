/** Smoothly scrolls to a section and moves keyboard focus there. */
export function scrollToSection(id) {
  const target = document.getElementById(id)
  if (!target) return
  target.scrollIntoView()
  target.focus({ preventScroll: true })
}
