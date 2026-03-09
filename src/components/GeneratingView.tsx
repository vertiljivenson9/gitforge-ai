import React, { useEffect } from 'react';
import { Hammer, Sparkles, Code2, FileText, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import type { GenerationProgress, GenerationPhase } from '../types';

interface GeneratingViewProps {
  progress: GenerationProgress;
  projectName: string;
}

const PHASE_ICONS: Record<GenerationPhase, React.ReactNode> = {
  idle: <Sparkles className="w-5 h-5" />,
  'loading-model': <Loader2 className="w-5 h-5 animate-spin" />,
  planning: <Sparkles className="w-5 h-5" />,
  'generating-structure': <Code2 className="w-5 h-5" />,
  'generating-files': <FileText className="w-5 h-5" />,
  'generating-readme': <FileText className="w-5 h-5" />,
  finalizing: <Hammer className="w-5 h-5" />,
  complete: <CheckCircle2 className="w-5 h-5" />,
  error: <AlertCircle className="w-5 h-5" />,
};

const PHASE_LABELS: Record<GenerationPhase, string> = {
  idle: 'Starting...',
  'loading-model': 'Loading AI Model',
  planning: 'Planning Architecture',
  'generating-structure': 'Generating Structure',
  'generating-files': 'Writing Files',
  'generating-readme': 'Writing Documentation',
  finalizing: 'Finalizing',
  complete: 'Complete!',
  error: 'Error',
};

const PHASES_ORDER: GenerationPhase[] = [
  'planning',
  'generating-structure',
  'generating-files',
  'generating-readme',
  'finalizing',
  'complete',
];

// Fun loading messages
const FUN_MESSAGES = [
  "Consulting the ancient scrolls of Stack Overflow...",
  "Teaching the AI what semicolons are for...",
  "Arguing with the linter (the AI always loses)...",
  "Generating 200+ lines of boilerplate you'll never read...",
  "Copying from GPT, fixing with Copilot, praying to Stack Overflow...",
  "Adding TODO comments for future you to ignore...",
  "Writing tests that test if tests can be tested...",
  "Making sure the README has enough badges...",
  "Brewing digital coffee for the servers...",
  "Convincing TypeScript that `any` is not the answer...",
];

export function GeneratingView({ progress, projectName }: GeneratingViewProps) {
  const [funIndex, setFunIndex] = React.useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setFunIndex(i => (i + 1) % FUN_MESSAGES.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const currentPhaseIndex = PHASES_ORDER.indexOf(progress.phase);
  const isComplete = progress.phase === 'complete';
  const isError = progress.phase === 'error';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-dark-950 px-4">
      <div className="w-full max-w-lg space-y-8">
        {/* Main Icon */}
        <div className="text-center">
          <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-2xl transition-all duration-500 ${
            isComplete 
              ? 'bg-green-500/20 border border-green-500/50 shadow-green-500/20' 
              : isError
              ? 'bg-red-500/20 border border-red-500/50'
              : 'bg-forge-600/20 border border-forge-500/50 shadow-forge-500/20 animate-pulse-slow'
          }`}>
            {isComplete ? (
              <CheckCircle2 className="w-10 h-10 text-green-400" />
            ) : isError ? (
              <AlertCircle className="w-10 h-10 text-red-400" />
            ) : (
              <Hammer className="w-10 h-10 text-forge-400" />
            )}
          </div>

          <h1 className="text-2xl font-bold text-white mb-2">
            {isComplete ? '🎉 Project Forged!' : isError ? 'Generation Failed' : `Forging ${projectName}...`}
          </h1>

          <p className="text-dark-400 text-sm min-h-[1.5rem] transition-all duration-500">
            {isComplete ? 'Your project is ready to preview and push to GitHub' :
             isError ? progress.message :
             FUN_MESSAGES[funIndex]}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-dark-500">
            <span>{progress.message}</span>
            <span className={isComplete ? 'text-green-400' : 'text-forge-400'}>{progress.progress}%</span>
          </div>
          <div className="progress-bar">
            <div
              className={`progress-fill transition-all duration-700 ease-out ${
                isComplete ? 'bg-gradient-to-r from-green-500 to-emerald-400' : ''
              }`}
              style={{ width: `${progress.progress}%` }}
            />
          </div>
        </div>

        {/* Phase Steps */}
        <div className="card p-5 space-y-3">
          {PHASES_ORDER.map((phase, i) => {
            const isDone = isComplete || i < currentPhaseIndex;
            const isActive = phase === progress.phase;
            const isPending = !isDone && !isActive;

            return (
              <div key={phase} className={`flex items-center gap-3 transition-all duration-300 ${
                isPending ? 'opacity-30' : 'opacity-100'
              }`}>
                {/* Icon */}
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all ${
                  isDone ? 'bg-green-500/20 text-green-400' :
                  isActive ? 'bg-forge-600/20 text-forge-400' :
                  'bg-dark-700 text-dark-500'
                }`}>
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : isActive ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    PHASE_ICONS[phase]
                  )}
                </div>

                {/* Label */}
                <div className="flex-1 min-w-0">
                  <div className={`text-sm font-medium ${
                    isDone ? 'text-green-300' :
                    isActive ? 'text-white' :
                    'text-dark-500'
                  }`}>
                    {PHASE_LABELS[phase]}
                  </div>
                  {isActive && progress.currentFile && (
                    <div className="text-xs text-dark-500 font-mono truncate mt-0.5">
                      {progress.currentFile}
                    </div>
                  )}
                </div>

                {/* Status */}
                {isDone && (
                  <span className="text-xs text-green-500 font-medium shrink-0">Done</span>
                )}
                {isActive && (
                  <span className="text-xs text-forge-400 font-medium shrink-0">Running...</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Stream Buffer (live output) */}
        {progress.streamBuffer && !isComplete && (
          <div className="card p-4 bg-dark-900">
            <div className="text-xs text-dark-500 mb-2 font-mono">AI Output</div>
            <pre className="text-xs text-dark-300 font-mono overflow-auto max-h-32 stream-text typing-cursor">
              {progress.streamBuffer}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
