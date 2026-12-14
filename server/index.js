const { createApp } = require('./app');

const PORT = parseInt(process.env.PORT, 10) || 3001;
const HOST = process.env.HOST || '0.0.0.0';

const app = createApp();

app.listen(PORT, HOST, () => {
  console.log(`\nResumeScore API server listening on http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT}\n`);
});
