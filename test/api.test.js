const { describe, it, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs');
const http = require('node:http');
const { PassThrough } = require('node:stream');

const { createApp } = require('../server/app');

/**
 * Dispatch an HTTP request directly through Express without binding a TCP port,
 * ensuring tests run reliably in restricted sandbox environments.
 */
function dispatch(app, { method = 'GET', url = '/', headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const socket = new PassThrough();
    const req = new http.IncomingMessage(socket);
    req.method = method;
    req.url = url;
    req.headers = Object.fromEntries(
      Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])
    );

    const chunks = [];
    const res = new http.ServerResponse(req);
    res.assignSocket(socket);

    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);

    res.write = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      return origWrite(chunk, encoding, cb);
    };

    res.end = (chunk, encoding, cb) => {
      if (chunk) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      const rawBody = Buffer.concat(chunks).toString('utf8');
      origEnd(chunk, encoding, cb);
      let parsedBody = rawBody;
      try {
        parsedBody = JSON.parse(rawBody);
      } catch {
        // leave as string
      }
      resolve({ status: res.statusCode, headers: res.getHeaders(), body: parsedBody });
    };

    res.on('error', reject);
    app(req, res);

    if (body !== null && body !== undefined) {
      const buf = Buffer.isBuffer(body) ? body : Buffer.from(body);
      req.push(buf);
    }
    req.push(null);
  });
}

describe('ResumeScore API Integration', () => {
  const tempStorePath = path.join(os.tmpdir(), `resumescore-test-${Date.now()}.json`);
  const app = createApp({ storePath: tempStorePath });

  after(() => {
    if (fs.existsSync(tempStorePath)) {
      fs.unlinkSync(tempStorePath);
    }
  });

  it('GET /api/health returns ok status', async () => {
    const res = await dispatch(app, { method: 'GET', url: '/api/health' });
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.service, 'ResumeScore API');
  });

  it('GET /api/samples returns curated presets', async () => {
    const res = await dispatch(app, { method: 'GET', url: '/api/samples' });
    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.presets));
    assert.ok(res.body.presets.length >= 3);
  });

  it('POST /api/analyze supports multipart file upload and saves history', async () => {
    const resumeContent = `
      Morgan Lee
      morgan.lee@example.com | (555) 222-3344 | linkedin.com/in/morganlee

      SUMMARY
      Full-stack engineer building TypeScript and Node.js applications.

      EXPERIENCE
      Software Engineer — NovaTech (Jan 2022 – Present)
      • Built React and TypeScript dashboards serving 25K monthly users.
      • Optimized PostgreSQL queries, lowering API latency by 30%.

      SKILLS
      TypeScript, React, Node.js, PostgreSQL, Docker, Git

      EDUCATION
      B.S. Computer Science (2021)
    `;

    const boundary = '----ResumeScoreTestBoundary789';
    const multipartPayload = [
      `--${boundary}`,
      'Content-Disposition: form-data; name="resume"; filename="morgan_resume.txt"',
      'Content-Type: text/plain',
      '',
      resumeContent,
      `--${boundary}`,
      'Content-Disposition: form-data; name="jobTitle"',
      '',
      'Full-Stack Engineer',
      `--${boundary}`,
      'Content-Disposition: form-data; name="jobDescription"',
      '',
      'Required: TypeScript, React, Node.js, PostgreSQL, AWS, Docker',
      `--${boundary}--`,
      ''
    ].join('\r\n');

    const payloadBuffer = Buffer.from(multipartPayload, 'utf8');
    const res = await dispatch(app, {
      method: 'POST',
      url: '/api/analyze',
      headers: {
        'content-type': `multipart/form-data; boundary=${boundary}`,
        'content-length': String(payloadBuffer.length)
      },
      body: payloadBuffer
    });

    assert.equal(res.status, 200);
    const report = res.body;
    assert.ok(report.id);
    assert.equal(report.fileMeta.fileName, 'morgan_resume.txt');
    assert.ok(report.jdMatch.missingSkills.some(s => s.name === 'AWS'));

    // Verify history entry exists and can be deleted
    const histRes = await dispatch(app, { method: 'GET', url: '/api/history' });
    assert.equal(histRes.status, 200);
    assert.equal(histRes.body.analyses.length, 1);
    assert.equal(histRes.body.analyses[0].id, report.id);

    const delRes = await dispatch(app, { method: 'DELETE', url: `/api/history/${report.id}` });
    assert.equal(delRes.status, 200);
  });

  it('POST /api/rewrite-bullet generates 3 STAR variations', async () => {
    const jsonPayload = JSON.stringify({
      bullet: 'Helped build backend APIs for user profiles',
      role: 'Backend Engineer',
      missingKeywords: ['Docker', 'Redis']
    });
    const res = await dispatch(app, {
      method: 'POST',
      url: '/api/rewrite-bullet',
      headers: {
        'content-type': 'application/json',
        'content-length': String(Buffer.byteLength(jsonPayload))
      },
      body: jsonPayload
    });
    assert.equal(res.status, 200);
    assert.equal(res.body.rewrites.length, 3);
  });
});
