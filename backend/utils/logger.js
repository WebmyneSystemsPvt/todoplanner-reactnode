/* eslint-disable no-console */
const winston = require('winston');
const { combine, timestamp, printf, colorize, align } = winston.format;

/**
 * Custom log formatting for Winston.
 *
 * @function logFormat
 * @description
 * Formats log messages with:
 * - Timestamp
 * - Log level
 * - Message
 * - Additional metadata (pretty-printed JSON)
 */
const logFormat = printf(({ level, message, timestamp, ...meta }) => {
  const metaString = Object.keys(meta).length ? `\n${JSON.stringify(meta, null, 2)}` : '';
  return `${timestamp} ${level}: ${message}${metaString}`;
});

/**
 * Winston logger instance configured with:
 *
 * - Colored console output
 * - Timestamped logs
 * - File transports for errors and combined logs
 * - Automatic log file rotation
 * - Custom formatting
 *
 * @constant logger
 * @type {winston.Logger}
 *
 * @example
 * logger.info('Server started');
 * logger.error('Something failed', { error });
 */
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: combine(
    colorize({ all: true }),
    timestamp({
      format: 'YYYY-MM-DD hh:mm:ss.SSS A',
    }),
    align(),
    logFormat
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    new winston.transports.File({
      filename: 'logs/combined.log',
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
  ],
  exitOnError: false,
});

/**
 * Stream interface for Morgan HTTP logger.
 *
 * @property logger.stream
 * @type {Object}
 * @property {Function} write - Writes Morgan logs into Winston at INFO level.
 *
 * @example
 * app.use(morgan('combined', { stream: logger.stream }));
 */
logger.stream = {
  write: message => {
    logger.info(message.trim());
  },
};

/**
 * Overrides native console methods to route logs through Winston.
 *
 * @description
 * Ensures consistent logging format across the entire application.
 *
 * @example
 * console.log('Hello'); // Logged by Winston as info
 */
console.log = (...args) => logger.info(...args);
console.info = (...args) => logger.info(...args);
console.warn = (...args) => logger.warn(...args);
console.error = (...args) => logger.error(...args);
console.debug = (...args) => logger.debug(...args);

module.exports = logger;
