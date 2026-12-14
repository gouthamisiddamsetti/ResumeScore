/**
 * Analyzes experience bullets for action verb strength, passive phrasing, and quantifiable metrics.
 */

const STRONG_ACTION_VERBS = new Set([
  'accelerated', 'achieved', 'architected', 'automated', 'boosted', 'built', 'championed',
  'consolidated', 'created', 'decreased', 'delivered', 'designed', 'developed', 'directed',
  'doubled', 'drove', 'eliminated', 'engineered', 'enhanced', 'established', 'executed',
  'expanded', 'expedited', 'facilitated', 'forecasted', 'formed', 'generated', 'grew',
  'hardened', 'headed', 'implemented', 'improved', 'increased', 'initiated', 'innovated',
  'integrated', 'introduced', 'launched', 'led', 'leveraged', 'maximized', 'mentored',
  'migrated', 'minimized', 'modernized', 'negotiated', 'optimized', 'orchestrated',
  'overhauled', 'partnered', 'pioneered', 'planned', 'produced', 'programmed', 'rebuilt',
  'reconciled', 'redesigned', 'reduced', 'refactored', 'remediated', 'resolved', 'revamped',
  'scaled', 'secured', 'shaped', 'shipped', 'simplified', 'solved', 'spearheaded',
  'standardized', 'streamlined', 'strengthened', 'structured', 'surpassed', 'transformed',
  'trimmed', 'tripled', 'unified', 'upgraded', 'validated'
]);

const WEAK_PHRASE_PATTERNS = [
  { pattern: /^(responsible\s+for|duties\s+included|tasked\s+with)\b/i, label: 'Passive responsibility phrasing' },
  { pattern: /^(helped|assisted|worked\s+on|worked\s+with|participated\s+in|involved\s+in)\b/i, label: 'Low-ownership starter verb' },
  { pattern: /^(handled|dealt\s+with|did|made|got|used)\b/i, label: 'Vague generic verb' }
];

const METRIC_REGEX = /(\$?\d[\d,.]*\s?%|\$\s?\d[\d,.]*[kmbKMB]?|\b\d+(\.\d+)?x\b|\b\d[\d,]*\+?\s?(users|customers|requests|req\/s|rps|ms|sec|seconds|minutes|hours|days|engineers|developers|team\s+members|microservices|apis|endpoints|projects|clients|tickets|deployments)\b|\b(reduced|improved|increased|cut|saved|grew|boosted|lowered|accelerated)\b[^.\n]{0,35}\b\d+)/i;

function extractBullets(text) {
  const lines = text.split(/\r?\n/);
  const bullets = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    const match = trimmed.match(/^(?:[•\-*▪▸►◦]|\d+\.)\s+(.+)$/);
    if (match && match[1].trim().length >= 12) {
      bullets.push(match[1].trim());
    }
  }

  return bullets;
}

function analyzeImpact(resumeText) {
  const bullets = extractBullets(resumeText);

  if (bullets.length === 0) {
    // Fallback: inspect sentence-like lines with > 8 words
    const fallbackLines = resumeText
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(l => l.split(/\s+/).length >= 8 && l.length <= 220);

    const hasAnyMetrics = METRIC_REGEX.test(resumeText);
    return {
      score: hasAnyMetrics ? 55 : 35,
      totalBullets: 0,
      strongVerbCount: 0,
      quantifiedCount: hasAnyMetrics ? 1 : 0,
      weakBullets: fallbackLines.slice(0, 3).map(line => ({
        text: line,
        reasons: ['Not formatted as a concise bullet point', 'Missing quantifiable outcome']
      })),
      strongBullets: [],
      metricsRatio: 0,
      actionVerbRatio: 0
    };
  }

  let strongVerbCount = 0;
  let quantifiedCount = 0;
  const weakBullets = [];
  const strongBullets = [];

  for (const bullet of bullets) {
    const firstWord = (bullet.split(/\s+/)[0] || '').toLowerCase().replace(/[^a-z]/g, '');
    const hasStrongVerb = STRONG_ACTION_VERBS.has(firstWord);
    const hasMetric = METRIC_REGEX.test(bullet);
    const weakMatch = WEAK_PHRASE_PATTERNS.find(w => w.pattern.test(bullet));

    if (hasStrongVerb) strongVerbCount += 1;
    if (hasMetric) quantifiedCount += 1;

    const reasons = [];
    if (weakMatch) reasons.push(weakMatch.label);
    else if (!hasStrongVerb) reasons.push(`Starts with "${firstWord || 'weak phrasing'}" instead of an impact verb`);
    if (!hasMetric) reasons.push('No measurable metric (%, $, time, scale)');

    if (reasons.length > 0 && weakBullets.length < 6) {
      weakBullets.push({ text: bullet, reasons });
    } else if (hasStrongVerb && hasMetric && strongBullets.length < 5) {
      strongBullets.push(bullet);
    }
  }

  const totalBullets = bullets.length;
  const actionVerbRatio = Math.round((strongVerbCount / totalBullets) * 100);
  const metricsRatio = Math.round((quantifiedCount / totalBullets) * 100);

  // Target: >=70% strong action verbs, >=45% quantified bullets
  const verbComponent = Math.min(100, Math.round((actionVerbRatio / 75) * 100));
  const metricComponent = Math.min(100, Math.round((metricsRatio / 50) * 100));
  const score = Math.max(0, Math.min(100, Math.round(verbComponent * 0.45 + metricComponent * 0.55)));

  return {
    score,
    totalBullets,
    strongVerbCount,
    quantifiedCount,
    actionVerbRatio,
    metricsRatio,
    weakBullets,
    strongBullets
  };
}

module.exports = {
  analyzeImpact,
  extractBullets,
  STRONG_ACTION_VERBS
};
