/**
 * GitForge AI — AI Engine
 * Uses rule-based generation with template system + optional Transformers.js
 * for enhanced description generation. Works 100% offline in browser.
 */

import type { 
  ProjectConfig, 
  FileNode, 
  GeneratedProject,
  ProjectStack
} from '../types';

// ─── Stack Templates ──────────────────────────────────────────────────────────

function getPackageJson(config: ProjectConfig): string {
  const { name, description, stack } = config;
  
  const reactDeps = {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
  };
  const reactDevDeps = {
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.0",
    "typescript": "^5.5.0",
    "vite": "^5.4.0",
  };

  const configs: Record<string, object> = {
    'react-ts': {
      name, description, version: "0.1.0", private: true, type: "module",
      scripts: { dev: "vite", build: "tsc && vite build", preview: "vite preview", test: config.includeTests ? "vitest" : "echo 'No tests configured'" },
      dependencies: { ...reactDeps },
      devDependencies: { ...reactDevDeps, "tailwindcss": "^3.4.0", ...(config.includeTests ? { "vitest": "^2.0.0", "@testing-library/react": "^16.0.0" } : {}) }
    },
    'react-js': {
      name, description, version: "0.1.0", private: true, type: "module",
      scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
      dependencies: { ...reactDeps },
      devDependencies: { "@vitejs/plugin-react": "^4.3.0", "vite": "^5.4.0" }
    },
    'nextjs': {
      name, description, version: "0.1.0", private: true,
      scripts: { dev: "next dev", build: "next build", start: "next start", lint: "next lint" },
      dependencies: { "next": "^14.2.0", ...reactDeps },
      devDependencies: { "@types/node": "^20.0.0", "@types/react": "^18.3.0", "typescript": "^5.5.0" }
    },
    'vue': {
      name, description, version: "0.1.0", private: true, type: "module",
      scripts: { dev: "vite", build: "vite build", preview: "vite preview" },
      dependencies: { "vue": "^3.4.0" },
      devDependencies: { "@vitejs/plugin-vue": "^5.0.0", "typescript": "^5.5.0", "vite": "^5.4.0" }
    },
    'node-express': {
      name, description, version: "0.1.0", private: true,
      scripts: { start: "node src/index.js", dev: "nodemon src/index.js", test: config.includeTests ? "jest" : "echo 'No tests'" },
      dependencies: { "express": "^4.19.0", "cors": "^2.8.5", "dotenv": "^16.4.0" },
      devDependencies: { "nodemon": "^3.1.0", ...(config.includeTests ? { "jest": "^29.0.0", "supertest": "^7.0.0" } : {}) }
    },
    'node-fastify': {
      name, description, version: "0.1.0", private: true, type: "module",
      scripts: { start: "node src/index.js", dev: "nodemon src/index.js" },
      dependencies: { "fastify": "^4.27.0", "@fastify/cors": "^9.0.0", "dotenv": "^16.4.0" },
      devDependencies: { "nodemon": "^3.1.0" }
    },
    'python-fastapi': {
      name, description, version: "0.1.0",
      note: "See requirements.txt for Python dependencies"
    },
    'python-flask': {
      name, description, version: "0.1.0",
      note: "See requirements.txt for Python dependencies"
    },
    'rust-cli': {
      name, description, note: "See Cargo.toml for Rust dependencies"
    },
    'go-api': {
      name, description, note: "See go.mod for Go dependencies"
    },
    'svelte': {
      name, description, version: "0.1.0", private: true, type: "module",
      scripts: { dev: "vite dev", build: "vite build", preview: "vite preview" },
      dependencies: {},
      devDependencies: { "@sveltejs/vite-plugin-svelte": "^3.0.0", "svelte": "^4.2.0", "vite": "^5.0.0" }
    },
    'static-html': {
      name, description, version: "0.1.0",
      scripts: { start: "npx serve .", dev: "npx live-server ." },
      devDependencies: { "live-server": "^1.2.2" }
    }
  };

  return JSON.stringify(configs[stack] || configs['react-ts'], null, 2);
}

function getGitignore(stack: ProjectStack): string {
  const common = `# Dependencies
node_modules/
.pnp
.pnp.js

# Build outputs
dist/
build/
out/
.next/
.nuxt/

# Environment files
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# IDE
.vscode/settings.json
.idea/
*.swp
*.swo
.DS_Store
Thumbs.db

# Logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*

# Coverage
coverage/
.nyc_output/

# Cache
.cache/
.parcel-cache/
.eslintcache
*.tsbuildinfo`;

  const extras: Partial<Record<ProjectStack, string>> = {
    'python-fastapi': `\n# Python\n__pycache__/\n*.py[cod]\n*.pyo\n.venv/\nvenv/\n*.egg-info/\ndist/\n*.pyc`,
    'python-flask': `\n# Python\n__pycache__/\n*.py[cod]\n*.pyo\n.venv/\nvenv/\n*.egg-info/\n*.pyc`,
    'rust-cli': `\n# Rust\ntarget/\nCargo.lock`,
    'go-api': `\n# Go\n*.exe\n*.test\n*.out\nvendor/`,
  };

  return common + (extras[stack] || '');
}

