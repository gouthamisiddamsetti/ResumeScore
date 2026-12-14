const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DEFAULT_DATA_FILE = path.join(__dirname, '..', '..', 'data', 'analyses.json');
const MAX_HISTORY_ITEMS = 30;

function ensureStoreFile(filePath = DEFAULT_DATA_FILE) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify([], null, 2), 'utf8');
  }
}

function readAll(filePath = DEFAULT_DATA_FILE) {
  ensureStoreFile(filePath);
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAll(items, filePath = DEFAULT_DATA_FILE) {
  ensureStoreFile(filePath);
  fs.writeFileSync(filePath, JSON.stringify(items, null, 2), 'utf8');
}

function saveAnalysis(report, filePath = DEFAULT_DATA_FILE) {
  const items = readAll(filePath);
  const id = crypto.randomUUID ? crypto.randomUUID() : `scan_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  const entry = {
    id,
    createdAt: report.analyzedAt || new Date().toISOString(),
    fileName: report.fileMeta?.fileName || 'Pasted Resume',
    fileType: report.fileMeta?.fileType || 'text',
    jobTitle: report.jobTitle || 'General Audit',
    overallScore: report.overallScore,
    tier: report.tier,
    subScores: report.subScores,
    missingCriticalCount: report.jdMatch?.summary?.missingCriticalCount || 0,
    formattingIssuesCount: report.formatting?.issues?.length || 0,
    report
  };

  items.unshift(entry);
  const trimmed = items.slice(0, MAX_HISTORY_ITEMS);
  writeAll(trimmed, filePath);
  return entry;
}

function listAnalyses(filePath = DEFAULT_DATA_FILE) {
  const items = readAll(filePath);
  return items.map(({ report, ...summary }) => summary);
}

function getAnalysisById(id, filePath = DEFAULT_DATA_FILE) {
  const items = readAll(filePath);
  return items.find(item => item.id === id) || null;
}

function deleteAnalysis(id, filePath = DEFAULT_DATA_FILE) {
  const items = readAll(filePath);
  const filtered = items.filter(item => item.id !== id);
  if (filtered.length === items.length) return false;
  writeAll(filtered, filePath);
  return true;
}

module.exports = {
  saveAnalysis,
  listAnalyses,
  getAnalysisById,
  deleteAnalysis
};
