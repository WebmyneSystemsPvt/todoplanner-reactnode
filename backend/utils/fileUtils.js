const fs = require('fs');
const { ApiError } = require('./errorHandler');
const logger = require('./logger');

/**
 * Streams a file to the response object and cleans it up afterward.
 *
 * @function streamFile
 * @param {string} filePath - The absolute path of the file to stream.
 * @param {import('express').Response} res - Express response object to write the stream to.
 * @param {Object} options - Streaming configuration options.
 * @param {string} options.contentType - MIME type of the file (e.g., 'application/pdf').
 * @param {string} [options.filename] - Optional filename for downloads (sets Content-Disposition).
 * @param {import('express').NextFunction} next - Express next middleware function.
 *
 * @description
 * - Sets appropriate headers for file type and optional download name.
 * - Streams the file using a read stream.
 * - Handles streaming errors by logging and passing an ApiError to `next()`.
 * - Automatically deletes the file after streaming completes or errors.
 *
 * @example
 * streamFile('/tmp/report.pdf', res, {
 *   contentType: 'application/pdf',
 *   filename: 'report.pdf',
 * }, next);
 */
const streamFile = (filePath, res, options, next) => {
  const { contentType, filename } = options;

  res.setHeader('Content-Type', contentType);
  if (filename) {
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  }

  const fileStream = fs.createReadStream(filePath);

  fileStream.on('error', error => {
    logger.error(`Error streaming file ${filePath}:`, error);
    if (!res.headersSent) {
      next(new ApiError('Error streaming file', 500, 'FILE_STREAM_ERROR'));
    }
    cleanupFile(filePath);
  });

  fileStream.on('end', () => {
    cleanupFile(filePath);
  });

  fileStream.pipe(res);
};

/**
 * Deletes a file from the filesystem if it exists.
 *
 * @function cleanupFile
 * @param {string} filePath - The file path to remove.
 *
 * @description
 * - Checks if the file exists before attempting deletion.
 * - Logs errors if deletion fails.
 *
 * @example
 * cleanupFile('/tmp/temp-file.pdf');
 */
const cleanupFile = filePath => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (error) {
    logger.error(`Error cleaning up file ${filePath}:`, error);
  }
};

module.exports = {
  streamFile,
  cleanupFile,
};
