const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const multer = require('multer');

const { extractResumeFromFile } = require('./parsers/resumeParser');
const { analyzeResume } = require('./analyzer/resumeScoreEngine');
const { generateBulletRewrites } = require('./analyzer/suggestionGenerator');
const { SAMPLE_PRESETS } = require('./samples/sampleData');
const analysisStore = require('./storage/analysisStore');

function createApp(options = {}) {
  const app = express();
  const maxUploadMb = parseInt(process.env.MAX_UPLOAD_MB, 10) || 5;
  const storePath = options.storePath; // optional override for isolated tests

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: maxUploadMb * 1024 * 1024
    }
  });

  app.use(cors());
  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true, limit: '5mb' }));

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'ResumeScore API',
      version: '1.0.0',
      uptime: Math.round(process.uptime()),
      timestamp: new Date().toISOString()
    });
  });

  // Sample presets
  app.get('/api/samples', (req, res) => {
    res.json({ presets: SAMPLE_PRESETS });
  });

  // Analyze uploaded resume file OR pasted resume text
  app.post('/api/analyze', (req, res, next) => {
    const contentType = req.headers['content-type'] || '';
    if (contentType.includes('multipart/form-data')) {
      upload.single('resume')(req, res, (err) => {
        if (err) {
          if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ error: `Uploaded file exceeds the ${maxUploadMb}MB size limit.` });
          }
          return res.status(400).json({ error: err.message || 'File upload failed.' });
        }
        next();
      });
    } else {
      next();
    }
  }, async (req, res) => {
    try {
      let resumeText = '';
      let fileMeta = {
        fileName: req.body?.fileName || 'Pasted Resume',
        fileType: 'text',
        fileSize: 0,
        pageCount: null,
        parserWarnings: []
      };

      if (req.file) {
        const extracted = await extractResumeFromFile(req.file);
        resumeText = extracted.text;
        fileMeta = extracted.fileMeta;
      } else if (typeof req.body?.resumeText === 'string') {
        resumeText = req.body.resumeText.trim();
        fileMeta.fileSize = Buffer.byteLength(resumeText, 'utf8');
      }

      if (!resumeText) {
        return res.status(400).json({
          error: 'No readable resume content found. Upload a text-based PDF/DOCX/TXT file or paste your resume text.'
        });
      }

      const jobDescription = typeof req.body?.jobDescription === 'string' ? req.body.jobDescription : '';
      const jobTitle = typeof req.body?.jobTitle === 'string' ? req.body.jobTitle.trim() : '';
      const shouldSave = req.body?.saveToHistory !== 'false' && req.body?.saveToHistory !== false;

      const report = analyzeResume({
        resumeText,
        jobDescription,
        jobTitle,
        fileMeta
      });

      let savedEntry = null;
      if (shouldSave) {
        savedEntry = analysisStore.saveAnalysis(report, storePath);
      }

      res.json({
        id: savedEntry ? savedEntry.id : null,
        ...report
      });
    } catch (err) {
      res.status(400).json({
        error: err.message || 'Failed to analyze resume.'
      });
    }
  });

  // Interactive Bullet Point Rewriter
  app.post('/api/rewrite-bullet', (req, res) => {
    const { bullet, role, missingKeywords } = req.body || {};
    if (!bullet || typeof bullet !== 'string' || !bullet.trim()) {
      return res.status(400).json({ error: 'Please provide a bullet point to rewrite.' });
    }
    const rewrites = generateBulletRewrites(bullet.trim(), {
      role: typeof role === 'string' && role.trim() ? role.trim() : 'Software Engineer',
      missingKeywords: Array.isArray(missingKeywords) ? missingKeywords : []
    });
    res.json({ original: bullet.trim(), rewrites });
  });

  // History endpoints
  app.get('/api/history', (req, res) => {
    const items = analysisStore.listAnalyses(storePath);
    res.json({ analyses: items });
  });

  app.get('/api/history/:id', (req, res) => {
    const item = analysisStore.getAnalysisById(req.params.id, storePath);
    if (!item) {
      return res.status(404).json({ error: 'Analysis record not found.' });
    }
    res.json(item);
  });

  app.delete('/api/history/:id', (req, res) => {
    const removed = analysisStore.deleteAnalysis(req.params.id, storePath);
    if (!removed) {
      return res.status(404).json({ error: 'Analysis record not found.' });
    }
    res.json({ success: true });
  });

  // Serve built React app in production
  const distDir = path.join(__dirname, '..', 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}

module.exports = { createApp };
