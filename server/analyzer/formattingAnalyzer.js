/**
 * Formatting, structure, and ATS-parseability analyzer for uploaded resumes.
 */

const SECTION_PATTERNS = [
  { key: 'summary', label: 'Summary / Profile', regex: /^(professional\s+summary|summary|profile|objective|about(\s+me)?|executive\s+summary)\b/i, required: false },
  { key: 'experience', label: 'Work Experience', regex: /^(work\s+experience|professional\s+experience|experience|employment(\s+history)?|career\s+history)\b/i, required: true },
  { key: 'skills', label: 'Skills', regex: /^(technical\s+skills|core\s+competencies|skills(\s*&\s*tools)?|technologies|tech\s+stack)\b/i, required: true },
  { key: 'education', label: 'Education', regex: /^(education|academic\s+background|qualifications|degrees)\b/i, required: true },
  { key: 'projects', label: 'Projects', regex: /^(projects|selected\s+projects|key\s+projects|open\s+source)\b/i, required: false },
  { key: 'certifications', label: 'Certifications', regex: /^(certifications|licenses(\s*&\s*certifications)?|awards|honors)\b/i, required: false }
];

function cleanLine(line) {
  return line.replace(/\s+/g, ' ').trim();
}

function detectSections(lines) {
  const detected = [];
  const seenKeys = new Set();

  lines.forEach((rawLine, index) => {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.length > 55) return;
    // Strip markdown heading prefixes or trailing colons
    const normalized = trimmed.replace(/^#+\s*/, '').replace(/[:\-–—]+$/, '').trim();

    for (const pattern of SECTION_PATTERNS) {
      if (!seenKeys.has(pattern.key) && pattern.regex.test(normalized)) {
        seenKeys.add(pattern.key);
        detected.push({
          key: pattern.key,
          label: pattern.label,
          lineNumber: index + 1,
          rawHeader: trimmed
        });
      }
    }
  });

  return detected;
}

function detectContactInfo(text) {
  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const phoneMatch = text.match(/(\+?\d{1,3}[\s.-]?)?(\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4})/);
  const linkedinMatch = text.match(/(linkedin\.com\/in\/[a-zA-Z0-9_-]+|linkedin)/i);
  const githubOrPortfolioMatch = text.match(/(github\.com\/[a-zA-Z0-9_-]+|gitlab\.com\/[a-zA-Z0-9_-]+|https?:\/\/[^\s)]+\.[a-z]{2,})/i);

  return {
    hasEmail: Boolean(emailMatch),
    email: emailMatch ? emailMatch[0] : null,
    hasPhone: Boolean(phoneMatch),
    phone: phoneMatch ? phoneMatch[0].trim() : null,
    hasLinkedIn: Boolean(linkedinMatch),
    hasPortfolioOrGitHub: Boolean(githubOrPortfolioMatch)
  };
}

function analyzeDateConsistency(text) {
  const monthYearMatches = text.match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}\b/gi) || [];
  const numericMatches = text.match(/\b(0?[1-9]|1[0-2])\/\d{4}\b/g) || [];
  const yearOnlyRanges = text.match(/\b(19|20)\d{2}\s*[-–—]\s*((19|20)\d{2}|Present|Current)\b/gi) || [];

  const formatsUsed = [];
  if (monthYearMatches.length > 0) formatsUsed.push('Month YYYY');
  if (numericMatches.length > 0) formatsUsed.push('MM/YYYY');
  if (yearOnlyRanges.length > 0 && monthYearMatches.length === 0 && numericMatches.length === 0) {
    formatsUsed.push('YYYY–YYYY');
  }

  return {
    formatsUsed,
    totalDateReferences: monthYearMatches.length + numericMatches.length + yearOnlyRanges.length,
    isConsistent: formatsUsed.length <= 1
  };
}

