import { Hammer, Github, Zap, Star, Code2, Globe, Lock, Cpu } from 'lucide-react';

interface LandingProps {
  onStart: () => void;
}

export function Landing({ onStart }: LandingProps) {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-dark-800/50 glass sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-forge-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-forge-500/20">
              <Hammer className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-lg text-white">GitForge <span className="gradient-text">AI</span></span>
          </div>
          <div className="flex items-center gap-3">
            <span className="badge-green">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse-slow"></span>
              Free & Unlimited
            </span>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost text-sm"
            >
              <Github className="w-4 h-4" />
              GitHub
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="relative overflow-hidden py-20 md:py-32">
          {/* Background */}
          <div className="absolute inset-0 dot-grid opacity-30" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-forge-600/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/4 w-[300px] h-[300px] bg-purple-600/8 rounded-full blur-3xl" />

          <div className="relative max-w-4xl mx-auto px-4 text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-forge-900/60 border border-forge-700/50 rounded-full text-sm text-forge-300 mb-6 animate-fade-in">
              <Zap className="w-3.5 h-3.5" />
              <span>Powered by AI running entirely in your browser</span>
            </div>

            {/* Headline */}
            <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight animate-slide-up">
              Forge GitHub Projects{' '}
              <span className="gradient-text">with AI</span>
            </h1>

            <p className="text-xl text-dark-300 mb-10 max-w-2xl mx-auto leading-relaxed animate-slide-up">
              Describe your project in plain language. GitForge AI generates a complete, 
              production-ready repository structure — then pushes it directly to GitHub. 
              <strong className="text-dark-100"> Free. Unlimited. No API keys needed.</strong>
            </p>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center animate-slide-up">
              <button
                onClick={onStart}
                className="btn-primary text-lg px-8 py-4 shadow-xl shadow-forge-600/30 hover:scale-105 transition-transform"
              >
                <Hammer className="w-5 h-5" />
                Start Forging
              </button>
              <a
                href="#features"
                className="btn-ghost text-base text-dark-300"
              >
                See how it works ↓
              </a>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap justify-center gap-8 mt-16 text-center animate-fade-in">
              {[
                { label: 'Stacks Supported', value: '12+' },
                { label: 'Files Generated', value: '∞' },
                { label: 'Cost', value: '$0' },
                { label: 'API Keys Required', value: 'None' },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-3xl font-black gradient-text">{stat.value}</div>
                  <div className="text-sm text-dark-400 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Demo Preview */}
        <section className="py-12 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="card-glow overflow-hidden">
              {/* Terminal Header */}
              <div className="flex items-center gap-2 px-4 py-3 bg-dark-800 border-b border-dark-700">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
                </div>
                <span className="text-xs text-dark-400 font-mono ml-2">gitforge-ai — preview</span>
              </div>
              {/* Terminal Content */}
              <div className="p-6 font-mono text-sm">
                <div className="text-dark-400">$ <span className="text-forge-400">gitforge</span> <span className="text-green-400">"React SaaS dashboard with auth and analytics"</span></div>
                <div className="mt-3 space-y-1 text-dark-300">
                  <div><span className="text-forge-500">→</span> Analyzing requirements...</div>
                  <div><span className="text-forge-500">→</span> Selecting stack: <span className="text-blue-400">React + TypeScript + Vite</span></div>
                  <div><span className="text-forge-500">→</span> Generating project structure...</div>
                  <div className="pl-4 space-y-0.5 text-dark-400">
                    <div>📁 src/components/ <span className="text-green-400">(12 files)</span></div>
                    <div>📁 src/hooks/ <span className="text-green-400">(5 files)</span></div>
                    <div>📁 src/pages/ <span className="text-green-400">(8 files)</span></div>
                    <div>📄 .github/workflows/ci.yml</div>
                    <div>📄 Dockerfile</div>
                    <div>📄 README.md</div>
                  </div>
                  <div><span className="text-forge-500">→</span> Pushing to GitHub...</div>
                  <div className="text-green-400 font-semibold">✓ Repository created: github.com/user/saas-dashboard</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="py-20 px-4">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-14">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                Everything you need to <span className="gradient-text">ship faster</span>
              </h2>
              <p className="text-dark-400 text-lg max-w-2xl mx-auto">
                GitForge AI handles the boilerplate so you can focus on what matters — your actual product.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                {
                  icon: <Cpu className="w-5 h-5" />,
                  title: 'AI in Your Browser',
                  desc: 'Transformers.js runs the AI model directly in your browser via WebAssembly. No servers, no API calls, no rate limits.',
                  color: 'forge',
                },
                {
                  icon: <Code2 className="w-5 h-5" />,
                  title: '12+ Project Stacks',
                  desc: 'React, Next.js, Vue, Node.js, Python FastAPI, Go, Rust, and more. Every stack includes proper configs and conventions.',
                  color: 'blue',
                },
                {
                  icon: <Github className="w-5 h-5" />,
                  title: 'Direct GitHub Push',
                  desc: 'Enter your GitHub token and push the entire project directly to a new repository with a single click.',
                  color: 'purple',
                },
                {
                  icon: <Star className="w-5 h-5" />,
                  title: 'Production-Ready',
                  desc: 'Includes CI/CD workflows, Docker configs, tests, proper error handling, and professional README documentation.',
                  color: 'yellow',
                },
                {
                  icon: <Lock className="w-5 h-5" />,
                  title: '100% Private',
                  desc: 'Your GitHub token and project details never leave your browser. Zero telemetry, zero tracking, zero data collection.',
                  color: 'green',
                },
                {
                  icon: <Globe className="w-5 h-5" />,
                  title: 'Works Offline',
                  desc: 'Once the AI model is downloaded, generate projects without internet. Structure generation works instantly offline.',
                  color: 'cyan',
                },
              ].map((feature, i) => (
                <div key={i} className="card p-6 hover:border-dark-600 transition-colors">
                  <div className="w-10 h-10 bg-forge-900/50 border border-forge-700/30 rounded-xl flex items-center justify-center text-forge-400 mb-4">
                    {feature.icon}
                  </div>
                  <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-dark-400 text-sm leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Bottom */}
        <section className="py-20 px-4 text-center">
          <div className="max-w-2xl mx-auto">
            <div className="card-glow p-10">
              <div className="w-16 h-16 bg-gradient-to-br from-forge-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-forge-500/20">
                <Hammer className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-white mb-3">Ready to forge?</h2>
              <p className="text-dark-400 mb-8">From idea to GitHub repository in under 60 seconds.</p>
              <button
                onClick={onStart}
                className="btn-primary text-lg px-10 py-4"
              >
                <Hammer className="w-5 h-5" />
                Start Building Free
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-dark-800 py-6 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-dark-500">
          <div className="flex items-center gap-2">
            <Hammer className="w-3.5 h-3.5 text-forge-500" />
            <span>GitForge AI — Open Source & Free Forever</span>
          </div>
          <div className="flex items-center gap-4">
            <span>Built with Transformers.js + React</span>
            <span>•</span>
            <span>Deployed on Cloudflare Pages</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