function getReadme(config: ProjectConfig): string {
  const { name, description, stack, license, includeCI, includeDocker, includeTests, features } = config;
  
  const stackBadges: Partial<Record<ProjectStack, string>> = {
    'react-ts': '[![React](https://img.shields.io/badge/React-18-61dafb?logo=react)](https://reactjs.org) [![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://typescriptlang.org)',
    'nextjs': '[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org)',
    'node-express': '[![Node.js](https://img.shields.io/badge/Node.js-20-green?logo=node.js)](https://nodejs.org) [![Express](https://img.shields.io/badge/Express-4-white?logo=express)](https://expressjs.com)',
    'python-fastapi': '[![Python](https://img.shields.io/badge/Python-3.12-blue?logo=python)](https://python.org) [![FastAPI](https://img.shields.io/badge/FastAPI-0.110-teal?logo=fastapi)](https://fastapi.tiangolo.com)',
    'vue': '[![Vue](https://img.shields.io/badge/Vue-3-4fc08d?logo=vue.js)](https://vuejs.org)',
  };

  const installCmd: Partial<Record<ProjectStack, string>> = {
    'python-fastapi': 'pip install -r requirements.txt',
    'python-flask': 'pip install -r requirements.txt',
    'rust-cli': 'cargo build',
    'go-api': 'go mod download',
  };

  const devCmd: Partial<Record<ProjectStack, string>> = {
    'node-express': 'npm run dev',
    'node-fastify': 'npm run dev',
    'python-fastapi': 'uvicorn src.main:app --reload',
    'python-flask': 'flask --app src/app run --debug',
    'rust-cli': 'cargo run',
    'go-api': 'go run cmd/server/main.go',
    'react-ts': 'npm run dev',
    'react-js': 'npm run dev',
    'nextjs': 'npm run dev',
    'vue': 'npm run dev',
    'svelte': 'npm run dev',
    'static-html': 'npx live-server .',
  };

  return `# ${name}

> ${description}

${stackBadges[stack] || ''} [![License](https://img.shields.io/badge/license-${license}-green)](LICENSE)${includeCI ? ' [![CI](https://github.com/your-username/' + name + '/actions/workflows/ci.yml/badge.svg)](https://github.com/your-username/' + name + '/actions)' : ''}

## ✨ Features

${features.map(f => `- ${f}`).join('\n')}

## 🚀 Getting Started

### Prerequisites

${stack.startsWith('python') ? '- Python 3.12+\n- pip or poetry' : stack === 'rust-cli' ? '- Rust 1.76+\n- cargo' : stack === 'go-api' ? '- Go 1.22+' : '- Node.js 20+\n- npm or yarn'}

### Installation

\`\`\`bash
# Clone the repository
git clone https://github.com/your-username/${name}.git
cd ${name}

# Install dependencies
${installCmd[stack] || 'npm install'}
\`\`\`

### Development

\`\`\`bash
${devCmd[stack] || 'npm run dev'}
\`\`\`

${stack.includes('react') || stack === 'nextjs' || stack === 'vue' || stack === 'svelte' ? `Open [http://localhost:${stack === 'nextjs' ? '3000' : '5173'}](http://localhost:${stack === 'nextjs' ? '3000' : '5173'}) in your browser.` : stack.includes('python') ? 'API will be available at http://localhost:8000' : stack === 'go-api' ? 'API will be available at http://localhost:8080' : ''}

### Build for Production

\`\`\`bash
${stack.startsWith('python') ? 'gunicorn src.main:app' : stack === 'rust-cli' ? 'cargo build --release' : stack === 'go-api' ? 'go build -o bin/server cmd/server/main.go' : 'npm run build'}
\`\`\`

${includeDocker ? `## 🐳 Docker

\`\`\`bash
# Build image
docker build -t ${name} .

# Run container
docker run -p ${stack.includes('python') ? '8000' : stack === 'go-api' ? '8080' : '3000'}:${stack.includes('python') ? '8000' : stack === 'go-api' ? '8080' : '3000'} ${name}
\`\`\`

` : ''}${includeTests ? `## 🧪 Testing

\`\`\`bash
${stack.startsWith('python') ? 'pytest' : stack === 'rust-cli' ? 'cargo test' : stack === 'go-api' ? 'go test ./...' : 'npm run test'}
\`\`\`

` : ''}## 📁 Project Structure

\`\`\`
${name}/
├── src/             # Source code
├── ${includeTests ? 'tests/           # Test files\n├── ' : ''}${includeDocker ? 'Dockerfile       # Docker configuration\n├── ' : ''}${includeCI ? '.github/         # CI/CD workflows\n├── ' : ''}README.md        # This file
└── ...
\`\`\`

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch: \`git checkout -b feature/amazing-feature\`
3. Commit your changes: \`git commit -m 'feat: add amazing feature'\`
4. Push to the branch: \`git push origin feature/amazing-feature\`
5. Open a Pull Request

## 📄 License

This project is licensed under the **${license} License** — see the [LICENSE](LICENSE) file for details.

---

*Generated with [GitForge AI](https://gitforge.ai) 🔥 — Free, unlimited AI project scaffolding in your browser*
`;
}

