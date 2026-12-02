/**
 * StructuredLogger — JSON-formatted application logger.
 *
 * Rules enforced here:
 * - one JSON object per line (structured log shipping);
 * - every entry carries a timestamp, level, context and, when known,
 *   the request id;
 * - `meta` payloads pass through the redaction utility, so personal data
 *   and CV content can never reach the log stream;
 * - no stack traces in production for unexpected errors.
 */

import { ConsoleLogger, type LogLevel } from '@nestjs/common'
import { redact } from '../utils/redact.js'

interface LogEntry {
  timestamp: string
  level: LogLevel
  context: string
  requestId?: string
  message: string
  meta?: unknown
}

export class StructuredLogger extends ConsoleLogger {
  private requestId?: string

  setRequestId(requestId: string | undefined) {
    this.requestId = requestId
  }

  private write(
    level: LogLevel,
    message: unknown,
    context?: string,
    meta?: unknown,
  ) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      context: context ?? this.context ?? 'app',
      requestId: this.requestId,
      message: typeof message === 'string' ? message : String(message),
      ...(meta !== undefined ? { meta: redact(meta) } : {}),
    }
    const line = JSON.stringify(entry)
    ;(level === 'error' ? console.error : console.log)(line)
  }

  override log(message: unknown, context?: string, meta?: unknown) {
    this.write('log', message, context, meta)
  }

  override error(message: unknown, stack?: string, context?: string) {
    // Stack traces are never emitted in production.
    const safeStack = process.env.NODE_ENV === 'production' ? undefined : stack
    this.write('error', message, context, safeStack)
  }

  override warn(message: unknown, context?: string, meta?: unknown) {
    this.write('warn', message, context, meta)
  }

  override debug(message: unknown, context?: string, meta?: unknown) {
    this.write('debug', message, context, meta)
  }

  override verbose(message: unknown, context?: string, meta?: unknown) {
    this.write('verbose', message, context, meta)
  }
}
