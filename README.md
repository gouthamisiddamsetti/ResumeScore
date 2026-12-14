# ResumeScore — Resume Quality Analyzer

**ResumeScore** is a full-stack web application that analyzes uploaded resumes (`.pdf`, `.docx`, `.txt`, `.md`) or pasted resume text for **missing skills**, **formatting & ATS issues**, **job-description keyword matches**, and **bullet-point impact**, then generates **prioritized improvement suggestions** to strengthen job applications.

## Features

- **Multi-Format Resume Upload & Extraction**: Drag-and-drop `.pdf`, `.docx`, `.txt`, and `.md` parsing (`pdf-parse`, `mammoth`) plus an ATS plain-text viewer to inspect how parsers read your layout.
- **Job Description & Missing Skills Matcher**: Distinguishes **Required** vs. **Preferred** skills, normalizes aliases (`k8s` → `Kubernetes`, `ts` → `TypeScript`, `postgres` → `PostgreSQL`), surfaces missing domain phrases, and calculates keyword coverage.
- **Formatting & ATS Audit**: Checks contact headers, standard ATS sections, page/word length, multi-column/table red flags, emojis/encoding issues, date format consistency, bullet density, and first-person pronouns.
- **Impact & STAR Bullet Rewriter**: Evaluates action verbs and quantifiable metrics, flags weak bullets directly from your resume, and rewrites them into 3 metric-driven STAR variations.
- **Action Plan & Exports**: Ranked suggestions with estimated score lift (`+pts`), tailored Professional Summary generator, Markdown/JSON report downloads, Print/PDF export, and scan history with revision comparison.

## Tech Stack

- **Frontend**: React 18, Vite, Lucide Icons, custom CSS design system
- **Backend**: Node.js, Express, Multer, `pdf-parse`, `mammoth`
- **Testing**: Node.js built-in `node:test` runner

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start development servers (API + Vite)**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:3001`

3. **Build & run in production**
   ```bash
   npm run build
   npm start
   ```

4. **Run automated tests**
   ```bash
   npm test
   ```
