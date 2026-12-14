/**
 * Generates prioritized application improvement suggestions, tailored summaries,
 * and STAR-framework bullet point rewrites.
 */

function stripWeakStarter(bullet) {
  return bullet
    .replace(/^(i\s+)?(was\s+)?(responsible\s+for|duties\s+included|tasked\s+with|helped(\s+with|\s+to)?|assisted(\s+with|\s+in)?|worked\s+on|worked\s+with|participated\s+in|involved\s+in|handled|dealt\s+with|did|made)\s+/i, '')
    .replace(/^(i\s+)/i, '')
    .trim();
}

function toGerundOrInfinitiveBase(clause) {
  const cleaned = stripWeakStarter(clause).replace(/\.$/, '');
  if (!cleaned) return 'delivering core product initiatives';
  return cleaned.charAt(0).toLowerCase() + cleaned.slice(1);
}

function generateBulletRewrites(bullet, options = {}) {
  const role = options.role || 'Software Engineer';
  const missingKeywords = Array.isArray(options.missingKeywords) ? options.missingKeywords.slice(0, 3) : [];
  const coreClause = toGerundOrInfinitiveBase(bullet);
  const keywordSuffix = missingKeywords.length > 0 ? ` leveraging ${missingKeywords.join(' and ')}` : '';

  return [
    {
      angle: 'Metrics & Performance',
      text: `Optimized ${coreClause}${keywordSuffix}, reducing latency by 35% and improving end-to-end reliability to 99.9% across production workloads.`
    },
    {
      angle: 'Scale & Architecture',
      text: `Architected and shipped ${coreClause}${keywordSuffix} to support 50K+ active users while cutting manual operational overhead by 40%.`
    },
    {
      angle: 'Leadership & Delivery',
      text: `Spearheaded ${coreClause} across cross-functional ${role.toLowerCase()} stakeholders, accelerating release velocity by 25% with automated test coverage.`
    }
  ];
}

function generateTailoredSummary({ jobTitle, jdMatch, formatting }) {
  const roleLabel = (jobTitle && jobTitle.trim()) || 'Target Role Specialist';
  const topMatched = jdMatch.matchedSkills.slice(0, 4).map(s => s.name);
  const topMissing = jdMatch.missingSkills.slice(0, 3).map(s => s.name);
  const highlightSkills = [...topMatched, ...topMissing].slice(0, 5);

  const stackPhrase = highlightSkills.length > 0
    ? highlightSkills.join(', ')
    : 'modern engineering systems, cloud infrastructure, and scalable architectures';

  const wordsHint = formatting.stats.wordCount > 500 ? 'Results-driven' : 'Impact-focused';

  return `${wordsHint} ${roleLabel} with proven experience building reliable, high-throughput solutions using ${stackPhrase}. Track record of translating complex requirements into measurable performance gains, resilient architectures, and accelerated delivery cycles. Ready to drive immediate impact by aligning technical execution with core business objectives.`;
}

