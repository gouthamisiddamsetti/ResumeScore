/**
 * Curated sample resumes and job descriptions for instant 1-click evaluation.
 */

const SAMPLE_PRESETS = [
  {
    id: 'fullstack-strong',
    label: 'Senior Full-Stack Engineer (Strong Match)',
    badge: 'High Score Demo',
    jobTitle: 'Senior Full-Stack Engineer',
    fileName: 'alex_rivera_resume.txt',
    resumeText: `ALEX RIVERA
San Francisco, CA | alex.rivera@example.com | (415) 555-0192 | linkedin.com/in/alexrivera | github.com/arivera

PROFESSIONAL SUMMARY
Senior Full-Stack Engineer with 6+ years of experience building high-throughput web applications using TypeScript, React, Node.js, and PostgreSQL. Proven track record scaling distributed APIs on AWS and improving checkout reliability for fintech platforms.

WORK EXPERIENCE

Staff Software Engineer — FinFlow Payments (Jan 2023 – Present)
• Architected a distributed payment webhook processor in Node.js and TypeScript handling 1.2M+ daily events at 99.98% uptime.
• Reduced API p95 latency by 42% (from 310ms to 180ms) by introducing Redis caching and PostgreSQL composite indexing.
• Led a squad of 5 engineers to ship a React & Next.js merchant analytics dashboard, increasing weekly active retention by 28%.
• Automated CI/CD pipelines using GitHub Actions and Docker, cutting production deployment time from 35 minutes to 6 minutes.

Software Engineer II — CloudScale Systems (Mar 2020 – Dec 2022)
• Built reusable React component libraries with TypeScript and Tailwind CSS, improving UI consistency across 4 product teams.
• Implemented OAuth2 and JWT role-based authentication microservices backed by PostgreSQL and AWS ECS.
• Designed end-to-end Playwright test suites achieving 92% critical-flow coverage and reducing regression bugs by 45%.

TECHNICAL SKILLS
Languages: TypeScript, JavaScript, SQL, Python
Frontend: React, Next.js, Tailwind CSS, HTML5, CSS3, Redux
Backend & Data: Node.js, Express.js, REST APIs, GraphQL, PostgreSQL, Redis
Cloud & DevOps: AWS, Docker, CI/CD, Git, Playwright, Jest

EDUCATION
B.S. in Computer Science — University of California, Berkeley (2018)`,
    jobDescription: `Senior Full-Stack Engineer — Payments Platform

About the Role
We are looking for a Senior Full-Stack Engineer to architect customer-facing web experiences and resilient backend APIs powering global money movement.

Required Qualifications
• 5+ years of production experience with TypeScript, React, and Node.js
• Deep expertise designing REST APIs and relational schemas in PostgreSQL
• Hands-on experience with Redis caching, Docker, and AWS cloud infrastructure
• Strong background in automated Unit Testing (Jest/Vitest) and End-to-End Testing (Playwright)
• Experience building CI/CD pipelines and maintaining high-availability microservices
• Focus on performance optimization, observability, and system design

Preferred Qualifications
• Familiarity with Kubernetes, Terraform, or Kafka event streaming
• Experience with GraphQL or Next.js
• Background in Application Security (OWASP) or SOC 2 compliance`
  },
  {
    id: 'frontend-needs-work',
    label: 'Frontend Developer (Formatting & Skill Gaps)',
    badge: 'Needs Improvement Demo',
    jobTitle: 'Frontend Software Engineer',
    fileName: 'taylor_morgan_draft.txt',
    resumeText: `TAYLOR MORGAN
Portfolio available on request 🚀

ABOUT ME
I am a motivated web developer looking for a challenging frontend role where I can grow my skills and contribute to an innovative engineering team.

EXPERIENCE
Web Developer at PixelCraft Studio (06/2023 - Present)
I worked on updating company landing pages and assisted with building UI forms for client websites.
Responsible for fixing CSS layout issues and helped the backend team connect REST endpoints.
Participated in weekly sprint meetings and handled bug tickets in Jira.

Intern Developer — WebStart Agency (Jan 2022 – May 2023)
• Helped build marketing pages using HTML and CSS
• Worked with senior developers on JavaScript features
• Used Git for version control

SKILLS
HTML | CSS | JavaScript | React | Figma | Responsive Design`,
    jobDescription: `Frontend Software Engineer

Requirements
• 2+ years building modern web applications with React, TypeScript, and Next.js
• Strong proficiency in Tailwind CSS, HTML5, CSS3, and Accessibility (WCAG)
• Experience integrating REST APIs and state management with Redux
• Familiarity with Vite or Webpack and automated testing using Jest and Playwright
• Experience with Git and Agile / Scrum workflows

Nice to Have
• Exposure to GraphQL, CI/CD pipelines, or Performance Optimization`
  },
  {
    id: 'ml-engineer',
    label: 'AI / ML Engineer (Keyword Match Audit)',
    badge: 'AI / Data Demo',
    jobTitle: 'Machine Learning Engineer',
    fileName: 'jordan_chen_ml.txt',
    resumeText: `JORDAN CHEN
Seattle, WA | jordan.chen@example.com | (206) 555-0148 | github.com/jchen-ml | linkedin.com/in/jordanchen

SUMMARY
Machine Learning Engineer with 4+ years building production NLP and LLM retrieval pipelines in Python, PyTorch, and AWS.

EXPERIENCE
Machine Learning Engineer — Verve AI (Feb 2022 – Present)
• Engineered a RAG question-answering pipeline using Python, PyTorch, and vector databases, lifting answer accuracy by 31% across 40K daily queries.
• Deployed FastAPI inference microservices in Docker containers on AWS EKS (Kubernetes), reducing p99 model serving latency by 38%.
• Built automated ETL data pipelines with Pandas and Apache Spark to process 120M+ training documents weekly.

Data Scientist — Pulse Analytics (Jul 2020 – Jan 2022)
• Trained gradient-boosted churn prediction models in Scikit-learn, saving $420K in annual customer retention.
• Standardized model evaluation dashboards and A/B testing frameworks across 3 product squads.

SKILLS
Python, SQL, PyTorch, TensorFlow, Scikit-learn, Pandas, NumPy, NLP, LLM / RAG, FastAPI, Docker, Kubernetes, AWS, Git, PostgreSQL

EDUCATION
M.S. in Computer Science — University of Washington (2020)`,
    jobDescription: `Machine Learning Engineer — Applied AI

What You'll Bring
• Strong engineering foundation in Python, PyTorch, and SQL
• Production experience with LLM / Generative AI, RAG pipelines, and NLP
• Experience serving models via FastAPI, Docker, and Kubernetes on AWS or GCP
• Solid grasp of ETL / Data Pipelines, Pandas, and PostgreSQL
• Commitment to Unit Testing (Pytest), CI/CD, and Observability / Monitoring (Prometheus, Grafana)

Bonus Points
• Experience with Terraform, Kafka, or A/B Testing`
  }
];

module.exports = {
  SAMPLE_PRESETS
};
