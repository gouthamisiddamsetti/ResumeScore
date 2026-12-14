/**
 * Client-side report export helpers (Markdown & JSON).
 */

function downloadBlob(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportReportAsJson(report) {
  const safeName = (report.fileMeta?.fileName || 'resume').replace(/[^a-z0-9_-]/gi, '_');
  downloadBlob(
    JSON.stringify(report, null, 2),
    `resumescore-${safeName}.json`,
    'application/json'
  );
}

export function exportReportAsMarkdown(report) {
  const lines = [
    `# ResumeScore Quality Report`,
    `- **File:** ${report.fileMeta?.fileName || 'Pasted Resume'}`,
    `- **Target Role:** ${report.jobTitle || 'General Audit'}`,
    `- **Overall Score:** ${report.overallScore}/100 (${report.tier?.label || ''})`,
    `- **Analyzed:** ${new Date(report.analyzedAt).toLocaleString()}`,
    ``,
    `## Sub-Scores`,
    `- Keyword Match: ${report.subScores?.keywordMatch ?? 0}/100`,
    `- Skills Coverage: ${report.subScores?.skillsCoverage ?? 0}/100`,
    `- Formatting & ATS: ${report.subScores?.formatting ?? 0}/100`,
    `- Impact & Bullets: ${report.subScores?.impact ?? 0}/100`,
    ``
  ];

  if (report.jdMatch?.missingSkills?.length) {
    lines.push(`## Missing Skills`);
    report.jdMatch.missingSkills.forEach(s => {
      lines.push(`- [${s.priority.toUpperCase()}] **${s.name}** (${s.category})`);
    });
    lines.push('');
  }

  if (report.formatting?.issues?.length) {
    lines.push(`## Formatting Issues`);
    report.formatting.issues.forEach(i => {
      lines.push(`- [${i.severity.toUpperCase()}] **${i.title}** — ${i.description} *Fix:* ${i.fix}`);
    });
    lines.push('');
  }

  if (report.suggestions?.actionPlan?.length) {
    lines.push(`## Prioritized Improvement Suggestions`);
    report.suggestions.actionPlan.forEach((s, idx) => {
      lines.push(`${idx + 1}. **${s.title}** (+${s.impactPoints} pts est.)`);
      lines.push(`   ${s.description}`);
      s.actionSteps.forEach(step => lines.push(`   - ${step}`));
    });
    lines.push('');
  }

  if (report.suggestions?.tailoredSummary) {
    lines.push(`## Suggested Professional Summary`);
    lines.push(`> ${report.suggestions.tailoredSummary}`);
  }

  const safeName = (report.fileMeta?.fileName || 'resume').replace(/[^a-z0-9_-]/gi, '_');
  downloadBlob(lines.join('\n'), `resumescore-${safeName}.md`, 'text/markdown;charset=utf-8');
}
