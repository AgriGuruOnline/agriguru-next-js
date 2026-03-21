/**
 * Scalable Logging System
 * In development, it logs to the console with pretty colors.
 * In production, it logs to standard output or a structured log service.
 */

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogContext {
  [key: string]: unknown;
}

const logger = {
  log: (level: LogLevel, message: string, context?: LogContext) => {
    const timestamp = new Date().toISOString();
    const logData = {
      timestamp,
      level: level.toUpperCase(),
      message,
      ...(context && { context }),
    };

    if (process.env.NODE_ENV === 'development') {
      const formattedMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;
      
      switch (level) {
        case 'info': console.info(formattedMessage, context || ''); break;
        case 'warn': console.warn(formattedMessage, context || ''); break;
        case 'error': console.error(formattedMessage, context || ''); break;
        case 'debug': console.debug(formattedMessage, context || ''); break;
      }
    } else {
      // PROD: Output JSON for structured logging (e.g., Datadog, Axiom, Sentry)
      console.log(JSON.stringify(logData));
    }
  },
  
  info: (msg: string, ctx?: LogContext) => logger.log('info', msg, ctx),
  warn: (msg: string, ctx?: LogContext) => logger.log('warn', msg, ctx),
  error: (msg: string, ctx?: LogContext) => logger.log('error', msg, ctx),
  debug: (msg: string, ctx?: LogContext) => logger.log('debug', msg, ctx),
};

export default logger;
