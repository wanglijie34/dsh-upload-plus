/**
 * dsh-upload-plus browser half: composer file-upload attach control, chip +
 * removable card row, and the right-side preview panel.
 * @module dsh-upload-plus/client
 */

import React from 'react'

/** Plugin id (entry name) — the input-trigger source key for chips. */
export const SOURCE = 'dsh-upload-plus'
const UPLOAD_PATH = '/dsh-upload/files'
const PREVIEW_PATH = '/dsh-mypg-upload/preview'

/** Required services: slots, session scopes, the input machine, and the slash pipeline. */
export const inject = [
  'slots', 'sessions', 'conversation', 'inputTriggers',
]

const CSS = [
  '.dshup-wrap{position:relative;display:inline-flex;align-items:center}',
  '.dshup-attach{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;padding:0;color:var(--dsw-alias-label-secondary);background:transparent;border:1px solid transparent;border-radius:6px;cursor:pointer}',
  '.dshup-attach:hover:not(:disabled){color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2)}',
  '.dshup-attach:disabled{opacity:.5;cursor:default}',
  '.dshup-menu{position:absolute;bottom:calc(100% + 6px);left:0;z-index:50;display:flex;flex-direction:column;min-width:150px;padding:4px;background:var(--dsw-alias-bg-overlay);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.18)}',
  '.dshup-item{display:flex;align-items:center;gap:6px;padding:6px 10px;font-size:12px;color:var(--dsw-alias-label-primary);background:transparent;border:none;border-radius:6px;cursor:pointer;text-align:left}',
  '.dshup-item:hover{background:var(--dsw-alias-bg-layer-2)}',
  '.dshup-busy{margin-left:6px;font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap}',
  '.dshup-picker{display:none}',
  '.dshup-row{box-sizing:border-box;flex:none;display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:0 0 2px;width:var(--dsh-composer-card-max-width,100%);max-width:calc(100% - var(--dsh-composer-side-clearance,0px) * 2);margin:0 auto}',
  '.dshup-card{display:inline-flex;align-items:center;gap:6px;max-width:320px;padding:3px 8px;font-size:12px;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:6px;cursor:pointer}',
  '.dshup-card:hover{border-color:var(--dsw-alias-border-l2)}',
  '.dshup-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
  '.dshup-remove{display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;padding:0;color:var(--dsw-alias-label-secondary);background:transparent;border:none;border-radius:4px;cursor:pointer}',
  '.dshup-remove:hover{color:var(--dsw-alias-state-error-primary);background:var(--dsw-alias-bg-layer-2)}',
  '.dshup-pv{position:fixed;inset:0;z-index:1000;display:flex;align-items:center;justify-content:center;padding:24px}',
  '.dshup-pv-mask{position:absolute;inset:0;background:rgba(0,0,0,.5)}',
  '.dshup-pv-panel{position:relative;display:flex;flex-direction:column;width:min(720px,92vw);height:min(560px,84vh);background:var(--dsw-alias-bg-overlay);border:1px solid var(--dsw-alias-border-l2);border-radius:10px;box-shadow:0 12px 40px rgba(0,0,0,.35);overflow:hidden}',
  '.dshup-pv-header{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 12px;border-bottom:1px solid var(--dsw-alias-border-l1)}',
  '.dshup-pv-title{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
  '.dshup-pv-close{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;color:var(--dsw-alias-label-secondary);background:transparent;border:none;border-radius:6px;cursor:pointer}',
  '.dshup-pv-close:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2)}',
  '.dshup-pv-body{flex:1;overflow:auto;padding:12px 16px;display:flex;flex-direction:column}',
  '.dshup-pv-status{font-size:12px;color:var(--dsw-alias-label-secondary);margin:auto;text-align:center;display:flex;flex-direction:column;gap:4px}',
  '.dshup-pv-error{color:var(--dsw-alias-state-error-primary)}',
  '.dshup-pv-text{margin:0;font-family:ui-monospace,Consolas,Menlo,monospace;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-primary);white-space:pre-wrap;word-break:break-all}',
  '.dshup-pv-image{max-width:100%;max-height:100%;object-fit:contain;margin:auto}',
  '.dshup-pv-md{font-size:13px;line-height:1.7;color:var(--dsw-alias-label-primary);overflow-wrap:break-word}',
  '.dshup-pv-md h1,.dshup-pv-md h2,.dshup-pv-md h3,.dshup-pv-md h4{margin:10px 0 6px;line-height:1.3}',
  '.dshup-pv-md h1{font-size:18px}.dshup-pv-md h2{font-size:16px}.dshup-pv-md h3{font-size:14px}.dshup-pv-md h4{font-size:13px}',
  '.dshup-pv-md p{margin:6px 0}',
  '.dshup-pv-md ul,.dshup-pv-md ol{margin:6px 0;padding-left:22px}',
  '.dshup-pv-md code{font-family:ui-monospace,Consolas,Menlo,monospace;font-size:12px;background:var(--dsw-alias-bg-layer-2);padding:1px 4px;border-radius:4px}',
  '.dshup-pv-md pre{background:var(--dsw-alias-bg-layer-2);padding:8px 10px;border-radius:6px;overflow:auto}',
  '.dshup-pv-md pre code{background:none;padding:0}',
  '.dshup-pv-md a{color:var(--dsw-alias-brand-primary)}',
  '.dshup-pv-frame{flex:1;border:none;width:100%;min-height:0;background:#fff}',
  '.dshup-pv-media{margin:auto;max-width:100%;max-height:100%}',
  '.dshup-mask{position:fixed;inset:0;z-index:2000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.35)}',
  '.dshup-mask-card{display:flex;flex-direction:column;align-items:center;gap:8px;padding:28px 44px;background:var(--dsw-alias-bg-overlay);border:1px solid var(--dsw-alias-border-l2);border-radius:12px;box-shadow:0 12px 40px rgba(0,0,0,.3)}',
  '.dshup-mask-title{font-size:15px;font-weight:600;color:var(--dsw-alias-label-primary)}',
  '.dshup-mask-desc{font-size:12px;color:var(--dsw-alias-label-secondary)}',
].join('')

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

