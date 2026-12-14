/**
 * Master ResumeScore orchestration engine.
 * Combines formatting/ATS audit, JD keyword & missing-skills match,
 * impact/bullet quality, and prioritized application suggestions.
 */

const { analyzeFormatting } = require('./formattingAnalyzer');
const { matchJobDescription } = require('./jdMatcher');
const { analyzeImpact } = require('./impactAnalyzer');
const { generateSuggestions } = require('./suggestionGenerator');

function classifyTier(overallScore) {
  if (overallScore >= 85) {
    return {
      label: 'ATS Ready',
      tone: 'excellent',
      summary: 'Strong alignment with target requirements, solid formatting, and clear impact signals.'
    };
  }
  if (overallScore >= 70) {
    return {
      label: 'Competitive Match',
      tone: 'good',
      summary: 'Good foundation. Closing a few missing skills and polishing metrics will boost shortlist odds.'
    };
  }
  if (overallScore >= 52) {
    return {
      label: 'Needs Tailoring',
      tone: 'fair',
      summary: 'Noticeable skill gaps, formatting warnings, or unquantified bullets are holding this application back.'
    };
  }
  return {
    label: 'High Risk',
    tone: 'poor',
    summary: 'Critical formatting blockers or major job-description skill mismatches detected. Revise before applying.'
  };
}

function analyzeResume({ resumeText, jobDescription = '', jobTitle = '', fileMeta = {} }) {
  const formatting = analyzeFormatting(resumeText, fileMeta);
  const jdMatch = matchJobDescription(resumeText, jobDescription);
  const impact = analyzeImpact(resumeText);

  // Weighted overall score:
  // With JD: 40% Keyword & Skills Match, 30% Formatting & ATS, 30% Impact & Bullets
  // Without JD: 25% Standalone Skill Depth, 40% Formatting & ATS, 35% Impact & Bullets
  const overallScore = jdMatch.hasJobDescription
    ? Math.round(
        jdMatch.keywordMatchScore * 0.40 +
        formatting.score * 0.30 +
        impact.score * 0.30
      )
    : Math.round(
        jdMatch.keywordMatchScore * 0.25 +
        formatting.score * 0.40 +
        impact.score * 0.35
      );

  const clampedOverall = Math.max(0, Math.min(100, overallScore));
  const tier = classifyTier(clampedOverall);
  const suggestions = generateSuggestions({ formatting, jdMatch, impact, jobTitle });

  return {
    overallScore: clampedOverall,
    tier,
    fileMeta: {
      fileName: fileMeta.fileName || 'Pasted Resume',
      fileType: fileMeta.fileType || 'text',
      fileSize: fileMeta.fileSize || Buffer.byteLength(resumeText, 'utf8'),
      pageCount: formatting.stats.estimatedPages
    },
    jobTitle: jobTitle || (jdMatch.hasJobDescription ? 'Target Position' : 'General Resume Audit'),
    hasJobDescription: jdMatch.hasJobDescription,
    subScores: {
      keywordMatch: jdMatch.keywordMatchScore,
      skillsCoverage: jdMatch.skillsCoverageScore,
      formatting: formatting.score,
      impact: impact.score
    },
    formatting,
    jdMatch,
    impact,
    suggestions,
    extractedText: resumeText,
    analyzedAt: new Date().toISOString()
  };
}

module.exports = {
  analyzeResume,
  classifyTier
};
