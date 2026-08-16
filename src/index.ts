/**
 * dsh-upload-plus node half: durable upload + preview routes with raw node:fs.
 *
 * POST /dsh-upload/files        — { name, size, data(base64) } → persisted under
 *                                 $DSH_HOME/uploads (sanitized, UUID container, 50 MiB cap).
 * GET  /dsh-mypg-upload/preview — ?path=<absolute> → text / image / meta for the
 *                                 right-side preview panel (capped inline reads).
 *
 * The half intentionally avoids importing any @deepseek-ai package at build
 * time (the running ctx supplies webServer at runtime).
 * @module dsh-upload-plus
 */

import { createReadStream, mkdirSync, writeFileSync, statSync, readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { join, resolve, sep, extname } from 'node:path'
import { homedir } from 'node:os'
import type { IncomingMessage, ServerResponse } from 'node:http'

/** Cordis plugin name (matches the composition row). */
export const name = 'dsh-upload-plus'

/** Required services: the route registry. */
export const inject = ['webServer']

/** Upload route (exact, outside the /api carrier prefix). */
export const UPLOAD_PATH = '/dsh-upload/files'
/** Preview route served by this plugin. */
export const PREVIEW_PATH = '/dsh-mypg-upload/preview'
/** Raw streaming route (PDF / audio / video served with a real content-type). */
export const RAW_PATH = '/dsh-mypg-upload/raw'
/** Per-file upload cap (50 MiB). */
const MAX_BYTES = 50 * 1024 * 1024

const TEXT_EXT = [
  'txt', 'md', 'markdown', 'json', 'log', 'ya?ml', 'toml', 'csv',
  'tsx?', 'jsx?', 'mjs', 'cjs', 'css', 'scss', 'less', 'html?', 'xml',
  'py', 'java', 'c', 'cc', 'cpp', 'h', 'hpp', 'go', 'rs',
  'sh', 'bash', 'bat', 'cmd', 'ps1', 'sql', 'ini', 'cfg', 'conf',
  'env', 'properties', 'gitignore', 'dockerfile', 'editorconfig',
]
const TEXT_EXT_RE = new RegExp(`\\.(${TEXT_EXT.join('|')})$`, 'i')
const IMAGE_EXT_RE = /\.(png|jpe?g|gif|webp|bmp|svg)$/i
const PDF_EXT_RE = /\.pdf$/i
const AUDIO_EXT_RE = /\.(mp3|wav|ogg|oga|m4a|aac|flac|opus|weba)$/i
const VIDEO_EXT_RE = /\.(mp4|webm|ogv|mov|m4v|mkv|avi)$/i
const MIME_BY_EXT: Record<string, string> = {
  '.pdf': 'application/pdf',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.oga': 'audio/ogg',
  '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.flac': 'audio/flac', '.opus': 'audio/ogg', '.weba': 'audio/webm',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.ogv': 'video/ogg', '.mov': 'video/quicktime',
  '.m4v': 'video/mp4', '.mkv': 'video/x-matroska', '.avi': 'video/x-msvideo',
}
const MAX_PREVIEW_TEXT = 256 * 1024
const MAX_PREVIEW_IMAGE = 5 * 1024 * 1024

/** Upload persistence root: $DSH_HOME/uploads. */
function uploadRoot(): string {
  return resolve(process.env.DSH_HOME ?? join(homedir(), '.dsh'), 'uploads')
}

/** True for an absolute Windows or POSIX path. */
function isAbsolutePath(p: string): boolean {
  return /^[a-zA-Z]:[\\/]/.test(p) || p.startsWith('/')
}

/** Normalize a caller-declared name into a safe relative path. */
function sanitizeRelativeName(name: string): string {
  const parts = name
    .replace(/\\/g, '/')
    .replace(/^[a-zA-Z]:/, '')
    .split('/')
    .filter(part => part !== '' && part !== '.' && part !== '..')
  return parts.length === 0 ? 'file' : parts.join('/')
}

/** Read the whole request body as UTF-8 text, capped. */
function readBody(req: IncomingMessage, maxBytes: number): Promise<string> {
  return new Promise((resolveBody, rejectBody) => {
    const chunks: Buffer[] = []
    let total = 0
    req.on('data', (chunk: Buffer) => {
      total += chunk.length
      if (total > maxBytes) {
        rejectBody(Object.assign(new Error('request body too large'), { statusCode: 413 }))
        req.destroy()
      } else {
        chunks.push(chunk)
      }
    })
    req.on('end', () => { resolveBody(Buffer.concat(chunks).toString('utf8')) })
    req.on('error', rejectBody)
  })
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  const body = JSON.stringify(payload)
  res.writeHead(status, { 'content-type': 'application/json', 'content-length': Buffer.byteLength(body) })
  res.end(body)
}

/**
 * Mount the upload and preview routes.
 * @param ctx - host plugin context carrying webServer (typed structurally to
 * avoid build-time imports of @deepseek-ai packages).
 */
export function apply(ctx: {
  webServer: { register(route: unknown): () => void }
  effect(fn: () => unknown, label?: string): unknown
  logger?: { warn(error: Error): void }
}): void {
  const logger = ctx.logger ?? console
  mkdirSync(uploadRoot(), { recursive: true })

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: UPLOAD_PATH,
    handler: async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
      if (req.method !== 'POST') {
        sendJson(res, 405, { error: 'method-not-allowed' })
        return
      }
      let body: string
      try {
        body = await readBody(req, MAX_BYTES * 2)
      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode ?? 400
        sendJson(res, status, { error: 'bad-request' })
        return
      }
      let payload: { name?: unknown; size?: unknown; data?: unknown }
      try {
        payload = JSON.parse(body) as { name?: unknown; size?: unknown; data?: unknown }
      } catch {
        sendJson(res, 400, { error: 'invalid-json' })
        return
      }
      if (typeof payload.name !== 'string' || typeof payload.data !== 'string' || typeof payload.size !== 'number') {
        sendJson(res, 400, { error: 'missing-fields' })
        return
      }
      if (payload.size > MAX_BYTES) {
        sendJson(res, 413, { error: 'file-too-large', maxBytes: MAX_BYTES })
        return
      }
      const data = Buffer.from(payload.data, 'base64')
      if (data.length !== payload.size) {
        sendJson(res, 400, { error: 'size-mismatch' })
        return
      }
      const relative = sanitizeRelativeName(payload.name)
      const container = join(uploadRoot(), randomUUID())
      const target = join(container, ...relative.split('/'))
      try {
        mkdirSync(join(target, '..'), { recursive: true })
        writeFileSync(target, data)
      } catch (error) {
        logger.warn(error instanceof Error ? error : new Error(String(error)))
        sendJson(res, 500, { error: 'write-failed' })
        return
      }
      sendJson(res, 200, { path: target, name: relative.split(sep).join('/'), size: data.length })
    },
  }), 'dsh-upload-plus: /dsh-upload/files route')

  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: PREVIEW_PATH,
    handler: (req: IncomingMessage, res: ServerResponse): void => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        sendJson(res, 405, { error: 'method-not-allowed' })
        return
      }
      const path = new URL(req.url ?? '/', 'http://x').searchParams.get('path') ?? ''
      if (path === '' || !isAbsolutePath(path)) {
        sendJson(res, 400, { error: 'bad-path' })
        return
      }
      let stat: ReturnType<typeof statSync>
      try {
        stat = statSync(path)
      } catch {
        sendJson(res, 404, { error: 'not-found' })
        return
      }
      if (!stat.isFile()) {
        sendJson(res, 400, { error: 'not-a-file' })
        return
      }
      const name = path.split(/[\\/]/).filter(Boolean).pop() ?? path
      const size = stat.size
      const ext = extname(path)
      const isText = TEXT_EXT_RE.test(ext) && size <= MAX_PREVIEW_TEXT
      const isImage = IMAGE_EXT_RE.test(ext) && size <= MAX_PREVIEW_IMAGE
      if (isText) {
        try {
          sendJson(res, 200, { kind: 'text', name, size, content: readFileSync(path, 'utf8') })
        } catch (error) {
          logger.warn(error instanceof Error ? error : new Error(String(error)))
          sendJson(res, 500, { error: 'read-failed' })
        }
        return
      }
      if (isImage) {
        try {
          const data = readFileSync(path)
          const mediaType = ext === '.svg' ? 'image/svg+xml'
            : ext === '.png' ? 'image/png'
              : ext === '.gif' ? 'image/gif'
                : ext === '.webp' ? 'image/webp'
                  : ext === '.bmp' ? 'image/bmp'
                    : 'image/jpeg'
          sendJson(res, 200, {
            kind: 'image',
            name,
            size,
            dataUrl: `data:${mediaType};base64,${data.toString('base64')}`,
          })
        } catch (error) {
          logger.warn(error instanceof Error ? error : new Error(String(error)))
          sendJson(res, 500, { error: 'read-failed' })
        }
        return
      }
      const note = size > MAX_PREVIEW_TEXT && TEXT_EXT_RE.test(ext)
        ? 'file-too-large-for-text'
        : size > MAX_PREVIEW_IMAGE && IMAGE_EXT_RE.test(ext)
          ? 'file-too-large-for-image'
          : 'binary-or-unsupported'
      if (PDF_EXT_RE.test(ext)) { sendJson(res, 200, { kind: 'pdf', name, size }); return }
      if (AUDIO_EXT_RE.test(ext)) { sendJson(res, 200, { kind: 'audio', name, size }); return }
      if (VIDEO_EXT_RE.test(ext)) { sendJson(res, 200, { kind: 'video', name, size }); return }
      sendJson(res, 200, { kind: 'meta', name, size, note })
    },
  }), 'dsh-upload-plus: /dsh-mypg-upload/preview route')

  // Raw streaming: PDF / audio / video are embedded via this route with the
  // correct content-type (the browser streams, no base64 bloat).
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: RAW_PATH,
    handler: (req: IncomingMessage, res: ServerResponse): void => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        sendJson(res, 405, { error: 'method-not-allowed' })
        return
      }
      const path = new URL(req.url ?? '/', 'http://x').searchParams.get('path') ?? ''
      if (path === '' || !isAbsolutePath(path)) {
        sendJson(res, 400, { error: 'bad-path' })
        return
      }
      let stat: ReturnType<typeof statSync>
      try {
        stat = statSync(path)
      } catch {
        sendJson(res, 404, { error: 'not-found' })
        return
      }
      if (!stat.isFile()) {
        sendJson(res, 400, { error: 'not-a-file' })
        return
      }
      const mime = MIME_BY_EXT[extname(path).toLowerCase()] ?? 'application/octet-stream'
      res.writeHead(200, {
        'content-type': mime,
        'content-length': String(stat.size),
        'content-disposition': 'inline',
      })
      if (req.method === 'HEAD') {
        res.end()
        return
      }
      createReadStream(path).pipe(res)
    },
  }), 'dsh-upload-plus: /dsh-mypg-upload/raw route')
}