function baseName(path: string): string {
  const parts = String(path).split(/[\\/]/).filter(p => p !== '')
  return parts.length > 0 ? parts[parts.length - 1] ?? path : path
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** True for Markdown files (rendered as HTML in the preview panel). */
function isMarkdownName(name: string): boolean {
  const lower = name.toLowerCase()
  return lower.endsWith('.md') || lower.endsWith('.markdown') || lower.endsWith('.mdown')
}

/** Upload one file as base64 JSON against this plugin's own host route. */
function uploadViaXhr(file: File, relativeName: string | undefined): Promise<{ path: string; name: string; size: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : ''
      const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1)
      const xhr = new XMLHttpRequest()
      xhr.open('POST', UPLOAD_PATH)
      xhr.setRequestHeader('content-type', 'application/json')
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try { resolve(JSON.parse(xhr.responseText) as { path: string; name: string; size: number }) } catch { reject(new Error('bad upload response')) }
        } else {
          reject(new Error(`upload failed: HTTP ${xhr.status}`))
        }
      }
      xhr.onerror = () => reject(new Error('upload network error'))
      xhr.send(JSON.stringify({ name: relativeName ?? file.name, size: file.size, data: base64 }))
    }
    reader.onerror = () => reject(new Error('failed to read file'))
    reader.readAsDataURL(file)
  })
}

/** Fetch a preview payload for one absolute path. */
function fetchPreview(path: string): Promise<Record<string, unknown>> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest()
    xhr.open('GET', `${PREVIEW_PATH}?path=${encodeURIComponent(path)}`)
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try { resolve(JSON.parse(xhr.responseText) as Record<string, unknown>) } catch { resolve({ kind: 'error', message: 'bad preview response' }) }
      } else {
        resolve({ kind: 'error', message: `HTTP ${xhr.status}` })
      }
    }
    xhr.onerror = () => resolve({ kind: 'error', message: 'preview network error' })
    xhr.send()
  })
}