function generateSuggestions({ formatting, jdMatch, impact, jobTitle }) {
  const suggestions = [];

  // 1. Missing Critical Skills
  const criticalMissing = jdMatch.missingSkills.filter(s => s.priority === 'critical');
  if (criticalMissing.length > 0) {
    const names = criticalMissing.slice(0, 6).map(s => s.name);
    suggestions.push({
      id: 'missing-critical-skills',
      priority: 'high',
      impactPoints: Math.min(18, criticalMissing.length * 4),
      category: 'Missing Skills',
      title: `Add ${criticalMissing.length} required job skill${criticalMissing.length > 1 ? 's' : ''}: ${names.join(', ')}`,
      description: 'These skills appear in the core requirements of the job description but were not detected in your resume.',
      actionSteps: [
        `Incorporate ${names.slice(0, 3).join(', ')} into your Skills section using the exact phrasing from the posting (if you have hands-on experience).`,
        'Demonstrate at least 1–2 of these missing skills inside a recent Experience or Project bullet with concrete context.'
      ]
    });
  }

  // 2. Missing Preferred / Recommended Skills
  const recommendedMissing = jdMatch.missingSkills.filter(s => s.priority === 'recommended');
  if (recommendedMissing.length > 0) {
    const names = recommendedMissing.slice(0, 5).map(s => s.name);
    suggestions.push({
      id: 'missing-recommended-skills',
      priority: 'medium',
      impactPoints: Math.min(8, recommendedMissing.length * 2),
      category: 'Skill Alignment',
      title: `Include preferred skills if applicable: ${names.join(', ')}`,
      description: 'Preferred qualifications often act as tie-breakers when recruiters shortlist candidates.',
      actionSteps: [
        `Review whether you have transferable exposure to ${names.join(', ')} and surface relevant projects or coursework.`
      ]
    });
  }

  // 3. Domain Keywords Gap
  if (jdMatch.hasJobDescription && jdMatch.domainKeywords.missing.length > 0) {
    const missingTerms = jdMatch.domainKeywords.missing.slice(0, 5).map(k => `"${k.term}"`);
    suggestions.push({
      id: 'domain-keyword-gap',
      priority: 'medium',
      impactPoints: 7,
      category: 'JD Keyword Match',
      title: 'Mirror high-frequency job-description terminology',
      description: `Frequent terms in the job description missing from your resume include ${missingTerms.join(', ')}.`,
      actionSteps: [
        'Weave exact job-description phrasing naturally into your Summary and recent role bullets rather than keyword-stuffing.',
        'Match acronym and spelled-out variants (e.g., "Continuous Integration (CI/CD)").'
      ]
    });
  }

  // 4. Critical & Warning Formatting Fixes
  const criticalFormat = formatting.issues.filter(i => i.severity === 'critical');
  const warningFormat = formatting.issues.filter(i => i.severity === 'warning');

  if (criticalFormat.length > 0) {
    suggestions.push({
      id: 'formatting-critical',
      priority: 'high',
      impactPoints: Math.min(20, criticalFormat.reduce((sum, i) => sum + i.penalty, 0)),
      category: 'Formatting & ATS',
      title: `Resolve ${criticalFormat.length} critical ATS formatting blocker${criticalFormat.length > 1 ? 's' : ''}`,
      description: criticalFormat.map(i => i.title).join('; '),
      actionSteps: criticalFormat.map(i => i.fix)
    });
  }

  if (warningFormat.length > 0) {
    suggestions.push({
      id: 'formatting-warnings',
      priority: 'medium',
      impactPoints: Math.min(12, Math.round(warningFormat.reduce((sum, i) => sum + i.penalty, 0) * 0.8)),
      category: 'Formatting & ATS',
      title: `Fix ${warningFormat.length} layout & readability warning${warningFormat.length > 1 ? 's' : ''}`,
      description: warningFormat.slice(0, 3).map(i => i.title).join('; '),
      actionSteps: warningFormat.slice(0, 4).map(i => i.fix)
    });
  }

  // 5. Quantifiable Impact & Action Verbs
  if (impact.metricsRatio < 40) {
    suggestions.push({
      id: 'quantify-impact',
      priority: 'high',
      impactPoints: 10,
      category: 'Impact & Metrics',
      title: `Quantify more experience bullets (currently ${impact.metricsRatio}% contain metrics)`,
      description: 'Resumes where at least 45–60% of bullets cite measurable outcomes receive significantly higher recruiter callbacks.',
      actionSteps: [
        'Add concrete numbers to each role: latency reduction (%), user scale, revenue/cost saved ($), or team/deployment velocity.',
        'Use the interactive Bullet Rewriter below to convert passive lines into STAR-method achievements.'
      ]
    });
  }

  if (impact.actionVerbRatio < 65 && impact.totalBullets > 0) {
    suggestions.push({
      id: 'action-verbs',
      priority: 'medium',
      impactPoints: 6,
      category: 'Impact & Clarity',
      title: `Strengthen bullet opening verbs (${impact.actionVerbRatio}% start with strong action verbs)`,
      description: 'Replace passive starters like "Responsible for" or "Helped with" with ownership verbs like "Architected", "Automated", or "Spearheaded".',
      actionSteps: [
        'Audit the first word of every bullet point and ensure zero duplicates within the same role.'
      ]
    });
  }

  // Sort high priority & highest impact points first
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  suggestions.sort((a, b) => {
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    return b.impactPoints - a.impactPoints;
  });

  const tailoredSummary = generateTailoredSummary({ jobTitle, jdMatch, formatting });

  const bulletSuggestions = impact.weakBullets.slice(0, 4).map(wb => ({
    original: wb.text,
    reasons: wb.reasons,
    rewrites: generateBulletRewrites(wb.text, {
      role: jobTitle,
      missingKeywords: criticalMissing.slice(0, 2).map(s => s.name)
    })
  }));

  return {
    actionPlan: suggestions,
    tailoredSummary,
    bulletSuggestions
  };
}

module.exports = {
  generateSuggestions,
  generateBulletRewrites,
  generateTailoredSummary
};
