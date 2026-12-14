/**
 * Job Description keyword & missing-skills matching engine.
 */

const { extractSkillsFromText } = require('./skillsTaxonomy');

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'else', 'when', 'while', 'with',
  'without', 'to', 'from', 'in', 'on', 'at', 'by', 'for', 'of', 'as', 'is', 'are', 'was',
  'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
  'should', 'could', 'can', 'may', 'might', 'must', 'we', 'you', 'your', 'our', 'their',
  'they', 'this', 'that', 'these', 'those', 'it', 'its', 'who', 'which', 'what', 'where',
  'how', 'all', 'any', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no',
  'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just', 'about', 'into', 'over',
  'after', 'before', 'between', 'through', 'during', 'above', 'below', 'up', 'down', 'out',
  'off', 'under', 'again', 'further', 'here', 'there', 'also', 'well', 'work', 'working',
  'role', 'team', 'company', 'experience', 'years', 'year', 'ability', 'strong', 'skills',
  'skill', 'knowledge', 'understanding', 'including', 'looking', 'join', 'build', 'building',
  'help', 'using', 'used', 'across', 'within', 'new', 'high', 'great', 'good', 'best',
  'position', 'candidate', 'requirements', 'responsibilities', 'preferred', 'required', 'plus',
  'bonus', 'nice', 'equal', 'opportunity', 'employer', 'benefits', 'salary', 'remote', 'hybrid',
  'full', 'time', 'part', 'degree', 'bachelor', 'master', 'equivalent', 'etc', 'eg', 'ie'
]);

/**
 * Split JD into required vs preferred sections heuristically to prioritize missing skills.
 */