function getDockerfile(config: ProjectConfig): string {
  const { stack } = config;
  
  const dockerfiles: Partial<Record<ProjectStack, string>> = {
    'react-ts': `FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]`,
    
    'node-express': `FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY src ./src
EXPOSE 3000
ENV NODE_ENV=production
CMD ["node", "src/index.js"]`,
    
    'python-fastapi': `FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY src ./src
EXPOSE 8000
ENV PYTHONPATH=/app
CMD ["uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "8000"]`,
    
    'go-api': `FROM golang:1.22-alpine AS builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o bin/server cmd/server/main.go

FROM alpine:latest
RUN apk --no-cache add ca-certificates
WORKDIR /root/
COPY --from=builder /app/bin/server .
EXPOSE 8080
CMD ["./server"]`,
  };

  return dockerfiles[stack] || dockerfiles['node-express']!;
}

function getCIWorkflow(config: ProjectConfig): string {
  const { stack, name, includeTests } = config;
  
  const steps: Partial<Record<ProjectStack, string>> = {
    'react-ts': `      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npm run build
      ${includeTests ? "- run: npm run test -- --run" : ""}`,
    'node-express': `      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      ${includeTests ? "- run: npm test" : ""}`,
    'python-fastapi': `      - uses: actions/setup-python@v5
        with:
          python-version: '3.12'
      - run: pip install -r requirements.txt
      ${includeTests ? "- run: pytest --cov=src tests/" : ""}`,
    'rust-cli': `      - uses: actions-rs/toolchain@v1
        with:
          toolchain: stable
      - run: cargo build --verbose
      ${includeTests ? "- run: cargo test --verbose" : ""}`,
    'go-api': `      - uses: actions/setup-go@v5
        with:
          go-version: '1.22'
      - run: go build ./...
      ${includeTests ? "- run: go test ./..." : ""}`,
  };

  const buildSteps = steps[stack] || steps['node-express'];

  return `name: CI

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  build:
    name: Build & Test
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v4
      
${buildSteps}
      
      - name: Check build success
        run: echo "✅ Build completed successfully for ${name}"
`;
}

function getEnvExample(stack: ProjectStack): string {
  const base = `# Application
NODE_ENV=development
PORT=3000`;

  const extras: Partial<Record<ProjectStack, string>> = {
    'node-express': `${base}

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/dbname

# Authentication
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d

# External APIs
API_KEY=your-api-key-here`,
    
    'python-fastapi': `# Application
ENVIRONMENT=development
PORT=8000
DEBUG=True

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/dbname

# Security
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30`,
    
    'nextjs': `# Application  
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/dbname

# Authentication (NextAuth)
NEXTAUTH_SECRET=your-nextauth-secret
NEXTAUTH_URL=http://localhost:3000`,
  };

  return extras[stack] || base;
}

// ─── Main File Generator ──────────────────────────────────────────────────────

