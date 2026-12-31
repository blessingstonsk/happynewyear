const pageUrl = () => window.location.href.split('#')[0]

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Older browsers, and pages served without https.
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.cssText = 'position:fixed;opacity:0'
    document.body.append(area)
    area.select()
    const ok = document.execCommand('copy')
    area.remove()
    return ok
  }
}

/** Opens the native share sheet, or copies the greeting. Returns a status message, if any. */
export async function share(text) {
  const url = pageUrl()
  if (navigator.share) {
    try {
      await navigator.share({ title: document.title, text, url })
      return ''
    } catch (error) {
      if (error.name === 'AbortError') return ''
    }
  }
  return (await copy(`${text}\n${url}`))
    ? 'Copied. Paste it to someone you love.'
    : 'Copying was blocked. You can share the page address instead.'
}
