/**
 * Canonical skill taxonomy with aliases for accurate resume <-> job-description matching.
 */

const SKILL_CATEGORIES = {
  'Programming Languages': [
    { name: 'JavaScript', aliases: ['javascript', 'js', 'ecmascript', 'es6', 'es2015+'] },
    { name: 'TypeScript', aliases: ['typescript', 'ts'] },
    { name: 'Python', aliases: ['python', 'py', 'python3'] },
    { name: 'Java', aliases: ['java', 'jdk', 'jvm'] },
    { name: 'Go', aliases: ['golang', 'go language'] },
    { name: 'Rust', aliases: ['rust', 'rustlang'] },
    { name: 'C++', aliases: ['c++', 'cpp'] },
    { name: 'C#', aliases: ['c#', 'csharp', '.net', 'dotnet'] },
    { name: 'SQL', aliases: ['sql', 't-sql', 'pl/sql'] },
    { name: 'Ruby', aliases: ['ruby', 'ruby on rails', 'rails'] },
    { name: 'PHP', aliases: ['php', 'laravel'] },
    { name: 'Swift', aliases: ['swift', 'swiftui'] },
    { name: 'Kotlin', aliases: ['kotlin'] },
    { name: 'Shell / Bash', aliases: ['bash', 'shell scripting', 'sh', 'zsh', 'powershell'] }
  ],
  'Frontend & UI': [
    { name: 'React', aliases: ['react', 'reactjs', 'react.js'] },
    { name: 'Next.js', aliases: ['next.js', 'nextjs', 'next js'] },
    { name: 'Vue.js', aliases: ['vue', 'vuejs', 'vue.js', 'nuxt'] },
    { name: 'Angular', aliases: ['angular', 'angularjs'] },
    { name: 'HTML5', aliases: ['html', 'html5'] },
    { name: 'CSS3', aliases: ['css', 'css3', 'scss', 'sass', 'less'] },
    { name: 'Tailwind CSS', aliases: ['tailwind', 'tailwindcss', 'tailwind css'] },
    { name: 'Redux', aliases: ['redux', 'redux toolkit', 'rtk', 'zustand'] },
    { name: 'Vite', aliases: ['vite', 'vitejs'] },
    { name: 'Webpack', aliases: ['webpack', 'rollup', 'esbuild'] },
    { name: 'Accessibility (WCAG)', aliases: ['accessibility', 'wcag', 'a11y', 'aria'] },
    { name: 'Responsive Design', aliases: ['responsive design', 'mobile-first', 'media queries'] },
    { name: 'Figma', aliases: ['figma'] }
  ],
  'Backend & APIs': [
    { name: 'Node.js', aliases: ['node.js', 'nodejs', 'node js'] },
    { name: 'Express.js', aliases: ['express', 'express.js', 'expressjs'] },
    { name: 'FastAPI', aliases: ['fastapi'] },
    { name: 'Django', aliases: ['django'] },
    { name: 'Flask', aliases: ['flask'] },
    { name: 'Spring Boot', aliases: ['spring boot', 'spring', 'springframework'] },
    { name: 'NestJS', aliases: ['nestjs', 'nest.js'] },
    { name: 'REST APIs', aliases: ['rest', 'rest api', 'restful', 'rest apis', 'restful apis'] },
    { name: 'GraphQL', aliases: ['graphql', 'apollo'] },
    { name: 'gRPC', aliases: ['grpc', 'protobuf', 'protocol buffers'] },
    { name: 'Microservices', aliases: ['microservices', 'micro-services', 'service-oriented'] },
    { name: 'WebSockets', aliases: ['websockets', 'websocket', 'socket.io', 'real-time'] },
    { name: 'Authentication / OAuth', aliases: ['oauth', 'oauth2', 'jwt', 'oidc', 'sso', 'saml'] }
  ],
  'Databases & Caching': [
    { name: 'PostgreSQL', aliases: ['postgresql', 'postgres', 'psql'] },
    { name: 'MySQL', aliases: ['mysql', 'mariadb'] },
    { name: 'MongoDB', aliases: ['mongodb', 'mongo', 'mongoose'] },
    { name: 'Redis', aliases: ['redis', 'elasticache'] },
    { name: 'DynamoDB', aliases: ['dynamodb'] },
    { name: 'Elasticsearch', aliases: ['elasticsearch', 'opensearch'] },
    { name: 'Snowflake', aliases: ['snowflake'] },
    { name: 'SQLite', aliases: ['sqlite'] },
    { name: 'Prisma / ORM', aliases: ['prisma', 'typeorm', 'sequelize', 'sqlalchemy'] }
  ],
  'Cloud, DevOps & Infra': [
    { name: 'AWS', aliases: ['aws', 'amazon web services', 'ec2', 's3', 'lambda', 'ecs', 'eks', 'rds'] },
    { name: 'Google Cloud (GCP)', aliases: ['gcp', 'google cloud', 'google cloud platform', 'bigquery', 'cloud run'] },
    { name: 'Microsoft Azure', aliases: ['azure', 'microsoft azure', 'aks'] },
    { name: 'Docker', aliases: ['docker', 'containers', 'containerization', 'dockerfile'] },
    { name: 'Kubernetes', aliases: ['kubernetes', 'k8s', 'helm'] },
    { name: 'Terraform', aliases: ['terraform', 'iac', 'infrastructure as code'] },
    { name: 'CI/CD', aliases: ['ci/cd', 'cicd', 'github actions', 'gitlab ci', 'jenkins', 'circleci'] },
    { name: 'Linux', aliases: ['linux', 'ubuntu', 'unix'] },
    { name: 'Nginx', aliases: ['nginx', 'reverse proxy', 'load balancer'] },
    { name: 'Kafka', aliases: ['kafka', 'apache kafka', 'event streaming', 'rabbitmq'] },
    { name: 'Observability / Monitoring', aliases: ['datadog', 'prometheus', 'grafana', 'opentelemetry', 'sentry', 'splunk'] }
  ],
  'Data & AI/ML': [
    { name: 'Machine Learning', aliases: ['machine learning', 'ml', 'supervised learning'] },
    { name: 'Deep Learning', aliases: ['deep learning', 'neural networks', 'cnn', 'transformers'] },
    { name: 'PyTorch', aliases: ['pytorch', 'torch'] },
    { name: 'TensorFlow', aliases: ['tensorflow', 'keras'] },
    { name: 'Scikit-learn', aliases: ['scikit-learn', 'sklearn'] },
    { name: 'Pandas', aliases: ['pandas'] },
    { name: 'NumPy', aliases: ['numpy'] },
    { name: 'LLM / Generative AI', aliases: ['llm', 'llms', 'large language models', 'generative ai', 'rag', 'langchain', 'prompt engineering', 'openai', 'vector database'] },
    { name: 'NLP', aliases: ['nlp', 'natural language processing', 'spacy', 'hugging face', 'huggingface'] },
    { name: 'Apache Spark', aliases: ['spark', 'pyspark', 'apache spark'] },
    { name: 'ETL / Data Pipelines', aliases: ['etl', 'elt', 'airflow', 'dbt', 'data pipelines'] },
    { name: 'Tableau / Power BI', aliases: ['tableau', 'power bi', 'looker'] }
  ],
  'Testing & Quality': [
    { name: 'Unit Testing', aliases: ['unit testing', 'unit tests', 'jest', 'vitest', 'mocha', 'pytest', 'junit'] },
    { name: 'End-to-End Testing', aliases: ['e2e', 'playwright', 'cypress', 'selenium'] },
    { name: 'TDD', aliases: ['tdd', 'test-driven development', 'test driven development'] },
    { name: 'API Testing', aliases: ['postman', 'supertest', 'integration testing'] },
    { name: 'Performance Testing', aliases: ['load testing', 'k6', 'jmeter', 'performance optimization'] }
  ],
  'Security & Compliance': [
    { name: 'Application Security', aliases: ['owasp', 'appsec', 'xss', 'csrf', 'sql injection', 'penetration testing'] },
    { name: 'SOC 2 / Compliance', aliases: ['soc 2', 'soc2', 'gdpr', 'hipaa', 'iso 27001'] },
    { name: 'IAM / Encryption', aliases: ['iam', 'tls', 'ssl', 'kms', 'rbac'] }
  ],
  'Practices & Leadership': [
    { name: 'Agile / Scrum', aliases: ['agile', 'scrum', 'kanban', 'sprint planning'] },
    { name: 'Git / Version Control', aliases: ['git', 'github', 'gitlab', 'bitbucket'] },
    { name: 'System Design', aliases: ['system design', 'distributed systems', 'scalability', 'high availability'] },
    { name: 'Code Review & Mentorship', aliases: ['code review', 'mentoring', 'mentorship', 'technical leadership'] },
    { name: 'Cross-Functional Collaboration', aliases: ['cross-functional', 'stakeholder management', 'product management'] },
    { name: 'A/B Testing', aliases: ['a/b testing', 'ab testing', 'experimentation', 'feature flags'] }
  ]
};