function generateFileTree(config: ProjectConfig): FileNode[] {
  const { name, stack, includeCI, includeDocker, includeTests, license } = config;
  const files: FileNode[] = [];

  // Root config files
  files.push({
    name: '.gitignore',
    type: 'file',
    path: '.gitignore',
    content: getGitignore(stack),
    language: 'text',
    isGenerated: true,
  });

  files.push({
    name: 'README.md',
    type: 'file',
    path: 'README.md',
    content: getReadme(config),
    language: 'markdown',
    isGenerated: true,
  });

  // License
  const licenseContent: Record<string, string> = {
    'MIT': `MIT License\n\nCopyright (c) ${new Date().getFullYear()} ${name}\n\nPermission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`,
    'Apache-2.0': `Apache License\nVersion 2.0, January 2004\n\nCopyright ${new Date().getFullYear()} ${name}\n\nLicensed under the Apache License, Version 2.0 (the "License");\nyou may not use this file except in compliance with the License.`,
    'GPL-3.0': `GNU GENERAL PUBLIC LICENSE\nVersion 3, 29 June 2007\n\nCopyright (C) ${new Date().getFullYear()} ${name}\n\nThis program is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License.`,
    'BSD-3-Clause': `BSD 3-Clause License\n\nCopyright (c) ${new Date().getFullYear()}, ${name}\n\nRedistribution and use in source and binary forms, with or without modification, are permitted.`,
    'UNLICENSED': `UNLICENSED\n\nCopyright (c) ${new Date().getFullYear()} ${name}. All rights reserved.\nThis software is proprietary and confidential.`,
  };
  
  files.push({
    name: 'LICENSE',
    type: 'file',
    path: 'LICENSE',
    content: licenseContent[license] || licenseContent['MIT'],
    language: 'text',
    isGenerated: true,
  });

  // Stack-specific source files
  if (stack === 'react-ts' || stack === 'react-js') {
    const isTs = stack === 'react-ts';
    const ext = isTs ? 'tsx' : 'jsx';
    
    files.push({
      name: 'package.json',
      type: 'file',
      path: 'package.json',
      content: getPackageJson(config),
      language: 'json',
      isGenerated: true,
    });

    if (isTs) {
      files.push({
        name: 'tsconfig.json',
        type: 'file',
        path: 'tsconfig.json',
        content: JSON.stringify({
          compilerOptions: {
            target: "ES2020", useDefineForClassFields: true,
            lib: ["ES2020", "DOM", "DOM.Iterable"],
            module: "ESNext", skipLibCheck: true,
            moduleResolution: "bundler", allowImportingTsExtensions: true,
            resolveJsonModule: true, isolatedModules: true,
            noEmit: true, jsx: "react-jsx",
            strict: true, noUnusedLocals: true, noUnusedParameters: true,
            noFallthroughCasesInSwitch: true,
            paths: { "@/*": ["./src/*"] }
          },
          include: ["src"],
          references: [{ path: "./tsconfig.node.json" }]
        }, null, 2),
        language: 'json',
        isGenerated: true,
      });

      files.push({
        name: 'tsconfig.node.json',
        type: 'file',
        path: 'tsconfig.node.json',
        content: JSON.stringify({
          compilerOptions: { composite: true, skipLibCheck: true, module: "ESNext", moduleResolution: "bundler", allowSyntheticDefaultImports: true },
          include: ["vite.config.ts"]
        }, null, 2),
        language: 'json',
        isGenerated: true,
      });
    }

    files.push({
      name: 'vite.config.' + (isTs ? 'ts' : 'js'),
      type: 'file',
      path: 'vite.config.' + (isTs ? 'ts' : 'js'),
      content: `import { defineConfig } from 'vite'\nimport react from '@vitejs/plugin-react'\nimport { resolve } from 'path'\n\nexport default defineConfig({\n  plugins: [react()],\n  resolve: {\n    alias: {\n      '@': resolve(__dirname, './src'),\n    },\n  },\n  server: {\n    port: 5173,\n    open: true,\n  },\n  build: {\n    outDir: 'dist',\n    sourcemap: true,\n  },\n})\n`,
      language: isTs ? 'typescript' : 'javascript',
      isGenerated: true,
    });

    files.push({
      name: 'src',
      type: 'directory',
      path: 'src',
      children: [
        {
          name: `main.${ext}`,
          type: 'file',
          path: `src/main.${ext}`,
          content: `import React from 'react'\nimport ReactDOM from 'react-dom/client'\nimport App from './App'\nimport './index.css'\n\nReactDOM.createRoot(document.getElementById('root')!).render(\n  <React.StrictMode>\n    <App />\n  </React.StrictMode>,\n)\n`,
          language: isTs ? 'typescript' : 'javascript',
          isGenerated: true,
        },
        {
          name: `App.${ext}`,
          type: 'file',
          path: `src/App.${ext}`,
          content: `import React, { useState } from 'react'\nimport './App.css'\n\nfunction App() {\n  const [count, setCount] = useState(0)\n\n  return (\n    <div className="app">\n      <header className="app-header">\n        <h1>${config.name}</h1>\n        <p>${config.description}</p>\n        <div className="card">\n          <button onClick={() => setCount((count) => count + 1)}>\n            count is {count}\n          </button>\n        </div>\n      </header>\n    </div>\n  )\n}\n\nexport default App\n`,
          language: isTs ? 'typescript' : 'javascript',
          isGenerated: true,
        },
        {
          name: 'index.css',
          type: 'file',
          path: 'src/index.css',
          content: `:root {\n  font-family: Inter, system-ui, Avenir, Helvetica, Arial, sans-serif;\n  line-height: 1.5;\n  font-weight: 400;\n  color-scheme: light dark;\n  color: rgba(255, 255, 255, 0.87);\n  background-color: #242424;\n}\n\n* {\n  box-sizing: border-box;\n  margin: 0;\n  padding: 0;\n}\n`,
          language: 'css',
          isGenerated: true,
        },
        {
          name: 'App.css',
          type: 'file',
          path: 'src/App.css',
          content: `.app {\n  min-height: 100vh;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n}\n\n.app-header {\n  text-align: center;\n  padding: 2rem;\n}\n\n.card {\n  padding: 2em;\n}\n`,
          language: 'css',
          isGenerated: true,
        },
        {
          name: 'components',
          type: 'directory',
          path: 'src/components',
          children: [
            {
              name: `Button.${ext}`,
              type: 'file',
              path: `src/components/Button.${ext}`,
              content: `import React from 'react'\n\n${isTs ? "interface ButtonProps {\n  children: React.ReactNode\n  onClick?: () => void\n  variant?: 'primary' | 'secondary'\n  disabled?: boolean\n}\n\n" : ''}export function Button({ children, onClick, variant = 'primary', disabled = false }${isTs ? ': ButtonProps' : ''}) {\n  return (\n    <button\n      className={\`btn btn-\${variant}\`}\n      onClick={onClick}\n      disabled={disabled}\n    >\n      {children}\n    </button>\n  )\n}\n`,
              language: isTs ? 'typescript' : 'javascript',
              isGenerated: true,
            },
          ]
        },
        {
          name: 'hooks',
          type: 'directory',
          path: 'src/hooks',
          children: [
            {
              name: `useLocalStorage.${isTs ? 'ts' : 'js'}`,
              type: 'file',
              path: `src/hooks/useLocalStorage.${isTs ? 'ts' : 'js'}`,
              content: `import { useState, useEffect } from 'react'\n\nexport function useLocalStorage${isTs ? '<T>' : ''}(key${isTs ? ': string' : ''}, initialValue${isTs ? ': T' : ''})${isTs ? ': [T, (value: T) => void]' : ''} {\n  const [storedValue, setStoredValue] = useState${isTs ? '<T>' : ''}(() => {\n    try {\n      const item = window.localStorage.getItem(key)\n      return item ? JSON.parse(item) : initialValue\n    } catch (error) {\n      return initialValue\n    }\n  })\n\n  const setValue = (value${isTs ? ': T' : ''}) => {\n    try {\n      setStoredValue(value)\n      window.localStorage.setItem(key, JSON.stringify(value))\n    } catch (error) {\n      console.error('Error saving to localStorage:', error)\n    }\n  }\n\n  return [storedValue, setValue]\n}\n`,
              language: isTs ? 'typescript' : 'javascript',
              isGenerated: true,
            }
          ]
        }
      ]
    });

    files.push({
      name: 'index.html',
      type: 'file',
      path: 'index.html',
      content: `<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>${name}</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.${ext}"></script>\n  </body>\n</html>\n`,
      language: 'html',
      isGenerated: true,
    });

  } else if (stack === 'node-express') {
    files.push({
      name: 'package.json',
      type: 'file',
      path: 'package.json',
      content: getPackageJson(config),
      language: 'json',
      isGenerated: true,
    });

    files.push({
      name: '.env.example',
      type: 'file',
      path: '.env.example',
      content: getEnvExample(stack),
      language: 'text',
      isGenerated: true,
    });

    files.push({
      name: 'src',
      type: 'directory',
      path: 'src',
      children: [
        {
          name: 'index.js',
          type: 'file',
          path: 'src/index.js',
          content: `const express = require('express')\nconst cors = require('cors')\nrequire('dotenv').config()\n\nconst app = express()\nconst PORT = process.env.PORT || 3000\n\n// Middleware\napp.use(cors())\napp.use(express.json())\napp.use(express.urlencoded({ extended: true }))\n\n// Routes\napp.use('/api', require('./routes'))\n\n// Health check\napp.get('/health', (req, res) => {\n  res.json({ status: 'ok', timestamp: new Date().toISOString() })\n})\n\n// Error handling\napp.use((err, req, res, next) => {\n  console.error(err.stack)\n  res.status(500).json({ error: 'Internal server error' })\n})\n\napp.listen(PORT, () => {\n  console.log(\`🚀 ${name} running on http://localhost:\${PORT}\`)\n})\n\nmodule.exports = app\n`,
          language: 'javascript',
          isGenerated: true,
        },
        {
          name: 'routes.js',
          type: 'file',
          path: 'src/routes.js',
          content: `const router = require('express').Router()\n\n// GET /api\nrouter.get('/', (req, res) => {\n  res.json({\n    message: 'Welcome to ${name} API',\n    version: '1.0.0',\n    endpoints: ['/api', '/api/items'],\n  })\n})\n\n// GET /api/items\nrouter.get('/items', async (req, res) => {\n  try {\n    const items = [] // TODO: fetch from database\n    res.json({ items, total: items.length })\n  } catch (error) {\n    res.status(500).json({ error: error.message })\n  }\n})\n\n// POST /api/items\nrouter.post('/items', async (req, res) => {\n  try {\n    const { name, description } = req.body\n    if (!name) return res.status(400).json({ error: 'Name is required' })\n    // TODO: save to database\n    res.status(201).json({ message: 'Created', name, description })\n  } catch (error) {\n    res.status(500).json({ error: error.message })\n  }\n})\n\nmodule.exports = router\n`,
          language: 'javascript',
          isGenerated: true,
        },
        {
          name: 'middleware.js',
          type: 'file',
          path: 'src/middleware.js',
          content: `/**\n * Custom middleware for ${name}\n */\n\n// Request logger\nconst requestLogger = (req, res, next) => {\n  console.log(\`[\${new Date().toISOString()}] \${req.method} \${req.path}\`)\n  next()\n}\n\n// Auth middleware (JWT)\nconst requireAuth = (req, res, next) => {\n  const token = req.headers.authorization?.split(' ')[1]\n  if (!token) return res.status(401).json({ error: 'Unauthorized' })\n  // TODO: verify JWT token\n  next()\n}\n\nmodule.exports = { requestLogger, requireAuth }\n`,
          language: 'javascript',
          isGenerated: true,
        },
      ]
    });

  } else if (stack === 'python-fastapi') {
    files.push({
      name: 'requirements.txt',
      type: 'file',
      path: 'requirements.txt',
      content: `fastapi==0.110.0\nuvicorn[standard]==0.29.0\npython-dotenv==1.0.1\npydantic==2.6.0\npydantic-settings==2.2.0\nhttpx==0.27.0\n${includeTests ? 'pytest==8.1.0\npytest-asyncio==0.23.0\nhttpx==0.27.0\n' : ''}`,
      language: 'text',
      isGenerated: true,
    });

    files.push({
      name: '.env.example',
      type: 'file',
      path: '.env.example',
      content: getEnvExample(stack),
      language: 'text',
      isGenerated: true,
    });

    files.push({
      name: 'src',
      type: 'directory',
      path: 'src',
      children: [
        {
          name: '__init__.py',
          type: 'file',
          path: 'src/__init__.py',
          content: '',
          language: 'python',
          isGenerated: true,
        },
        {
          name: 'main.py',
          type: 'file',
          path: 'src/main.py',
          content: `from fastapi import FastAPI\nfrom fastapi.middleware.cors import CORSMiddleware\nfrom contextlib import asynccontextmanager\n\nfrom .routers import items\nfrom .config import settings\n\n\n@asynccontextmanager\nasync def lifespan(app: FastAPI):\n    print(f"🚀 {config.name} starting up...")\n    yield\n    print("👋 Shutting down...")\n\n\napp = FastAPI(\n    title="${name}",\n    description="${config.description}",\n    version="0.1.0",\n    lifespan=lifespan,\n)\n\napp.add_middleware(\n    CORSMiddleware,\n    allow_origins=["*"],\n    allow_credentials=True,\n    allow_methods=["*"],\n    allow_headers=["*"],\n)\n\n\n@app.get("/health")\nasync def health_check():\n    return {"status": "ok", "service": "${name}"}\n\n\napp.include_router(items.router, prefix="/api")\n`,
          language: 'python',
          isGenerated: true,
        },
        {
          name: 'config.py',
          type: 'file',
          path: 'src/config.py',
          content: `from pydantic_settings import BaseSettings\n\n\nclass Settings(BaseSettings):\n    environment: str = "development"\n    debug: bool = True\n    port: int = 8000\n    database_url: str = "sqlite:///./app.db"\n    secret_key: str = "change-me-in-production"\n\n    class Config:\n        env_file = ".env"\n\n\nsettings = Settings()\n`,
          language: 'python',
          isGenerated: true,
        },
        {
          name: 'routers',
          type: 'directory',
          path: 'src/routers',
          children: [
            {
              name: '__init__.py',
              type: 'file',
              path: 'src/routers/__init__.py',
              content: '',
              language: 'python',
              isGenerated: true,
            },
            {
              name: 'items.py',
              type: 'file',
              path: 'src/routers/items.py',
              content: `from fastapi import APIRouter, HTTPException\nfrom pydantic import BaseModel\nfrom typing import Optional\n\nrouter = APIRouter(prefix="/items", tags=["items"])\n\n\nclass Item(BaseModel):\n    id: Optional[int] = None\n    name: str\n    description: Optional[str] = None\n    price: float = 0.0\n\n\n# In-memory storage (replace with DB)\ndb: list[Item] = []\n\n\n@router.get("/")\nasync def list_items() -> dict:\n    return {"items": db, "total": len(db)}\n\n\n@router.post("/", status_code=201)\nasync def create_item(item: Item) -> Item:\n    item.id = len(db) + 1\n    db.append(item)\n    return item\n\n\n@router.get("/{item_id}")\nasync def get_item(item_id: int) -> Item:\n    item = next((i for i in db if i.id == item_id), None)\n    if not item:\n        raise HTTPException(status_code=404, detail="Item not found")\n    return item\n\n\n@router.delete("/{item_id}")\nasync def delete_item(item_id: int) -> dict:\n    global db\n    db = [i for i in db if i.id != item_id]\n    return {"message": "Deleted"}\n`,
              language: 'python',
              isGenerated: true,
            }
          ]
        }
      ]
    });

  } else if (stack === 'nextjs') {
    files.push({
      name: 'package.json',
      type: 'file',
      path: 'package.json',
      content: getPackageJson(config),
      language: 'json',
      isGenerated: true,
    });

    files.push({
      name: 'tsconfig.json',
      type: 'file',
      path: 'tsconfig.json',
      content: JSON.stringify({
        compilerOptions: {
          target: "es5", lib: ["dom", "dom.iterable", "esnext"],
          allowJs: true, skipLibCheck: true, strict: true,
          noEmit: true, esModuleInterop: true, module: "esnext",
          moduleResolution: "bundler", resolveJsonModule: true,
          isolatedModules: true, jsx: "preserve", incremental: true,
          plugins: [{ name: "next" }],
          paths: { "@/*": ["./src/*"] }
        },
        include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
        exclude: ["node_modules"]
      }, null, 2),
      language: 'json',
      isGenerated: true,
    });

    files.push({
      name: 'next.config.js',
      type: 'file',
      path: 'next.config.js',
      content: `/** @type {import('next').NextConfig} */\nconst nextConfig = {\n  reactStrictMode: true,\n  swcMinify: true,\n  images: {\n    domains: [],\n  },\n  env: {\n    APP_NAME: "${name}",\n  },\n}\n\nmodule.exports = nextConfig\n`,
      language: 'javascript',
      isGenerated: true,
    });

    files.push({
      name: 'src',
      type: 'directory',
      path: 'src',
      children: [
        {
          name: 'app',
          type: 'directory',
          path: 'src/app',
          children: [
            {
              name: 'layout.tsx',
              type: 'file',
              path: 'src/app/layout.tsx',
              content: `import type { Metadata } from 'next'\nimport { Inter } from 'next/font/google'\nimport './globals.css'\n\nconst inter = Inter({ subsets: ['latin'] })\n\nexport const metadata: Metadata = {\n  title: '${name}',\n  description: '${config.description}',\n}\n\nexport default function RootLayout({\n  children,\n}: {\n  children: React.ReactNode\n}) {\n  return (\n    <html lang="en">\n      <body className={inter.className}>{children}</body>\n    </html>\n  )\n}\n`,
              language: 'typescript',
              isGenerated: true,
            },
            {
              name: 'page.tsx',
              type: 'file',
              path: 'src/app/page.tsx',
              content: `export default function Home() {\n  return (\n    <main className="min-h-screen p-24">\n      <h1 className="text-4xl font-bold">${name}</h1>\n      <p className="mt-4 text-gray-500">${config.description}</p>\n    </main>\n  )\n}\n`,
              language: 'typescript',
              isGenerated: true,
            },
            {
              name: 'globals.css',
              type: 'file',
              path: 'src/app/globals.css',
              content: `@tailwind base;\n@tailwind components;\n@tailwind utilities;\n`,
              language: 'css',
              isGenerated: true,
            },
          ]
        }
      ]
    });
  } else {
    // Generic fallback for other stacks
    files.push({
      name: 'package.json',
      type: 'file',
      path: 'package.json',
      content: getPackageJson(config),
      language: 'json',
      isGenerated: true,
    });

    files.push({
      name: 'src',
      type: 'directory',
      path: 'src',
      children: [
        {
          name: 'index.' + (stack === 'vue' ? 'ts' : stack === 'svelte' ? 'ts' : 'js'),
          type: 'file',
          path: 'src/index.' + (stack === 'vue' ? 'ts' : 'js'),
          content: `// ${name}\n// ${config.description}\n\nconsole.log('${name} starting...')\n`,
          language: stack === 'vue' ? 'typescript' : 'javascript',
          isGenerated: true,
        }
      ]
    });
  }

  // Optional: Docker
  if (includeDocker) {
    files.push({
      name: 'Dockerfile',
      type: 'file',
      path: 'Dockerfile',
      content: getDockerfile(config),
      language: 'dockerfile',
      isGenerated: true,
    });

    files.push({
      name: '.dockerignore',
      type: 'file',
      path: '.dockerignore',
      content: `node_modules\nnpm-debug.log\ndist\nbuild\n.git\n.env\ncoverage\n*.test.*\n`,
      language: 'text',
      isGenerated: true,
    });
  }

  // Optional: CI/CD
  if (includeCI) {
    files.push({
      name: '.github',
      type: 'directory',
      path: '.github',
      children: [
        {
          name: 'workflows',
          type: 'directory',
          path: '.github/workflows',
          children: [
            {
              name: 'ci.yml',
              type: 'file',
              path: '.github/workflows/ci.yml',
              content: getCIWorkflow(config),
              language: 'yaml',
              isGenerated: true,
            }
          ]
        }
      ]
    });
  }

  // Optional: Tests
  if (includeTests) {
    const testContent = stack.startsWith('react') 
      ? `import { describe, it, expect } from 'vitest'\nimport { render, screen } from '@testing-library/react'\nimport App from '../src/App'\n\ndescribe('App', () => {\n  it('renders without crashing', () => {\n    render(<App />)\n    expect(document.body).toBeTruthy()\n  })\n\n  it('displays app title', () => {\n    render(<App />)\n    expect(screen.getByRole('heading')).toBeDefined()\n  })\n})\n`
      : stack === 'node-express'
      ? `const request = require('supertest')\nconst app = require('../src/index')\n\ndescribe('Health Check', () => {\n  test('GET /health returns 200', async () => {\n    const res = await request(app).get('/health')\n    expect(res.statusCode).toBe(200)\n    expect(res.body.status).toBe('ok')\n  })\n})\n\ndescribe('API Routes', () => {\n  test('GET /api returns welcome message', async () => {\n    const res = await request(app).get('/api')\n    expect(res.statusCode).toBe(200)\n    expect(res.body.message).toBeDefined()\n  })\n})\n`
      : stack.startsWith('python')
      ? `import pytest\nfrom fastapi.testclient import TestClient\nfrom src.main import app\n\nclient = TestClient(app)\n\n\ndef test_health_check():\n    response = client.get("/health")\n    assert response.status_code == 200\n    assert response.json()["status"] == "ok"\n\n\ndef test_list_items():\n    response = client.get("/api/items/")\n    assert response.status_code == 200\n    assert "items" in response.json()\n`
      : `// Tests for ${name}\n\ntest('basic test', () => {\n  expect(true).toBe(true)\n})\n`;

    files.push({
      name: stack.startsWith('python') ? 'tests' : '__tests__',
      type: 'directory',
      path: stack.startsWith('python') ? 'tests' : '__tests__',
      children: [
        {
          name: stack.startsWith('python') ? 'test_main.py' : stack.startsWith('react') ? 'App.test.tsx' : 'app.test.js',
          type: 'file',
          path: (stack.startsWith('python') ? 'tests/test_main.py' : stack.startsWith('react') ? '__tests__/App.test.tsx' : '__tests__/app.test.js'),
          content: testContent,
          language: stack.startsWith('python') ? 'python' : stack.startsWith('react') ? 'typescript' : 'javascript',
          isGenerated: true,
        }
      ]
    });
  }

  return files;
}

