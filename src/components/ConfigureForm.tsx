import React, { useState } from 'react';
import {
  ArrowRight, ArrowLeft, Sparkles, Code2, Settings,
  CheckCircle2, Wand2,
} from 'lucide-react';
import type { ProjectConfig, ProjectStack, ProjectLicense } from '../types';
import { STACK_META, COMMON_FEATURES, EXAMPLE_PROMPTS } from '../lib/constants';

interface ConfigureFormProps {
  onGenerate: (config: ProjectConfig) => void;
  onBack: () => void;
}

export function ConfigureForm({ onGenerate, onBack }: ConfigureFormProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [prompt, setPrompt] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [stack, setStack] = useState<ProjectStack>('react-ts');
  const [features, setFeatures] = useState<string[]>([]);
  const [customFeature, setCustomFeature] = useState('');
  const [license, setLicense] = useState<ProjectLicense>('MIT');
  const [includeCI, setIncludeCI] = useState(true);
  const [includeDocker, setIncludeDocker] = useState(false);
  const [includeTests, setIncludeTests] = useState(true);

  // Fill from example
  const applyExample = (example: typeof EXAMPLE_PROMPTS[0]) => {
    setPrompt(example.prompt);
    setStack(example.stack as ProjectStack);
    const words = example.prompt.toLowerCase();
    const autoFeatures: string[] = [];
    if (words.includes('auth')) autoFeatures.push('User authentication & authorization');
    if (words.includes('dashboard')) autoFeatures.push('Admin dashboard');
    if (words.includes('api')) autoFeatures.push('RESTful API endpoints');
    if (words.includes('analytics')) autoFeatures.push('Analytics & charts');
    setFeatures(autoFeatures);
  };

  // Validate step 1
  const step1Valid = prompt.trim().length >= 10;
  
  // Validate step 2
  const step2Valid = name.trim().length >= 1;

  // Auto-fill name from prompt
  const autoFillName = () => {
    if (!name && prompt) {
      const generated = prompt
        .split(' ')
        .slice(0, 3)
        .join('-')
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '')
        .substring(0, 40);
      setName(generated);
      setDescription(prompt.substring(0, 120));
    }
  };

  const toggleFeature = (feature: string) => {
    setFeatures(prev =>
      prev.includes(feature)
        ? prev.filter(f => f !== feature)
        : [...prev, feature]
    );
  };

  const addCustomFeature = () => {
    if (customFeature.trim() && !features.includes(customFeature.trim())) {
      setFeatures(prev => [...prev, customFeature.trim()]);
      setCustomFeature('');
    }
  };

  const handleSubmit = () => {
    onGenerate({
      name: name.trim(),
      description: description.trim() || prompt.trim().substring(0, 160),
      stack,
      features: features.length > 0 ? features : ['Clean, modern codebase', 'Production-ready setup'],
      license,
      includeCI,
      includeDocker,
      includeTests,
    });
  };

  const selectedStackMeta = STACK_META.find(s => s.id === stack);

  return (
    <div className="min-h-screen bg-dark-950">
      {/* Header */}
      <header className="border-b border-dark-800/50 glass sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <button onClick={onBack} className="btn-ghost text-sm">
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div className="flex items-center gap-2 text-sm">
            {[
              { n: 1, label: 'Describe' },
              { n: 2, label: 'Configure' },
              { n: 3, label: 'Options' },
            ].map(({ n, label }) => (
              <React.Fragment key={n}>
                <button
                  onClick={() => {
                    if (n === 2 && step1Valid) setStep(2);
                    if (n === 3 && step1Valid && step2Valid) setStep(3);
                    if (n === 1) setStep(1);
                  }}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors ${
                    step === n ? 'bg-forge-600 text-white' : 
                    (n < step) ? 'text-forge-400 hover:bg-dark-800' : 
                    'text-dark-500'
                  }`}
                >
                  {n < step ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border text-center text-xs leading-none flex items-center justify-center border-current">{n}</span>
                  )}
                  {label}
                </button>
                {n < 3 && <span className="text-dark-700">→</span>}
              </React.Fragment>
            ))}
          </div>
          <div className="w-16" />
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-10">

        {/* ── Step 1: Describe ── */}
        {step === 1 && (
          <div className="animate-slide-up space-y-6">
            <div className="text-center mb-8">
              <div className="w-14 h-14 bg-forge-900/50 border border-forge-700/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Wand2 className="w-7 h-7 text-forge-400" />
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">Describe your project</h1>
              <p className="text-dark-400">Be as detailed as you want. The AI will understand your intent.</p>
            </div>

            {/* Example prompts */}
            <div>
              <p className="text-xs text-dark-500 uppercase tracking-wider mb-3">Quick examples</p>
              <div className="grid sm:grid-cols-2 gap-3">
                {EXAMPLE_PROMPTS.map((ex) => (
                  <button
                    key={ex.title}
                    onClick={() => applyExample(ex)}
                    className="card p-4 text-left hover:border-forge-700/50 hover:bg-dark-800/50 transition-all group"
                  >
                    <div className="font-medium text-white text-sm mb-1 group-hover:text-forge-300 transition-colors">
                      {ex.title}
                    </div>
                    <div className="text-xs text-dark-500 line-clamp-2">{ex.prompt}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Prompt textarea */}
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Project description *
              </label>
              <textarea
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                placeholder="e.g. A React TypeScript SaaS dashboard with user authentication, Stripe payments, analytics charts, dark mode, and a REST API backend..."
                rows={5}
                className="input-field resize-none font-normal"
              />
              <div className="flex justify-between items-center mt-2">
                <span className="text-xs text-dark-500">Minimum 10 characters</span>
                <span className={`text-xs ${prompt.length >= 10 ? 'text-green-400' : 'text-dark-500'}`}>
                  {prompt.length} chars
                </span>
              </div>
            </div>

            <button
              onClick={() => { autoFillName(); setStep(2); }}
              disabled={!step1Valid}
              className="btn-primary w-full justify-center py-3.5"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ── Step 2: Configure ── */}
        {step === 2 && (
          <div className="animate-slide-up space-y-8">
            <div className="text-center mb-8">
              <div className="w-14 h-14 bg-forge-900/50 border border-forge-700/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Code2 className="w-7 h-7 text-forge-400" />
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">Configure project</h1>
              <p className="text-dark-400">Name your project and choose your tech stack.</p>
            </div>

            {/* Name & Description */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  Repository name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, '-'))}
                  placeholder="my-awesome-project"
                  className="input-field font-mono"
                />
                <p className="text-xs text-dark-500 mt-1">Lowercase letters, numbers, hyphens</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-2">
                  License
                </label>
                <select
                  value={license}
                  onChange={e => setLicense(e.target.value as ProjectLicense)}
                  className="input-field"
                >
                  {(['MIT', 'Apache-2.0', 'GPL-3.0', 'BSD-3-Clause', 'UNLICENSED'] as ProjectLicense[]).map(l => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Short description
              </label>
              <input
                type="text"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="A brief description of your project"
                maxLength={200}
                className="input-field"
              />
            </div>

            {/* Stack Selection */}
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-3">
                Technology Stack *
              </label>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {STACK_META.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setStack(s.id)}
                    className={`card p-3.5 text-left transition-all ${
                      stack === s.id
                        ? 'border-forge-500 bg-forge-900/20 shadow-lg shadow-forge-900/20'
                        : 'hover:border-dark-600 hover:bg-dark-800/30'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-lg">{s.emoji}</span>
                      <span className={`text-sm font-medium ${stack === s.id ? 'text-forge-300' : 'text-white'}`}>
                        {s.label}
                      </span>
                    </div>
                    <p className="text-xs text-dark-500 leading-relaxed">{s.description}</p>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {s.tags.map(tag => (
                        <span key={tag} className="text-xs px-1.5 py-0.5 bg-dark-700 text-dark-400 rounded">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="btn-secondary">
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!step2Valid}
                className="btn-primary flex-1 justify-center"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* ── Step 3: Options ── */}
        {step === 3 && (
          <div className="animate-slide-up space-y-8">
            <div className="text-center mb-8">
              <div className="w-14 h-14 bg-forge-900/50 border border-forge-700/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Settings className="w-7 h-7 text-forge-400" />
              </div>
              <h1 className="text-2xl font-bold text-white mb-2">Project options</h1>
              <p className="text-dark-400">Choose features and extras to include.</p>
            </div>

            {/* Features */}
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-3">
                Features to include
              </label>
              <div className="flex flex-wrap gap-2">
                {COMMON_FEATURES.map(feature => (
                  <button
                    key={feature}
                    onClick={() => toggleFeature(feature)}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-all border ${
                      features.includes(feature)
                        ? 'bg-forge-600/20 border-forge-500 text-forge-300'
                        : 'bg-dark-800 border-dark-600 text-dark-400 hover:border-dark-500'
                    }`}
                  >
                    {features.includes(feature) && <span className="mr-1">✓</span>}
                    {feature}
                  </button>
                ))}
              </div>
              {/* Custom feature */}
              <div className="flex gap-2 mt-3">
                <input
                  type="text"
                  value={customFeature}
                  onChange={e => setCustomFeature(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addCustomFeature()}
                  placeholder="Add custom feature..."
                  className="input-field text-sm"
                />
                <button onClick={addCustomFeature} className="btn-secondary shrink-0">
                  Add
                </button>
              </div>
              {/* Custom features list */}
              {features.filter(f => !COMMON_FEATURES.includes(f)).length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {features.filter(f => !COMMON_FEATURES.includes(f)).map(f => (
                    <span key={f} className="px-3 py-1.5 rounded-lg text-sm bg-purple-600/20 border border-purple-500 text-purple-300 flex items-center gap-1.5">
                      {f}
                      <button onClick={() => toggleFeature(f)} className="hover:text-white">×</button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Toggles */}
            <div className="card p-5 space-y-4">
              <h3 className="text-sm font-medium text-dark-300 mb-1">Extras</h3>
              {[
                { label: 'GitHub Actions CI/CD', desc: 'Automated build, test, and deploy workflows', value: includeCI, onChange: setIncludeCI },
                { label: 'Docker Support', desc: 'Dockerfile and .dockerignore for containerization', value: includeDocker, onChange: setIncludeDocker },
                { label: 'Test Setup', desc: 'Testing framework configuration and example tests', value: includeTests, onChange: setIncludeTests },
              ].map(opt => (
                <label key={opt.label} className="flex items-start gap-3 cursor-pointer group">
                  <div
                    onClick={() => opt.onChange(!opt.value)}
                    className={`mt-0.5 w-10 h-5.5 rounded-full transition-colors relative flex-shrink-0 cursor-pointer ${
                      opt.value ? 'bg-forge-600' : 'bg-dark-600'
                    }`}
                    style={{ width: '2.5rem', height: '1.25rem' }}
                  >
                    <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
                      opt.value ? 'translate-x-5' : 'translate-x-0.5'
                    }`} />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-white">{opt.label}</div>
                    <div className="text-xs text-dark-500">{opt.desc}</div>
                  </div>
                </label>
              ))}
            </div>

            {/* Summary */}
            <div className="card p-5 bg-forge-900/10 border-forge-700/30">
              <h3 className="text-sm font-semibold text-forge-300 mb-3">Project Summary</h3>
              <div className="grid grid-cols-2 gap-y-2 text-sm">
                <span className="text-dark-400">Name</span>
                <span className="text-white font-mono">{name}</span>
                <span className="text-dark-400">Stack</span>
                <span className="text-white">{selectedStackMeta?.emoji} {selectedStackMeta?.label}</span>
                <span className="text-dark-400">License</span>
                <span className="text-white">{license}</span>
                <span className="text-dark-400">Features</span>
                <span className="text-forge-300">{features.length} selected</span>
                <span className="text-dark-400">Extras</span>
                <span className="text-white text-xs">
                  {[includeCI && 'CI', includeDocker && 'Docker', includeTests && 'Tests']
                    .filter(Boolean).join(' · ') || 'None'}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="btn-secondary">
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <button
                onClick={handleSubmit}
                className="btn-primary flex-1 justify-center py-4 text-base"
              >
                <Sparkles className="w-5 h-5" />
                Generate Project
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
