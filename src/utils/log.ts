import { collection, addDoc } from 'firebase/firestore'
import { firestore } from 'src/boot/firebase'

export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

export interface LogEntry {
  level: LogLevel
  message: string
  context?: Record<string, unknown>
  timestamp: Date
}

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
}

// persist to Firestore (skip debug, only persist warn/error in production)
const MIN_PERSIST_LEVEL: LogLevel =
  process.env.NODE_ENV === 'production' ? 'warn' : 'debug'

function persistFirebase(entry: LogEntry): void {
  if (LEVEL_PRIORITY[entry.level] < LEVEL_PRIORITY[MIN_PERSIST_LEVEL]) return
  try {
    const logsRef = collection(firestore, 'logs')
    addDoc(logsRef, entry).catch(() => {
      // fire-and-forget; don't throw from logging
    })
  } catch {
    // Firestore not available (e.g. SSR, early init)
  }
}

function formatConsole(entry: LogEntry): string {
  const ts = entry.timestamp.toISOString().slice(11, 23)
  const ctx = entry.context ? ` ${JSON.stringify(entry.context)}` : ''
  return `[${ts}] [${entry.level.toUpperCase()}] ${entry.message}${ctx}`
}

function createEntry(level: LogLevel, message: string, context?: Record<string, unknown>): LogEntry {
  return { level, message, context, timestamp: new Date() }
}

const logger = {
  debug(message: string, context?: Record<string, unknown>): void {
    const entry = createEntry('debug', message, context)
    console.debug(formatConsole(entry))
  },

  info(message: string, context?: Record<string, unknown>): void {
    const entry = createEntry('info', message, context)
    console.info(formatConsole(entry))
  },

  warn(message: string, context?: Record<string, unknown>): void {
    const entry = createEntry('warn', message, context)
    console.warn(formatConsole(entry))
    persistFirebase(entry)
  },

  error(message: string, context?: Record<string, unknown>): void {
    const entry = createEntry('error', message, context)
    console.error(formatConsole(entry))
    persistFirebase(entry)
  },
}

// backwards-compatible default: raw-object logging → routed to error level
export default function log(data: Record<string, unknown>): void {
  const level = (data?.type as string)?.includes('error') ? 'error' : 'warn'
  const { type, message, ...rest } = data
  const entry = createEntry(level, (message as string) || String(type || ''), rest)
  console.warn(formatConsole(entry))
  persistFirebase(entry)
}

export { logger }
