const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const { ApiError } = require('./errorHandler');
const logger = require('./logger');

/**
 * Generates a PDF file for Todo items.
 *
 * @async
 * @function generateTodoPdf
 * @param {Object|Array|null} data - Todo data or metadata.
 * @param {Array} [data.todos] - List of todo items.
 * @param {Object} [data.meta] - Metadata such as date range.
 * @param {string} [data.meta.startDate] - Start date for report.
 * @param {string} [data.meta.endDate] - End date for report.
 * @param {string|null} [outputPath=null] - Optional custom output path.
 *
 * @returns {Promise<string>} - Resolves to the file path of the generated PDF.
 *
 * @throws {ApiError} - Throws when PDF creation fails or filesystem operations fail.
 *
 * @description
 * This function:
 * - Creates a PDF report for todos
 * - Generates header, title, table & summary
 * - Automatically creates a `/temp` folder
 * - Writes the PDF to disk and returns the path
 *
 * @example
 * const filePath = await generateTodoPdf({ todos, meta });
 * res.download(filePath);
 */
const generateTodoPdf = async (data, outputPath = null) => {
  let todos = [];
  let meta = {};
  let tempDir;

  if (data === null) {
    meta = { isEmpty: true };
  } else if (Array.isArray(data)) {
    todos = data;
  } else if (data && typeof data === 'object') {
    if (data.todos) {
      todos = data.todos;
      meta = data.meta || {};
    } else {
      todos = [data];
    }
  }

  try {
    const doc = new PDFDocument({
      margin: 50,
      size: 'A4',
      info: {
        Title: 'Todo Report',
        Author: 'Todo App',
        Subject: 'Todo Items Report',
      },
    });

    const fileName = `todos_report_${Date.now()}.pdf`;
    const filePath = outputPath || path.join(__dirname, '..', 'temp', fileName);

    tempDir = path.join(__dirname, '..', 'temp');
    try {
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
        logger.info(`Created temp directory at: ${tempDir}`);
      }
    } catch (error) {
      logger.error('Failed to create temp directory', { error: error.message, tempDir });
      throw new ApiError('Failed to create temporary directory for PDF generation', 500);
    }

    const writeStream = fs.createWriteStream(filePath);
    doc.pipe(writeStream);

    const colors = {
      primary: '#2c3e50',
      secondary: '#34495e',
      accent: '#3498db',
      success: '#27ae60',
      warning: '#f39c12',
      danger: '#e74c3c',
      light: '#ecf0f1',
      border: '#bdc3c7',
      text: '#666',
    };

    addHeader(doc, colors);
    addReportTitle(doc, meta, colors);

    if (meta.isEmpty) {
      doc
        .fontSize(14)
        .fillColor(colors.text)
        .text('No todos available for the selected date range', {
          align: 'center',
          width: doc.page.width - 100,
          lineGap: 20,
        });
    } else {
      await addTodosTable(doc, todos, colors);
      addSummarySection(doc, todos, colors);
    }

    doc.end();

    await new Promise((resolve, reject) => {
      writeStream.on('finish', () => {
        logger.debug(`Successfully generated PDF: ${path.basename(filePath)}`);
        resolve();
      });
      writeStream.on('error', error => {
        logger.error('Error writing PDF to file', {
          filePath: path.basename(filePath),
          error: error.message,
        });
        reject(error);
      });
    });

    return filePath;
  } catch (error) {
    const errorContext = {
      error: error.message,
      stack: error.stack,
      inputData: {
        todosCount: todos ? todos.length : 0,
        hasMeta: !!meta,
        outputPath: outputPath || 'default',
        tempDir: tempDir || 'not_initialized',
        tempDirExists: tempDir ? fs.existsSync(tempDir) : false,
      },
    };
    logger.error('Error generating PDF', errorContext);

    if (error instanceof ApiError) throw error;
    throw new ApiError(`Failed to generate PDF: ${error.message}`, 500);
  }
};

