type LogLevel = 'log' | 'warn' | 'error' | 'info' | 'debug';

function write(level: LogLevel, args: unknown[]): void {
  if (!__DEV__) return;
  console[level](...args);
}

export const logger = {
  log: (...args: unknown[]) => write('log', args),
  warn: (...args: unknown[]) => write('warn', args),
  error: (...args: unknown[]) => write('error', args),
  info: (...args: unknown[]) => write('info', args),
  debug: (...args: unknown[]) => write('debug', args),
};
