import * as React from 'react'

// Unsaved form text is kept in localStorage so leaving a page (or the tab
// crashing) doesn't throw away what someone typed. Keys always include the
// user id so two people sharing a browser never see each other's drafts.
const PREFIX = 'w3l-draft:'

export function readDraft<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export function writeDraft<T>(key: string, value: T) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // Storage full or disabled: drafts are best-effort.
  }
}

export function clearDraft(key: string) {
  try {
    localStorage.removeItem(PREFIX + key)
  } catch {
    // ignore
  }
}

/** Removes every saved draft, e.g. on sign-out. */
export function clearAllDrafts() {
  try {
    for (const k of Object.keys(localStorage)) {
      if (k.startsWith(PREFIX)) localStorage.removeItem(k)
    }
  } catch {
    // ignore
  }
}

/** Saves `value` as a draft under `key` whenever `dirty` is true. */
export function useDraft<T>(key: string | null, value: T, dirty: boolean) {
  React.useEffect(() => {
    if (key && dirty) writeDraft(key, value)
  }, [key, value, dirty])
}

/** Asks the browser to confirm before closing or reloading the tab. */
export function useWarnOnLeave(dirty: boolean) {
  React.useEffect(() => {
    if (!dirty) return
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])
}

/**
 * A single text field whose unsaved value survives leaving the page.
 * Returns [value, setValue, clear]; call clear() once it's been submitted.
 */
export function useTextDraft(key: string) {
  const [value, setValue] = React.useState(() => readDraft<string>(key) ?? '')
  const keyRef = React.useRef(key)
  React.useEffect(() => {
    if (keyRef.current !== key) {
      keyRef.current = key
      setValue(readDraft<string>(key) ?? '')
      return
    }
    if (value.trim()) writeDraft(key, value)
    else clearDraft(key)
  }, [key, value])
  useWarnOnLeave(value.trim() !== '')
  const clear = React.useCallback(() => {
    clearDraft(key)
    setValue('')
  }, [key])
  return [value, setValue, clear] as const
}

/**
 * Form state for a dialog or page that survives closing it, leaving the
 * page, or reloading. `base` is what the form shows with no draft (blank
 * for "create", the saved record for "edit"). While `active` (the dialog is
 * open), changes are written to a draft; call `clear()` after saving.
 */
export function useFormDraft<T>(key: string, base: T, active = true) {
  const baseJson = JSON.stringify(base)
  const [form, setForm] = React.useState<T>(() => readDraft<T>(key) ?? base)
  const [restored, setRestored] = React.useState(false)

  React.useEffect(() => {
    if (!active) return
    const draft = readDraft<T>(key)
    setForm(draft ?? (JSON.parse(baseJson) as T))
    setRestored(draft !== null)
  }, [key, baseJson, active])

  const dirty = JSON.stringify(form) !== baseJson
  React.useEffect(() => {
    if (!active) return
    if (dirty) writeDraft(key, form)
    else clearDraft(key)
  }, [key, form, dirty, active])
  useWarnOnLeave(active && dirty)

  const clear = React.useCallback(() => {
    clearDraft(key)
    setForm(JSON.parse(baseJson) as T)
    setRestored(false)
  }, [key, baseJson])

  return { form, setForm, dirty, restored, clear }
}