/**
 * Draws the header section on the PDF.
 *
 * @function addHeader
 * @param {PDFKit.PDFDocument} doc - PDFKit document instance.
 * @param {Object} colors - Color palette.
 *
 * @description
 * Creates a styled header with:
 * - Application name
 * - Tagline
 * - Background styling
 */
function addHeader(doc, colors) {
  doc.rect(0, 0, doc.page.width, 80).fill(colors.primary);

  doc
    .fillColor('#ffffff')
    .fontSize(24)
    .font('Helvetica-Bold')
    .text('TODO PLANNER', 50, 30, { align: 'left' });

  doc
    .fillColor(colors.light)
    .fontSize(10)
    .font('Helvetica')
    .text('Your Personal Task Management System', 50, 60);

  doc.y = 100;
}

/**
 * Adds the main title & metadata section.
 *
 * @function addReportTitle
 * @param {PDFKit.PDFDocument} doc
 * @param {Object} meta - Metadata containing date range.
 * @param {Object} colors
 */
function addReportTitle(doc, meta, colors) {
  doc
    .fillColor(colors.secondary)
    .fontSize(20)
    .font('Helvetica-Bold')
    .text('TODO REPORT', { align: 'center', underline: false })
    .moveDown(0.5);

  if (meta.startDate && meta.endDate) {
    doc
      .fillColor(colors.secondary)
      .fontSize(12)
      .font('Helvetica')
      .text(
        `Period: ${new Date(meta.startDate).toLocaleDateString()} - ${new Date(
          meta.endDate
        ).toLocaleDateString()}`,
        { align: 'center' }
      );
  }

  doc
    .fillColor('#666')
    .fontSize(10)
    .text(`Report Generated: ${new Date().toLocaleDateString()}`, { align: 'center' })
    .moveDown(1.5);
}

/**
 * Renders the todos table.
 *
 * @async
 * @function addTodosTable
 * @param {PDFKit.PDFDocument} doc
 * @param {Array} todos - List of todo objects
 * @param {Object} colors
 *
 * @description
 * - Creates table headers
 * - Loops through todos to render each row
 * - Handles pagination
 * - Applies alternating row colors and borders
 */
async function addTodosTable(doc, todos, colors) {
  if (todos.length === 0) {
    doc
      .fillColor(colors.secondary)
      .fontSize(14)
      .text('No todos found for the selected criteria.', { align: 'center' });
    return;
  }

  const tableTop = doc.y;
  const rowHeight = 20;
  const headerHeight = 25;
  const cellPadding = 5;
  const textVerticalOffset = rowHeight / 2 - 2;
  const margin = 50;
  const pageWidth = doc.page.width - margin * 2;

  const columns = {
    number: 40,
    title: 200,
    status: 80,
    created: 100,
    updated: 100,
  };

  doc.fillColor(colors.accent).rect(margin, tableTop, pageWidth, headerHeight).fill();

  doc.fillColor('#ffffff').fontSize(10).font('Helvetica-Bold');

  let x = margin;
  doc.text('#', x + cellPadding, tableTop + headerHeight / 2 - 3, { lineBreak: false });
  x += columns.number;
  doc.text('TITLE', x + cellPadding, tableTop + headerHeight / 2 - 3, { lineBreak: false });
  x += columns.title;
  doc.text('STATUS', x + cellPadding, tableTop + headerHeight / 2 - 3, { lineBreak: false });
  x += columns.status;
  doc.text('CREATED', x + cellPadding, tableTop + headerHeight / 2 - 3, { lineBreak: false });
  x += columns.created;
  doc.text('UPDATED', x + cellPadding, tableTop + headerHeight / 2 - 3, { lineBreak: false });

  doc.y = tableTop + headerHeight;

  todos.forEach((todo, index) => {
    if (doc.y + rowHeight > doc.page.height - 100) {
      doc.addPage();
      addHeader(doc, colors);
      doc.y = 100;
    }

    const rowY = doc.y;

    if (index % 2 === 0) {
      doc.fillColor(colors.light).rect(margin, rowY, pageWidth, rowHeight).fill();
    }

    doc.strokeColor(colors.border).lineWidth(0.5).rect(margin, rowY, pageWidth, rowHeight).stroke();

    doc.fillColor(colors.secondary).fontSize(9).font('Helvetica');

    let x = margin;
    const textY = rowY + textVerticalOffset;

    // Number
    doc.text((index + 1).toString(), x + cellPadding, textY, { lineBreak: false });
    x += columns.number;

    const title =
      todo.title && todo.title.length > 40
        ? todo.title.substring(0, 37) + '...'
        : todo.title || 'Untitled';
    doc.text(title, x + cellPadding, textY, {
      lineBreak: false,
      width: columns.title - cellPadding * 2,
    });
    x += columns.title;

    const statusConfig = {
      todo: { text: 'To Do', color: colors.warning },
      in_progress: { text: 'In Progress', color: colors.accent },
      completed: { text: 'Completed', color: colors.success },
    };

    const status = statusConfig[todo.status] || statusConfig.todo;
    doc.fillColor(status.color).text(status.text, x + cellPadding, textY, { lineBreak: false });
    x += columns.status;

    const createdDate = todo.createdAt ? new Date(todo.createdAt).toLocaleDateString() : 'N/A';
    doc.fillColor(colors.secondary).text(createdDate, x + cellPadding, textY, { lineBreak: false });
    x += columns.created;

    const updatedDate = todo.updatedAt ? new Date(todo.updatedAt).toLocaleDateString() : 'N/A';
    doc.text(updatedDate, x + cellPadding, textY, { lineBreak: false });

    doc.y = rowY + rowHeight;
  });

  doc.moveDown(1);
}