// ─── Count Files ──────────────────────────────────────────────────────────────

function countFiles(nodes: FileNode[]): number {
  let count = 0;
  for (const node of nodes) {
    if (node.type === 'file') count++;
    if (node.children) count += countFiles(node.children);
  }
  return count;
}

function estimateLines(nodes: FileNode[]): number {
  let lines = 0;
  for (const node of nodes) {
    if (node.type === 'file' && node.content) {
      lines += node.content.split('\n').length;
    }
    if (node.children) lines += estimateLines(node.children);
  }
  return lines;
}

// ─── Main Generator Function ──────────────────────────────────────────────────

export async function generateProject(
  config: ProjectConfig,
  onProgress: (msg: string, progress: number, file?: string) => void
): Promise<GeneratedProject> {
  
  onProgress('Analyzing project requirements...', 10);
  await sleep(300);
  
  onProgress('Designing project architecture...', 20);
  await sleep(400);
  
  onProgress(`Setting up ${config.stack} project structure...`, 35);
  await sleep(300);
  
  onProgress('Generating source files...', 50);
  const files = generateFileTree(config);
  await sleep(200);
  
  onProgress('Generating README documentation...', 70);
  const readme = getReadme(config);
  await sleep(200);
  
  onProgress('Finalizing project...', 90);
  await sleep(200);
  
  const totalFiles = countFiles(files);
  const estimatedLines = estimateLines(files);
  
  onProgress('Project ready!', 100);
  
  return {
    config,
    files,
    readme,
    totalFiles,
    estimatedLines,
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ─── AI-Enhanced Description (Transformers.js) ────────────────────────────────

export async function enhanceWithAI(
  userPrompt: string,
  onToken: (token: string) => void,
  onComplete: (result: Partial<ProjectConfig>) => void
): Promise<void> {
  // We'll use a prompt-to-config parser approach
  // This parses the user's natural language and extracts config
  const result = parseNaturalLanguage(userPrompt);
  
  // Simulate streaming
  const output = JSON.stringify(result, null, 2);
  for (const char of output) {
    onToken(char);
    await sleep(8);
  }
  
  onComplete(result);
}

function parseNaturalLanguage(prompt: string): Partial<ProjectConfig> {
  const lower = prompt.toLowerCase();
  
  // Detect stack
  let stack: ProjectStack = 'react-ts';
  if (lower.includes('next') || lower.includes('nextjs')) stack = 'nextjs';
  else if (lower.includes('vue')) stack = 'vue';
  else if (lower.includes('svelte')) stack = 'svelte';
  else if (lower.includes('express') || lower.includes('node api') || lower.includes('rest api')) stack = 'node-express';
  else if (lower.includes('fastify')) stack = 'node-fastify';
  else if (lower.includes('fastapi') || lower.includes('python api')) stack = 'python-fastapi';
  else if (lower.includes('flask')) stack = 'python-flask';
  else if (lower.includes('rust')) stack = 'rust-cli';
  else if (lower.includes('go ') || lower.includes('golang')) stack = 'go-api';
  else if (lower.includes('html') || lower.includes('static')) stack = 'static-html';
  else if (lower.includes('react')) stack = 'react-ts';
  
  // Detect features
  const features: string[] = [];
  if (lower.includes('auth')) features.push('User authentication & authorization');
  if (lower.includes('dashboard')) features.push('Interactive dashboard');
  if (lower.includes('api')) features.push('RESTful API endpoints');
  if (lower.includes('database') || lower.includes('db')) features.push('Database integration');
  if (lower.includes('real-time') || lower.includes('realtime') || lower.includes('websocket')) features.push('Real-time updates');
  if (lower.includes('dark') || lower.includes('theme')) features.push('Dark/Light mode theming');
  if (lower.includes('mobile') || lower.includes('responsive')) features.push('Responsive mobile design');
  if (lower.includes('search')) features.push('Search functionality');
  if (lower.includes('upload') || lower.includes('file')) features.push('File upload support');
  if (lower.includes('notification')) features.push('Notification system');
  if (features.length === 0) features.push('Clean, modern UI', 'Type-safe codebase', 'Production-ready setup');
  
  return {
    stack,
    features,
    includeCI: lower.includes('ci') || lower.includes('action') || lower.includes('deploy'),
    includeDocker: lower.includes('docker') || lower.includes('container'),
    includeTests: lower.includes('test') || lower.includes('spec'),
  };
}
