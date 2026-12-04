export const CONTEXT_PROJECTS = ['Context Dock', 'Portfolio', 'Fraud Detection']
export const NOTES_STORAGE_KEY = 'portfolio.context-workbench.v1'
export const MAX_CONTEXT_NOTES = 10

const isDate = value => typeof value === 'string' && value.length <= 32 && Number.isFinite(Date.parse(value))
const validNote = value => value && typeof value === 'object' &&
  typeof value.id === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(value.id) &&
  typeof value.title === 'string' && value.title.trim().length > 0 && value.title.length <= 160 &&
  CONTEXT_PROJECTS.includes(value.project) && typeof value.body === 'string' && value.body.length <= 3000 &&
  isDate(value.createdAt) && isDate(value.updatedAt)

export function readContextSnapshot(raw) {
  if (raw === null) return []
  if (typeof raw !== 'string' || raw.length > 50000) return null
  try {
    const value = JSON.parse(raw)
    if (value?.version !== 1 || !Array.isArray(value.notes)) return null
    const seen = new Set()
    return value.notes.filter(item => {
      if (!validNote(item) || seen.has(item.id)) return false
      seen.add(item.id)
      return true
    }).slice(0, MAX_CONTEXT_NOTES).map(({ id, title, project, body, createdAt, updatedAt }) => ({ id, title: title.trim(), project, body, createdAt, updatedAt }))
  } catch { return null }
}

export function parseStoredNotes(raw) { return readContextSnapshot(raw) || [] }

export function saveContextNote(notes, note) {
  if (!validNote(note)) return notes
  const index = notes.findIndex(item => item.id === note.id)
  if (index < 0) return notes.length < MAX_CONTEXT_NOTES ? [note, ...notes] : notes
  return notes.map(item => item.id === note.id ? note : item)
}

// Compare the version that was opened, not a live list item changed by another tab.
export function sameContextNote(left, right) {
  return Boolean(left && right) && ['id', 'title', 'project', 'body', 'createdAt', 'updatedAt'].every(key => left[key] === right[key])
}

export function applyContextNoteMutation(latest, mutation) {
  if (mutation.type === 'clear') return { notes: [], removed: latest }
  if (mutation.type === 'restore') {
    const missing = mutation.notes.filter(note => validNote(note) && !latest.some(current => current.id === note.id))
    if (latest.length + missing.length > MAX_CONTEXT_NOTES) return { notes: latest, error: 'capacity' }
    return { notes: [...missing, ...latest] }
  }
  const current = mutation.base && latest.find(note => note.id === mutation.base.id)
  if (mutation.base && !sameContextNote(current, mutation.base)) return { notes: latest, error: 'conflict' }
  if (mutation.type === 'delete') {
    if (!current) return { notes: latest, error: 'conflict' }
    return { notes: latest.filter(note => note.id !== current.id), removed: [current] }
  }
  if (mutation.type === 'save') {
    if (!validNote(mutation.note)) return { notes: latest, error: 'invalid' }
    if (!current && latest.length >= MAX_CONTEXT_NOTES) return { notes: latest, error: 'capacity' }
    return { notes: saveContextNote(latest, mutation.note) }
  }
  return { notes: latest, error: 'invalid' }
}

const markdownTitle = title => title.replace(/[\r\n]+/g, ' ').replace(/([\\`*_{}[\]<>#])/g, '\\$1')
export function notesMarkdown(notes) {
  if (!notes.length) return ''
  return '# Context notes\n\n' + notes.map(note => `## ${markdownTitle(note.title)}\n\nProject: ${note.project}\n\n${note.body || '_No additional note._'}\n`).join('\n---\n\n')
}

export async function copyWorkbenchText(text) {
  if (!text || typeof navigator === 'undefined' || !navigator.clipboard?.writeText) return false
  try { await navigator.clipboard.writeText(text); return true } catch { return false }
}

export function downloadWorkbenchText(text, filename) {
  if (!text || typeof document === 'undefined') return false
  const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.append(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
  return true
}