function analyzeFormatting(text, fileMeta = {}) {
  const rawText = typeof text === 'string' ? text : '';
  const lines = rawText.split(/\r?\n/);
  const nonEmptyLines = lines.map(l => l.trim()).filter(Boolean);
  const words = rawText.trim() ? rawText.trim().split(/\s+/) : [];
  const wordCount = words.length;
  const estimatedPages = fileMeta.pageCount || Math.max(1, Math.ceil(wordCount / 475));

  const sections = detectSections(lines);
  const sectionKeys = new Set(sections.map(s => s.key));
  const contact = detectContactInfo(rawText);
  const dateStats = analyzeDateConsistency(rawText);

  const issues = [];
  const passedChecks = [];
  let score = 100;

  const addIssue = (severity, category, title, description, fix, penalty) => {
    issues.push({ severity, category, title, description, fix, penalty });
    score -= penalty;
  };

  const addPassed = (category, title, detail) => {
    passedChecks.push({ category, title, detail });
  };

  // 1. Parseability & File Format checks
  if (fileMeta.parserWarnings && fileMeta.parserWarnings.length > 0) {
    addIssue(
      'warning',
      'File Parsing',
      'Document extraction warnings detected',
      fileMeta.parserWarnings.join(' '),
      'Export as a clean text-based PDF or standard .docx without embedded text boxes.',
      8
    );
  }

  if (wordCount < 80) {
    addIssue(
      'critical',
      'Length & Parseability',
      'Very low extractable text detected',
      `Only ${wordCount} words were extracted. If you uploaded an image-based or Canva PDF, ATS parsers may read it as blank.`,
      'Ensure your resume uses selectable text (not flattened images) and includes 350–850 words of substantive experience.',
      28
    );
  } else if (wordCount < 220) {
    addIssue(
      'warning',
      'Length & Content Depth',
      'Resume is unusually brief',
      `Detected ${wordCount} words. Most competitive resumes range between 350 and 850 words to cover impact and technical depth.`,
      'Expand experience bullets with specific architectures, tools, and measurable results.',
      10
    );
  } else if (wordCount > 1150) {
    addIssue(
      'warning',
      'Length & Conciseness',
      'Resume may be overly verbose',
      `Detected ${wordCount} words (~${estimatedPages} pages). Recruiters spend ~7 seconds on an initial scan.`,
      'Trim older or redundant bullets to keep the resume focused at 1–2 pages (400–850 words).',
      9
    );
  } else {
    addPassed('Length & Readability', 'Optimal resume length', `${wordCount} words (~${estimatedPages} page${estimatedPages > 1 ? 's' : ''}) falls right in the ATS sweet spot.`);
  }

  if (estimatedPages > 2) {
    addIssue(
      'warning',
      'Page Count',
      `Resume spans ${estimatedPages} pages`,
      'Resumes exceeding 2 pages often dilute high-signal achievements for non-academic roles.',
      'Condense formatting margins and prune outdated roles beyond 10 years to fit within 1–2 pages.',
      7
    );
  }

  // 2. Contact Details checks
  if (!contact.hasEmail) {
    addIssue(
      'critical',
      'Contact Header',
      'Missing email address',
      'No valid email address was found in the extracted text.',
      'Place a professional email address in plain text near the top of your resume (outside of header/footer graphics).',
      14
    );
  } else {
    addPassed('Contact Header', 'Valid email detected', `Found ${contact.email}`);
  }

  if (!contact.hasPhone) {
    addIssue(
      'warning',
      'Contact Header',
      'Missing phone number',
      'No recognizable phone number was detected.',
      'Include a standard phone number format (e.g., (555) 123-4567) in your contact header.',
      6
    );
  } else {
    addPassed('Contact Header', 'Phone number detected', `Found ${contact.phone}`);
  }

  if (!contact.hasLinkedIn && !contact.hasPortfolioOrGitHub) {
    addIssue(
      'info',
      'Contact Header',
      'No LinkedIn, GitHub, or portfolio link found',
      'Adding verifiable links improves recruiter confidence and technical screening speed.',
      'Include clickable LinkedIn and GitHub/portfolio URLs in your top contact block.',
      4
    );
  } else {
    addPassed('Contact Header', 'Professional profile links present', 'LinkedIn and/or GitHub/portfolio URL detected.');
  }

  // 3. Standard ATS Sections
  const missingRequiredSections = SECTION_PATTERNS.filter(s => s.required && !sectionKeys.has(s.key));
  if (missingRequiredSections.length > 0) {
    addIssue(
      'critical',
      'Section Structure',
      `Missing standard ATS section${missingRequiredSections.length > 1 ? 's' : ''}: ${missingRequiredSections.map(s => s.label).join(', ')}`,
      'Applicant Tracking Systems rely on predictable section headings to categorize your career timeline and skills.',
      `Add clear, standalone headings such as "${missingRequiredSections.map(s => s.label.toUpperCase()).join('", "')}".`,
      missingRequiredSections.length * 10
    );
  } else {
    addPassed('Section Structure', 'All core ATS sections found', sections.map(s => s.label).join(' • '));
  }

  if (!sectionKeys.has('summary')) {
    addIssue(
      'info',
      'Section Structure',
      'No Professional Summary section detected',
      'A concise 2–3 sentence summary helps recruiters and ATS match your seniority and target role immediately.',
      'Add a tailored "Summary" block at the top highlighting years of experience, core stack, and measurable impact.',
      3
    );
  }

  // 4. Layout, Multi-Column, Table & Special Character Red Flags
  const pipeHeavyLines = nonEmptyLines.filter(l => (l.match(/\|/g) || []).length >= 3);
  const wideGapLines = nonEmptyLines.filter(l => /\S\s{6,}\S/.test(l));
  if (pipeHeavyLines.length >= 2 || wideGapLines.length >= 5) {
    addIssue(
      'warning',
      'ATS Layout',
      'Potential multi-column or table layout detected',
      `Found ${pipeHeavyLines.length} pipe-delimited lines and ${wideGapLines.length} wide whitespace-column lines. Multi-column tables frequently scramble reading order in legacy ATS parsers.`,
      'Use a clean single-column layout and avoid placing experience or skills inside tables or sidebars.',
      10
    );
  } else {
    addPassed('ATS Layout', 'Single-column parseable flow', 'No table grids or multi-column text scrambling patterns detected.');
  }

  // Emojis / decorative Unicode
  const emojiMatches = rawText.match(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu) || [];
  if (emojiMatches.length > 0) {
    addIssue(
      'warning',
      'Character Encoding',
      `Decorative emojis or icon symbols detected (${emojiMatches.length})`,
      'Icons and emojis (e.g., phone/mail glyphs or stars) often render as garbled boxes in ATS software.',
      'Replace icon glyphs with plain text labels like "Email:", "GitHub:", or standard ASCII bullets.',
      6
    );
  }

  // Bullet usage & long dense paragraphs
  const bulletLines = nonEmptyLines.filter(l => /^([•\-*▪▸►◦]|\d+\.)\s+/.test(l));
  const longParagraphs = nonEmptyLines.filter(l => !/^([•\-*▪▸►◦]|\d+\.)\s+/.test(l) && l.split(/\s+/).length > 48);

  if (bulletLines.length < 4 && wordCount > 200) {
    addIssue(
      'warning',
      'Scannability',
      'Few bullet points detected',
      `Only ${bulletLines.length} bulleted lines were found. Dense prose blocks reduce recruiter readability and ATS bullet parsing.`,
      'Break role responsibilities into concise, action-led bullet points (3–5 bullets per role).',
      9
    );
  } else if (bulletLines.length >= 4) {
    addPassed('Scannability', 'Structured bullet formatting', `Detected ${bulletLines.length} formatted bullet points.`);
  }

  if (longParagraphs.length > 0) {
    addIssue(
      'warning',
      'Scannability',
      `${longParagraphs.length} dense text block${longParagraphs.length > 1 ? 's' : ''} (>48 words)`,
      'Long uninterrupted paragraphs slow down human review and obscure key metrics.',
      'Split dense paragraphs into crisp 1–2 line bullet points capped around 20–30 words each.',
      6
    );
  }

  // Date consistency
  if (!dateStats.isConsistent) {
    addIssue(
      'warning',
      'Timeline Consistency',
      'Inconsistent date formats detected',
      `Mixed date formats found (${dateStats.formatsUsed.join(' vs. ')}).`,
      'Standardize all employment and education dates to one consistent format such as "Jan 2023 – Present" or "01/2023 – Present".',
      5
    );
  } else if (dateStats.totalDateReferences > 0) {
    addPassed('Timeline Consistency', 'Consistent date formatting', `Uses consistent ${dateStats.formatsUsed[0] || 'date'} notation.`);
  } else if (wordCount > 150) {
    addIssue(
      'warning',
      'Timeline Consistency',
      'No employment or graduation dates detected',
      'ATS calculators rely on date ranges to compute total years of experience.',
      'Include clear "Month YYYY – Month YYYY" date ranges next to every role and degree.',
      8
    );
  }

  // First-person pronouns check
  const pronounMatches = rawText.match(/\b(I|me|my|mine|myself)\b/g) || [];
  if (pronounMatches.length >= 3) {
    addIssue(
      'info',
      'Tone & Style',
      `First-person pronouns detected (${pronounMatches.length} occurrences)`,
      'Standard resume convention omits "I", "my", and "me" in favor of implied-subject action verbs.',
      'Start bullets directly with strong past/present action verbs (e.g., "Architected..." instead of "I architected...").',
      4
    );
  }

  // Long lines / ALL CAPS check
  const allCapsLines = nonEmptyLines.filter(l => l.length > 35 && l === l.toUpperCase() && /[A-Z]{5,}/.test(l));
  if (allCapsLines.length >= 2) {
    addIssue(
      'info',
      'Typography',
      'Excessive ALL-CAPS body lines detected',
      'Large blocks of uppercase text reduce reading speed and can confuse section boundary heuristics.',
      'Reserve uppercase styling only for short section headers and keep descriptions in sentence case.',
      3
    );
  }

  const clampedScore = Math.max(0, Math.min(100, Math.round(score)));

  return {
    score: clampedScore,
    stats: {
      wordCount,
      lineCount: nonEmptyLines.length,
      bulletCount: bulletLines.length,
      estimatedPages,
      sectionsFound: sections,
      contact,
      dateStats
    },
    issues,
    passedChecks
  };
}

module.exports = {
  analyzeFormatting,
  detectSections,
  detectContactInfo,
  cleanLine
};