/** Raw streaming endpoint for PDF / audio / video previews. */
const RAW_PATH = '/dsh-mypg-upload/raw'
function rawUrl(path: string): string {
  return `${RAW_PATH}?path=${encodeURIComponent(path)}`
}

/** True when a drop carries no non-image file (the stock composer may own it). */
function isImageOnly(files: readonly File[]): boolean {
  return files.length > 0 && files.every(f => f.type.startsWith('image/'))
}

/** Collect every dropped file, preserving folder structure via webkitGetAsEntry recursion. */
async function collectDroppedSources(
  items: readonly DataTransferItem[],
  fallback: readonly File[],
): Promise<readonly { file: File; relativeName?: string }[]> {
  const sources: { file: File; relativeName?: string }[] = []
  const walk = async (entry: FileSystemEntry, prefix: string): Promise<void> => {
    if (entry.isFile) {
      const file = await new Promise<File>((resolveFile, rejectFile) => {
        (entry as FileSystemFileEntry).file(resolveFile, rejectFile)
      })
      sources.push({ file, relativeName: `${prefix}${file.name}` })
    } else if (entry.isDirectory) {
      const directory = entry as FileSystemDirectoryEntry
      const reader = directory.createReader()
      const readAll = async (): Promise<FileSystemEntry[]> => {
        const batch = await new Promise<FileSystemEntry[]>((resolveBatch, rejectBatch) => {
          reader.readEntries(resolveBatch, rejectBatch)
        })
        if (batch.length === 0) return []
        return [...batch, ...(await readAll())]
      }
      for (const child of await readAll()) {
        await walk(child, `${prefix}${directory.name}/`)
      }
    }
  }
  const entryItems = items.filter(item => item.kind === 'file' && typeof item.webkitGetAsEntry === 'function')
  if (entryItems.length > 0) {
    for (const item of entryItems) {
      const entry = item.webkitGetAsEntry()
      if (entry !== null) await walk(entry, '')
      else {
        const file = item.getAsFile()
        if (file !== null) sources.push({ file })
      }
    }
  } else {
    for (const file of fallback) sources.push({ file })
  }
  return sources
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** Inline markdown: bold / italic / code / links over escaped text. */
function inlineMd(text: string): string {
  return escapeHtml(text)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noreferrer">$1</a>')
}

/** Minimal Markdown → HTML renderer (headings, lists, code fences, paragraphs). */
function renderMarkdown(src: string): string {
  const html: string[] = []
  let inList = false
  let inCode = false
  const closeList = (): void => { if (inList) { html.push('</ul>'); inList = false } }
  const closeCode = (): void => { if (inCode) { html.push('</pre>'); inCode = false } }
  for (const raw of src.split('\n')) {
    const line = raw.trimEnd()
    const trimmed = line.trim()
    if (/^```/.test(trimmed)) {
      closeList()
      if (inCode) { closeCode() } else { html.push('<pre><code>'); inCode = true }
      continue
    }
    if (inCode) { html.push(escapeHtml(line)); continue }
    if (trimmed === '') { closeList(); closeCode(); html.push(''); continue }
    const heading = /^(#{1,6})\s+(.*)$/.exec(trimmed)
    if (heading !== null) {
      closeList(); closeCode()
      const level = (heading[1] ?? '#').length
      html.push(`<h${level}>${inlineMd(heading[2] ?? '')}</h${level}>`)
      continue
    }
    const item = /^[-*+]\s+(.*)$/.exec(trimmed)
    if (item !== null) {
      closeCode()
      if (!inList) { html.push('<ul>'); inList = true }
      html.push(`<li>${inlineMd(item[1] ?? '')}</li>`)
      continue
    }
    closeList(); closeCode()
    html.push(`<p>${inlineMd(trimmed)}</p>`)
  }
  closeList(); closeCode()
  return html.join('\n')
}

// ---------------------------------------------------------------------------
// icons
// ---------------------------------------------------------------------------

const IconPaperclip = () => React.createElement('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
  React.createElement('path', { d: 'M8.6 4.8l-3.6 3.6a2.4 2.4 0 0 0 3.4 3.4l4.2-4.2a4 4 0 1 0-5.7-5.7L3.4 7.9a5.5 5.5 0 0 0 7.8 7.8l3.8-3.8' }))
const IconFolder = () => React.createElement('svg', { width: 14, height: 14, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
  React.createElement('path', { d: 'M1.5 4.5a1 1 0 0 1 1-1h3l1.5 2h6.5a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-7z' }))
const IconClose = () => React.createElement('svg', { width: 12, height: 12, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', 'aria-hidden': true },
  React.createElement('path', { d: 'M4 4l8 8' }),
  React.createElement('path', { d: 'M12 4l-8 8' }))

// ---------------------------------------------------------------------------
// preview overlay
// ---------------------------------------------------------------------------

function PreviewPanel(props: { file: { path: string; name: string }; onClose: () => void }): React.ReactElement | null {
  const { file, onClose } = props
  const [result, setResult] = React.useState<Record<string, unknown> | null>(null)
  React.useEffect(() => {
    let alive = true
    setResult(null)
    void fetchPreview(file.path).then((data) => { if (alive) setResult(data) })
    const onKey = (event: KeyboardEvent): void => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => { alive = false; window.removeEventListener('keydown', onKey) }
  }, [file.path, onClose])
  const title = result !== null && result.kind !== 'error' ? String(result.name ?? file.name) : file.name
  return React.createElement('div', { className: 'dshup-pv', role: 'dialog', 'aria-modal': true, 'aria-label': `预览 ${file.name}` },
    React.createElement('div', { className: 'dshup-pv-mask', 'aria-hidden': true, onMouseDown: onClose }),
    React.createElement('div', { className: 'dshup-pv-panel' },
      React.createElement('div', { className: 'dshup-pv-header' },
        React.createElement('span', { className: 'dshup-pv-title', title: file.path }, title),
        React.createElement('button', { type: 'button', className: 'dshup-pv-close', 'aria-label': '关闭预览', onClick: onClose }, IconClose())),
      React.createElement('div', { className: 'dshup-pv-body' },
        result === null && React.createElement('div', { className: 'dshup-pv-status' }, '加载中…'),
        result !== null && result.kind === 'text' && isMarkdownName(file.name)
          && React.createElement('div', { className: 'dshup-pv-md', dangerouslySetInnerHTML: { __html: renderMarkdown(String(result.content ?? '')) } }),
        result !== null && result.kind === 'text' && !isMarkdownName(file.name)
          && React.createElement('pre', { className: 'dshup-pv-text' }, String(result.content ?? '')),
        result !== null && result.kind === 'image' && React.createElement('img', { className: 'dshup-pv-image', src: String(result.dataUrl ?? ''), alt: String(result.name ?? file.name) }),
        result !== null && result.kind === 'pdf' && React.createElement('iframe', { className: 'dshup-pv-frame', src: rawUrl(file.path), title: file.name }),
        result !== null && result.kind === 'audio' && React.createElement('audio', { className: 'dshup-pv-media', controls: true, src: rawUrl(file.path) }),
        result !== null && result.kind === 'video' && React.createElement('video', { className: 'dshup-pv-media', controls: true, src: rawUrl(file.path) }),
        result !== null && result.kind === 'meta' && React.createElement('div', { className: 'dshup-pv-status' },
          React.createElement('div', null, formatBytes(typeof result.size === 'number' ? result.size : 0)),
          React.createElement('div', null, '无法预览该类型文件')),
        result !== null && result.kind === 'error' && React.createElement('div', { className: 'dshup-pv-status dshup-pv-error' }, `预览失败：${String(result.message ?? '')}`))))
}

// ---------------------------------------------------------------------------
// attach control (conversation.input.left)
// ---------------------------------------------------------------------------

interface UploadControlInjected {
  insertFiles: (files: readonly { path: string; name: string }[]) => boolean
  notify: (text: string) => void
  notifyError: (text: string) => void
}

function UploadControl(props: UploadControlInjected & Record<string, unknown>): React.ReactElement {
  const { insertFiles, notifyError } = props
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [busy, setBusy] = React.useState(0)
  const [dragActive, setDragActive] = React.useState(false)
  const dragDepthRef = React.useRef(0)
  const fileInputRef = React.useRef<HTMLInputElement | null>(null)
  const folderInputRef = React.useRef<HTMLInputElement | null>(null)
  const wrapRef = React.useRef<HTMLSpanElement | null>(null)
  const desktop = (window as { dshDesktop?: { pickFiles(): Promise<string[]>; pickFolder(): Promise<string[]> } }).dshDesktop

  React.useEffect(() => {
    if (!menuOpen) return
    const onDocClick = (event: MouseEvent): void => {
      const el = wrapRef.current
      if (el !== null && el.contains(event.target as Node)) return
      setMenuOpen(false)
    }
    const onKey = (event: KeyboardEvent): void => { if (event.key === 'Escape') setMenuOpen(false) }
    document.addEventListener('click', onDocClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onDocClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  const attachPaths = async (paths: readonly string[]): Promise<void> => {
    if (paths.length === 0) return
    const files = paths.map(p => ({ path: p, name: baseName(p) }))
    if (!insertFiles(files)) notifyError('输入区忙，请稍后重试')
  }
  const uploadSources = React.useCallback(async (sources: readonly { file: File; relativeName?: string }[]): Promise<void> => {
    if (sources.length === 0) return
    setBusy(sources.length)
    try {
      const results: { path: string; name: string }[] = []
      for (const s of sources) results.push(await uploadViaXhr(s.file, s.relativeName))
      const files = results.map(r => ({ path: r.path, name: baseName(r.name) }))
      if (!insertFiles(files)) notifyError('输入区忙，请稍后重试')
    } catch (err) {
      notifyError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(0)
    }
  }, [insertFiles, notifyError])

  // Whole-page drag & drop for files of ANY type. Capture-phase listeners run
  // before the stock composer's bubble-phase ones; batches containing at least
  // one non-image file are claimed here (dropped File objects always upload via
  // the host route — no native paths on drops). Pure-image batches pass through
  // to the stock composer image intake.
  React.useEffect(() => {
    const hasFiles = (event: DragEvent): boolean => event.dataTransfer?.types.includes('Files') ?? false
    const reset = (): void => { dragDepthRef.current = 0; setDragActive(false) }
    const onDragEnter = (event: DragEvent): void => {
      if (!hasFiles(event)) return
      const files = Array.from(event.dataTransfer?.files ?? [])
      if (isImageOnly(files)) return
      event.preventDefault()
      event.stopImmediatePropagation()
      dragDepthRef.current += 1
      setDragActive(true)
    }
    const onDragOver = (event: DragEvent): void => {
      if (!hasFiles(event)) return
      const files = Array.from(event.dataTransfer?.files ?? [])
      if (isImageOnly(files)) return
      event.preventDefault()
      event.stopImmediatePropagation()
      if (event.dataTransfer !== null) event.dataTransfer.dropEffect = 'copy'
    }
    const onDragLeave = (event: DragEvent): void => {
      if (!hasFiles(event)) return
      const files = Array.from(event.dataTransfer?.files ?? [])
      if (isImageOnly(files)) return
      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1)
      if (dragDepthRef.current === 0) setDragActive(false)
      const leavingViewport = event.clientX <= 0 || event.clientY <= 0
        || event.clientX >= window.innerWidth || event.clientY >= window.innerHeight
      if ((event.target === document.documentElement || event.target === document.body) && leavingViewport) reset()
    }
    const onDrop = (event: DragEvent): void => {
      if (!hasFiles(event)) return
      const files = Array.from(event.dataTransfer?.files ?? [])
      if (isImageOnly(files)) return
      event.preventDefault()
      event.stopImmediatePropagation()
      reset()
      const items = Array.from(event.dataTransfer?.items ?? [])
      void collectDroppedSources(items, files).then((sources) => { void uploadSources(sources) })
    }
    document.addEventListener('dragenter', onDragEnter, true)
    document.addEventListener('dragover', onDragOver, true)
    document.addEventListener('dragleave', onDragLeave, true)
    document.addEventListener('drop', onDrop, true)
    window.addEventListener('dragend', reset, true)
    return () => {
      document.removeEventListener('dragenter', onDragEnter, true)
      document.removeEventListener('dragover', onDragOver, true)
      document.removeEventListener('dragleave', onDragLeave, true)
      document.removeEventListener('drop', onDrop, true)
      window.removeEventListener('dragend', reset, true)
    }
  }, [uploadSources])

  const onPickerChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    const input = event.currentTarget
    const list = Array.from(input.files ?? [])
    input.value = ''
    void uploadSources(list.map(file => ({
      file,
      ...(file.webkitRelativePath === '' ? {} : { relativeName: file.webkitRelativePath }),
    })))
  }
  const openFiles = (): void => {
    setMenuOpen(false)
    if (desktop !== undefined) { void desktop.pickFiles().then(attachPaths); return }
    fileInputRef.current?.click()
  }
  const openFolder = (): void => {
    setMenuOpen(false)
    if (desktop !== undefined) { void desktop.pickFolder().then(attachPaths); return }
    folderInputRef.current?.click()
  }

  return React.createElement('span', { ref: wrapRef, className: 'dshup-wrap' },
    React.createElement('button', {
      type: 'button', className: 'dshup-attach', 'aria-label': '上传文件', title: '上传文件 / 文件夹',
      'aria-haspopup': 'menu', 'aria-expanded': menuOpen, disabled: busy > 0,
      onClick: () => { setMenuOpen(v => !v) },
    }, IconPaperclip()),
    menuOpen && React.createElement('div', { className: 'dshup-menu', role: 'menu' },
      React.createElement('button', { type: 'button', className: 'dshup-item', role: 'menuitem', onClick: openFiles },
        IconPaperclip(), ' 上传文件'),
      React.createElement('button', { type: 'button', className: 'dshup-item', role: 'menuitem', onClick: openFolder },
        IconFolder(), ' 上传文件夹')),
    busy > 0 && React.createElement('span', { className: 'dshup-busy', role: 'status' }, `正在上传 ${busy} 个文件…`),
    React.createElement('input', { ref: fileInputRef, className: 'dshup-picker', type: 'file', multiple: true, tabIndex: -1, onChange: onPickerChange }),
    React.createElement('input', { ref: folderInputRef, className: 'dshup-picker', type: 'file', multiple: true, tabIndex: -1, onChange: onPickerChange, webkitdirectory: '' }),
    dragActive && React.createElement('div', { className: 'dshup-mask', role: 'status' },
      React.createElement('div', { className: 'dshup-mask-card' },
        React.createElement('div', { className: 'dshup-mask-title' }, '松开以上传文件'),
        React.createElement('div', { className: 'dshup-mask-desc' }, '任意类型文件 / 文件夹（纯图片拖拽仍走系统图片通道）'))),
  )
}

// ---------------------------------------------------------------------------
// removable card row + preview (conversation.input.dock)
// ---------------------------------------------------------------------------

function UploadCards(props: {
  input?: { occurrences?: readonly {
    occurrenceId: number; source: string; ref: string; label: string; clipboardText: string
  }[] }
  removeFile: (path: string) => void
}): React.ReactElement | null {
  const { input, removeFile } = props
  const [preview, setPreview] = React.useState<{ path: string; name: string } | null>(null)
  const files = (input?.occurrences ?? []).filter(o => o.source === SOURCE)
  if (files.length === 0 && preview === null) return null
  return React.createElement('div', { className: 'dshup-row', role: 'group', 'aria-label': '已上传文件' },
    files.map(occ => React.createElement('div', {
      key: occ.occurrenceId,
      className: 'dshup-card',
      title: occ.clipboardText,
      role: 'button',
      tabIndex: 0,
      onClick: () => { setPreview({ path: occ.ref, name: occ.label }) },
      onKeyDown: (event: React.KeyboardEvent) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          setPreview({ path: occ.ref, name: occ.label })
        }
      },
    },
      IconPaperclip(),
      React.createElement('span', { className: 'dshup-name' }, occ.label),
      React.createElement('button', {
        type: 'button', className: 'dshup-remove', 'aria-label': `移除 ${occ.label}`,
        onClick: (event: React.MouseEvent) => { event.stopPropagation(); removeFile(occ.ref) },
      }, IconClose()))),
    preview !== null && React.createElement(PreviewPanel, { file: preview, onClose: () => { setPreview(null) } }),
  )
}

// ---------------------------------------------------------------------------
// plugin body
// ---------------------------------------------------------------------------

/**
 * Client plugin body: register the attach control, the card row, the slash
 * source, and the My Plugins settings page.
 */
export function apply(ctx: any): void {
  const slots = ctx.slots
  const sessions = ctx.sessions
  const conversation = ctx.conversation
  const inputTriggers = ctx.inputTriggers

  ctx.effect(() => {
    const tag = document.createElement('style')
    tag.dataset.plugin = 'dsh-upload-plus'
    tag.textContent = CSS
    document.head.appendChild(tag)
    return () => { tag.remove() }
  }, 'dsh-upload-plus: styles')

  // ---------- scoped input helpers (static halves have full ctx access) ----------
  const inputOf = (sessionId: string): any => {
    const actx = sessions.scope(sessionId)
    if (actx === undefined) throw new Error(`dsh-upload-plus: session "${String(sessionId)}" resolved no scope`)
    return conversation.input.for(actx)
  }
  const insertFiles = (sessionId: string) => (files: readonly { path: string; name: string }[]): boolean => {
    if (files.length === 0) return true
    const input = inputOf(sessionId)
    let ok = true
    for (const file of files) {
      const state = input.state.getSnapshot()
      const at = state.draft.length
      const span = { start: at, end: at, draftRev: state.draftRev }
      const admitted = input.insertReference({ source: SOURCE, ref: file.path, label: file.name, clipboardText: file.path }, span)
      ok = ok && admitted
      if (!admitted) break
    }
    return ok
  }
  const removeFile = (sessionId: string) => (path: string): void => {
    const input = inputOf(sessionId)
    const state = input.state.getSnapshot()
    const occurrence = state.occurrences.find((o: any) => o.source === SOURCE && o.ref === path)
    if (occurrence === undefined) return
    const next = state.draft.slice(0, occurrence.offset) + state.draft.slice(occurrence.offset + 1)
    input.setDraft(next)
  }

  // ---------- slash source: chips serialize to absolute paths ----------
  ctx.effect(() => inputTriggers.registerSource({
    trigger: '/',
    name: SOURCE,
    candidates(): Promise<never[]> { return Promise.resolve([]) },
    onPick() { return undefined },
    codec: {
      clipboardText: (ref: string) => ref,
      serialize: (ref: string) => Promise.resolve(ref),
    },
  }), 'dsh-upload-plus: source')

  // ---------- upload slots ----------
  slots.inject('conversation.input.left', () => slots.register({
    name: 'conversation.input.left',
    id: 'dsh-upload-plus',
    order: 10,
    inject: (sessionId: string): UploadControlInjected => ({
      insertFiles: insertFiles(sessionId),
      notify: (text: string) => { inputOf(sessionId).notify('info', text) },
      notifyError: (text: string) => { inputOf(sessionId).notify('error', text) },
    }),
  }, UploadControl))

  slots.inject('conversation.input.dock', () => slots.register({
    name: 'conversation.input.dock',
    id: 'dsh-upload-plus-cards',
    order: 10,
    inject: (sessionId: string) => ({ removeFile: removeFile(sessionId) }),
  }, UploadCards))

}