/**
 * Adds summary/statistics section at the end of the PDF.
 *
 * @function addSummarySection
 * @param {PDFKit.PDFDocument} doc
 * @param {Array} todos - List of todo objects
 * @param {Object} colors
 *
 * @description
 * Displays:
 * - Total tasks
 * - Completed / In progress / To-do counts
 * - Completion rate percentage
 */
function addSummarySection(doc, todos, colors) {
  const summaryTop = doc.y;

  doc
    .fillColor(colors.light)
    .rect(50, summaryTop, doc.page.width - 100, 60)
    .fill();

  doc
    .strokeColor(colors.border)
    .rect(50, summaryTop, doc.page.width - 100, 60)
    .stroke();

  const total = todos.length;
  const completed = todos.filter(todo => todo.status === 'completed').length;
  const inProgress = todos.filter(todo => todo.status === 'in_progress').length;
  const todoCount = todos.filter(todo => todo.status === 'todo').length;
  const completionRate = total > 0 ? ((completed / total) * 100).toFixed(1) : 0;

  doc
    .fillColor(colors.secondary)
    .fontSize(12)
    .font('Helvetica-Bold')
    .text('SUMMARY', 60, summaryTop + 10);

  doc.fontSize(9).font('Helvetica');

  doc.text(`Total Tasks: ${total}`, 60, summaryTop + 25);
  doc.text(`Completed: ${completed}`, 60, summaryTop + 38);

  doc.text(`In Progress: ${inProgress}`, 180, summaryTop + 25);
  doc.text(`To Do: ${todoCount}`, 180, summaryTop + 38);

  doc.text(`Completion Rate: ${completionRate}%`, 300, summaryTop + 25);

  doc.y = summaryTop + 70;
}

/**
 * Deletes a generated PDF file.
 *
 * @function deletePdf
 * @param {string} filePath - Absolute path of PDF file to remove.
 *
 * @description
 * - Checks if file exists
 * - Deletes it safely
 * - Logs results
 *
 * @example
 * deletePdf('/temp/report_123.pdf');
 */
const deletePdf = filePath => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      logger.debug(`Deleted temporary PDF file: ${path.basename(filePath)}`);
    }
  } catch (error) {
    logger.error('Error deleting temporary PDF file', {
      filePath: path.basename(filePath),
      error: error.message,
    });
  }
};

module.exports = {
  generateTodoPdf,
  deletePdf,
};