function splitJobDescriptionSections(jdText) {
  const lines = jdText.split(/\r?\n/);
  const requiredLines = [];
  const preferredLines = [];
  let mode = 'required';

  const preferredMarker = /\b(preferred|nice\s+to\s+have|bonus\s+(points|skills)?|desired|optional|plus)\b/i;
  const requiredMarker = /\b(required|requirements|minimum\s+qualifications|must\s+have|what\s+you('ll)?\s+bring|qualifications)\b/i;

  for (const line of lines) {
    if (preferredMarker.test(line) && line.length < 80) {
      mode = 'preferred';
    } else if (requiredMarker.test(line) && line.length < 80) {
      mode = 'required';
    }

    if (mode === 'preferred') {
      preferredLines.push(line);
    } else {
      requiredLines.push(line);
    }
  }

  return {
    requiredText: requiredLines.join('\n'),
    preferredText: preferredLines.join('\n')
  };
}

/**
 * Extract meaningful domain keywords (beyond the structured skill taxonomy) from the JD.
 */
function extractDomainKeywords(jdText, knownSkillNamesLower) {
  if (!jdText || !jdText.trim()) return [];

  const tokens = jdText
    .toLowerCase()
    .replace(/[^a-z0-9+#.\-/ ]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const freq = new Map();

  for (const token of tokens) {
    const clean = token.replace(/^[.\-/]+|[.\-/]+$/g, '');
    if (
      clean.length < 3 ||
      /^\d+$/.test(clean) ||
      STOP_WORDS.has(clean) ||
      knownSkillNamesLower.has(clean)
    ) {
      continue;
    }
    freq.set(clean, (freq.get(clean) || 0) + 1);
  }

  // Also capture high-value bigrams
  for (let i = 0; i < tokens.length - 1; i++) {
    const w1 = tokens[i].replace(/^[.\-/]+|[.\-/]+$/g, '');
    const w2 = tokens[i + 1].replace(/^[.\-/]+|[.\-/]+$/g, '');
    if (
      w1.length >= 3 &&
      w2.length >= 3 &&
      !STOP_WORDS.has(w1) &&
      !STOP_WORDS.has(w2) &&
      !/^\d+$/.test(w1) &&
      !/^\d+$/.test(w2)
    ) {
      const bigram = `${w1} ${w2}`;
      if (!knownSkillNamesLower.has(bigram)) {
        freq.set(bigram, (freq.get(bigram) || 0) + 1);
      }
    }
  }

  return Array.from(freq.entries())
    .filter(([, count]) => count >= 2 || jdText.length < 500)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 18)
    .map(([term, jdCount]) => ({ term, jdCount }));
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function countPhraseOccurrences(textLower, phrase) {
  const regex = new RegExp(`(^|[^a-z0-9])${escapeRegExp(phrase)}(?=$|[^a-z0-9])`, 'g');
  const matches = textLower.match(regex);
  return matches ? matches.length : 0;
}

function matchJobDescription(resumeText, jobDescription) {
  const resumeSkills = extractSkillsFromText(resumeText);
  const resumeSkillMap = new Map(resumeSkills.map(s => [s.name, s]));

  // If no JD provided, perform standalone resume skills audit
  if (!jobDescription || !jobDescription.trim()) {
    const skillDepthScore = Math.min(100, Math.round((resumeSkills.length / 12) * 100));
    return {
      hasJobDescription: false,
      keywordMatchScore: skillDepthScore,
      skillsCoverageScore: skillDepthScore,
      matchedSkills: resumeSkills.map(s => ({
        name: s.name,
        category: s.category,
        resumeCount: s.count,
        jdCount: 0,
        priority: 'detected'
      })),
      missingSkills: [],
      bonusSkills: resumeSkills,
      domainKeywords: { matched: [], missing: [] },
      summary: {
        totalJdSkills: 0,
        matchedCount: resumeSkills.length,
        missingCriticalCount: 0,
        missingRecommendedCount: 0,
        coveragePercent: null
      }
    };
  }

  const { requiredText, preferredText } = splitJobDescriptionSections(jobDescription);
  const jdAllSkills = extractSkillsFromText(jobDescription);
  const jdRequiredNames = new Set(extractSkillsFromText(requiredText).map(s => s.name));
  const jdPreferredNames = new Set(extractSkillsFromText(preferredText).map(s => s.name));

  const matchedSkills = [];
  const missingSkills = [];

  for (const jdSkill of jdAllSkills) {
    const isRequired = jdRequiredNames.has(jdSkill.name) || !jdPreferredNames.has(jdSkill.name);
    const priority = isRequired ? 'critical' : 'recommended';
    const inResume = resumeSkillMap.get(jdSkill.name);

    if (inResume) {
      matchedSkills.push({
        name: jdSkill.name,
        category: jdSkill.category,
        resumeCount: inResume.count,
        jdCount: jdSkill.count,
        priority
      });
    } else {
      missingSkills.push({
        name: jdSkill.name,
        category: jdSkill.category,
        jdCount: jdSkill.count,
        priority
      });
    }
  }

  // Sort missing: critical first, then highest JD frequency
  missingSkills.sort((a, b) => {
    if (a.priority !== b.priority) return a.priority === 'critical' ? -1 : 1;
    return b.jdCount - a.jdCount;
  });

  const jdSkillNames = new Set(jdAllSkills.map(s => s.name));
  const bonusSkills = resumeSkills.filter(s => !jdSkillNames.has(s.name));

  // Extract additional domain keywords beyond the skills taxonomy
  const knownAliases = new Set();
  for (const s of [...jdAllSkills, ...resumeSkills]) {
    knownAliases.add(s.name.toLowerCase());
    (s.matchedAs || []).forEach(a => knownAliases.add(a.toLowerCase()));
  }

  const domainCandidates = extractDomainKeywords(jobDescription, knownAliases);
  const resumeLower = resumeText.toLowerCase();
  const matchedDomain = [];
  const missingDomain = [];

  for (const item of domainCandidates) {
    const resumeCount = countPhraseOccurrences(resumeLower, item.term);
    if (resumeCount > 0) {
      matchedDomain.push({ term: item.term, jdCount: item.jdCount, resumeCount });
    } else {
      missingDomain.push({ term: item.term, jdCount: item.jdCount, resumeCount: 0 });
    }
  }

  // Compute weighted skills coverage score
  let totalWeight = 0;
  let matchedWeight = 0;

  for (const s of matchedSkills) {
    const w = s.priority === 'critical' ? 2 : 1;
    totalWeight += w;
    matchedWeight += w;
  }
  for (const s of missingSkills) {
    const w = s.priority === 'critical' ? 2 : 1;
    totalWeight += w;
  }

  const skillsCoverageScore = totalWeight > 0
    ? Math.round((matchedWeight / totalWeight) * 100)
    : 80;

  // Compute overall keyword match score combining structured skills (75%) + domain phrases (25%)
  const domainTotal = matchedDomain.length + missingDomain.length;
  const domainRatio = domainTotal > 0 ? (matchedDomain.length / domainTotal) * 100 : skillsCoverageScore;
  const keywordMatchScore = Math.round(skillsCoverageScore * 0.78 + domainRatio * 0.22);

  const missingCriticalCount = missingSkills.filter(s => s.priority === 'critical').length;
  const missingRecommendedCount = missingSkills.filter(s => s.priority === 'recommended').length;

  return {
    hasJobDescription: true,
    keywordMatchScore: Math.max(0, Math.min(100, keywordMatchScore)),
    skillsCoverageScore: Math.max(0, Math.min(100, skillsCoverageScore)),
    matchedSkills,
    missingSkills,
    bonusSkills,
    domainKeywords: {
      matched: matchedDomain,
      missing: missingDomain.slice(0, 10)
    },
    summary: {
      totalJdSkills: jdAllSkills.length,
      matchedCount: matchedSkills.length,
      missingCriticalCount,
      missingRecommendedCount,
      coveragePercent: jdAllSkills.length > 0 ? Math.round((matchedSkills.length / jdAllSkills.length) * 100) : 100
    }
  };
}

module.exports = {
  matchJobDescription,
  splitJobDescriptionSections
};
