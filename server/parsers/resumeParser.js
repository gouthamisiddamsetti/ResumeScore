const path = require('path');
const mammoth = require('mammoth');
// Import internal parser directly to avoid pdf-parse's index.js test-file quirk
const pdfParse = require('pdf-parse/lib/pdf-parse.js');

const SUPPORTED_EXTENSIONS = new Set(['.pdf', '.docx', '.txt', '.md']);

/**
 * Extract plain text and file metadata from an uploaded resume buffer.
 */
async function extractResumeFromFile(file) {
  if (!file || !file.buffer) {
    throw new Error('No uploaded file buffer provided.');
  }

  const originalName = file.originalname || 'resume.txt';
  const ext = path.extname(originalName).toLowerCase();

  if (!SUPPORTED_EXTENSIONS.has(ext)) {
    throw new Error(`Unsupported file type "${ext || 'unknown'}". Please upload a .pdf, .docx, .txt, or .md file.`);
  }

  const fileMeta = {
    fileName: originalName,
    fileType: ext.replace('.', ''),
    fileSize: file.size || file.buffer.length,
    pageCount: null,
    parserWarnings: []
  };

  if (ext === '.pdf') {
    try {
      const parsed = await pdfParse(file.buffer);
      const text = (parsed.text || '').trim();
      fileMeta.pageCount = parsed.numpages || 1;
      if (!text) {
        fileMeta.parserWarnings.push('PDF appears to contain scanned images or non-selectable text.');
      }
      return { text, fileMeta };
    } catch (err) {
      throw new Error(`Could not parse PDF file: ${err.message}`);
    }
  }

  if (ext === '.docx') {
    try {
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      const text = (result.value || '').trim();
      if (Array.isArray(result.messages) && result.messages.length > 0) {
        fileMeta.parserWarnings.push(
          ...result.messages.map(m => m.message).filter(Boolean).slice(0, 3)
        );
      }
      return { text, fileMeta };
    } catch (err) {
      throw new Error(`Could not parse DOCX file: ${err.message}`);
    }
  }

  // Plain text / Markdown
  const text = file.buffer.toString('utf8').trim();
  return { text, fileMeta };
}

module.exports = {
  extractResumeFromFile,
  SUPPORTED_EXTENSIONS
};
