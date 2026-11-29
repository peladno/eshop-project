import { createLogger, format, transports } from 'winston';
import { env } from '../config/env.js';

const { combine, timestamp, label, printf, errors } = format;

const logLine = printf(({ level, message, label: tag, timestamp: ts, stack }) => {
  return `${String(ts)} [${String(tag)}] ${level}: ${String(stack ?? message)}`;
});

export const logger = createLogger({
  silent: env.isTest,
  level: 'info',
  format: combine(
    errors({ stack: true }),
    label({ label: 'kova-server' }),
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    logLine
  ),
  transports: [new transports.Console()],
});

export default logger;