/**
 * Build a regex that matches a skill alias on clean token boundaries,
 * supporting special characters like C++, C#, Node.js, CI/CD, .NET.
 */
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildAliasPattern(alias) {
  const escaped = escapeRegex(alias.toLowerCase());
  return new RegExp(`(^|[^a-z0-9_+#.])(${escaped})(?=$|[^a-z0-9_+#]|\\.(?!\\w))`, 'gi');
}

const COMPILED_SKILLS = [];
for (const [category, skills] of Object.entries(SKILL_CATEGORIES)) {
  for (const skill of skills) {
    COMPILED_SKILLS.push({
      name: skill.name,
      category,
      aliases: skill.aliases,
      patterns: skill.aliases.map(buildAliasPattern)
    });
  }
}

/**
 * Extract canonical skills present in a given text, along with occurrence counts.
 */
function extractSkillsFromText(text) {
  if (!text || typeof text !== 'string') return [];
  const lower = text.toLowerCase();
  const found = [];

  for (const skill of COMPILED_SKILLS) {
    let totalMatches = 0;
    const matchedAliases = new Set();

    for (let i = 0; i < skill.patterns.length; i++) {
      const regex = skill.patterns[i];
      regex.lastIndex = 0;
      const matches = lower.match(regex);
      if (matches && matches.length > 0) {
        totalMatches += matches.length;
        matchedAliases.add(skill.aliases[i]);
      }
    }

    if (totalMatches > 0) {
      found.push({
        name: skill.name,
        category: skill.category,
        count: totalMatches,
        matchedAs: Array.from(matchedAliases)
      });
    }
  }

  return found;
}

module.exports = {
  SKILL_CATEGORIES,
  COMPILED_SKILLS,
  extractSkillsFromText
};
