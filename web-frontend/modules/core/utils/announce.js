let region = null

/**
 * Lets a screen reader read out a short message about something that changed on
 * the screen, without moving the focus. The same message can be repeated.
 */
export const announce = (message) => {
  if (!region) {
    region = document.createElement('div')
    region.className = 'announcer'
    region.setAttribute('role', 'status')
    region.setAttribute('aria-live', 'polite')
    document.body.appendChild(region)
  }
  region.textContent = ''
  // Screen readers only notice text that is added after the region was emptied.
  setTimeout(() => {
    region.textContent = message
  }, 50)
}
