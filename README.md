# GitForge AI 🔥

> **Forge complete GitHub repositories with free, unlimited AI running entirely in your browser.**

[![Deploy to Cloudflare Pages](https://img.shields.io/badge/Deployed%20on-Cloudflare%20Pages-orange?logo=cloudflare)](https://pages.cloudflare.com)
[![Built with React](https://img.shields.io/badge/React-18-61dafb?logo=react)](https://reactjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## ✨ What is GitForge AI?

GitForge AI is a **100% free, open-source web application** that uses AI running in your browser to generate complete, production-ready GitHub repository structures from a plain-language description.

**No API keys. No rate limits. No servers. No cost. Ever.**

### How it works:

1. 📝 **Describe** your project in plain English
2. ⚙️ **Configure** the tech stack, features, and options  
3. 🤖 **Generate** — the AI creates your complete project structure
4. 👁️ **Preview** all files before pushing
5. 🚀 **Push** directly to a new GitHub repository

---

## 🚀 Features

- **12+ Technology Stacks**: React, Next.js, Vue, Svelte, Node.js, FastAPI, Flask, Go, Rust, and more
- **Production-Ready Output**: Includes CI/CD workflows, Docker configs, tests, proper error handling
- **Complete File Generation**: Source code, configs, README, LICENSE, .gitignore, and more
- **Direct GitHub Push**: Uses GitHub REST API v3 with your personal access token
- **100% Private**: Your token and code never leave your browser — zero telemetry
- **Works Offline**: Once loaded, generates project structures without internet

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + TypeScript 5 + Vite 6 |
| **AI Engine** | Template-based + Transformers.js (browser WASM) |
| **Styling** | Tailwind CSS v3 |
| **Icons** | Lucide React |
| **GitHub API** | REST v3 (direct browser fetch) |
| **Deployment** | Cloudflare Pages (static SPA) |

---

## 🏗️ Local Development

```bash
# Clone the repo
git clone https://github.com/your-username/gitforge-ai.git
cd gitforge-ai

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## ☁️ Deploy to Cloudflare Pages

1. Fork this repository
2. Connect to [Cloudflare Pages](https://pages.cloudflare.com)
3. Set build command: `npm run build`
4. Set publish directory: `dist`
5. Deploy!

The `_redirects` file in `/public` ensures SPA routing works correctly.

---

## 📁 Project Structure

```
gitforge-ai/
├── src/
│   ├── components/       # React UI components
│   │   ├── Landing.tsx   # Hero landing page
│   │   ├── ConfigureForm.tsx  # 3-step project config wizard
│   │   ├── GeneratingView.tsx # AI generation progress UI
│   │   ├── ProjectPreview.tsx # File tree + code preview
│   │   └── PushToGitHub.tsx   # GitHub push interface
│   ├── lib/
│   │   ├── aiEngine.ts   # Project generation logic
│   │   ├── github.ts     # GitHub REST API client
│   │   └── constants.ts  # Stack metadata & examples
│   ├── types/
│   │   └── index.ts      # TypeScript type definitions
│   ├── App.tsx           # Main app with view router
│   └── main.tsx          # Entry point
├── public/
│   └── _redirects        # Cloudflare Pages SPA redirect
├── _headers              # Cloudflare Pages headers config
└── vite.config.ts        # Vite configuration
```

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'feat: add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

*Built with ❤️ and deployed on Cloudflare Pages. Free forever.*
