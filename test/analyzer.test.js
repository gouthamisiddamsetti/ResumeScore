const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const { extractSkillsFromText } = require('../server/analyzer/skillsTaxonomy');
const { analyzeFormatting } = require('../server/analyzer/formattingAnalyzer');
const { matchJobDescription } = require('../server/analyzer/jdMatcher');
const { analyzeImpact } = require('../server/analyzer/impactAnalyzer');
const { analyzeResume } = require('../server/analyzer/resumeScoreEngine');

describe('Skills Taxonomy', () => {
  it('normalizes aliases to canonical skills', () => {
    const skills = extractSkillsFromText('Built microservices in TS, NodeJS, Postgres, and K8s with CI/CD.');
    const names = skills.map(s => s.name);
    assert.ok(names.includes('TypeScript'));
    assert.ok(names.includes('Node.js'));
    assert.ok(names.includes('PostgreSQL'));
    assert.ok(names.includes('Kubernetes'));
    assert.ok(names.includes('CI/CD'));
  });
});

describe('Formatting Analyzer', () => {
  it('flags missing contact info, emojis, inconsistent dates, and pipe tables', () => {
    const poorResume = `
      JANE DOE 🚀
      ABOUT ME
      I worked on websites and I helped with CSS.
      EXPERIENCE
      Developer (01/2023 - Present)
      Intern (May 2021 - Dec 2022)
      HTML | CSS | JS | React | Node
    `;
    const result = analyzeFormatting(poorResume);
    assert.ok(result.score < 70);
    const titles = result.issues.map(i => i.title);
    assert.ok(titles.some(t => t.includes('email')));
    assert.ok(titles.some(t => t.includes('emojis')));
    assert.ok(titles.some(t => t.includes('Inconsistent date formats')));
  });

  it('rewards well-structured ATS resumes', () => {
    const cleanResume = `
      Alex Rivera
      San Francisco, CA | alex@example.com | (415) 555-0192 | linkedin.com/in/alex | github.com/alex

      PROFESSIONAL SUMMARY
      Senior Full-Stack Software Engineer with 6+ years of experience architecting high-throughput distributed web systems, cloud APIs, and modern React user interfaces for high-growth fintech teams.

      WORK EXPERIENCE
      Senior Software Engineer — Acme Cloud (Jan 2022 – Present)
      • Architected distributed Node.js and TypeScript APIs handling 500K daily requests with 99.95% uptime across three availability zones.
      • Reduced database query latency by 40% using PostgreSQL composite indexing, connection pooling, and Redis caching layers.
      • Led the containerization and migration of four core backend microservices to Docker and AWS ECS with zero customer downtime.
      • Automated Playwright end-to-end tests and Jest unit test suites, cutting production regression bugs by 35% and speeding up releases.

      Software Engineer — Northstar Labs (Jun 2019 – Dec 2021)
      • Built modular React and Tailwind CSS component libraries adopted by 5 product squads, accelerating UI delivery by 30%.
      • Integrated OAuth2 and JWT role-based access control across internal developer portals serving 12K active enterprise users.
      • Collaborated with product managers and designers to launch real-time analytics dashboards processing 1.4M daily events.

      TECHNICAL SKILLS
      TypeScript, JavaScript, Python, React, Next.js, Node.js, Express.js, PostgreSQL, Redis, Docker, AWS, CI/CD, Playwright, Jest

      EDUCATION
      B.S. in Computer Science — University of California, Berkeley (Jan 2015 – May 2019)
    `;
    const result = analyzeFormatting(cleanResume);
    assert.ok(result.score >= 85, `Expected formatting score >= 85, got ${result.score}`);
  });
});

describe('JD Matcher & Impact Analyzer', () => {
  it('identifies missing required vs preferred skills accurately', () => {
    const resume = 'Skills: React, JavaScript, HTML5, CSS3. Built web UIs.';
    const jd = `
      Requirements:
      Must have React, TypeScript, and Node.js.
      Preferred:
      Kubernetes and GraphQL are nice to have.
    `;
    const match = matchJobDescription(resume, jd);
    assert.equal(match.hasJobDescription, true);
    assert.ok(match.matchedSkills.some(s => s.name === 'React'));
    const missingTs = match.missingSkills.find(s => s.name === 'TypeScript');
    const missingK8s = match.missingSkills.find(s => s.name === 'Kubernetes');
    assert.equal(missingTs?.priority, 'critical');
    assert.equal(missingK8s?.priority, 'recommended');
  });

  it('detects weak passive bullets and quantifies strong bullets', () => {
    const text = `
      • Architected a caching layer reducing latency by 45%.
      • Responsible for helping with weekly meetings.
    `;
    const impact = analyzeImpact(text);
    assert.equal(impact.totalBullets, 2);
    assert.equal(impact.strongVerbCount, 1);
    assert.equal(impact.quantifiedCount, 1);
    assert.equal(impact.weakBullets.length, 1);
  });

  it('produces complete ResumeScore report with suggestions', () => {
    const report = analyzeResume({
      resumeText: 'Jane Doe\njane@example.com\nEXPERIENCE\n• Responsible for building React pages.\nSKILLS\nReact, JavaScript\nEDUCATION\nB.S. CS (2022)',
      jobTitle: 'Frontend Engineer',
      jobDescription: 'Required: React, TypeScript, Next.js, Tailwind CSS, Jest.'
    });
    assert.ok(report.overallScore >= 0 && report.overallScore <= 100);
    assert.ok(report.suggestions.actionPlan.length > 0);
    assert.ok(report.suggestions.tailoredSummary.includes('Frontend Engineer'));
  });
});
