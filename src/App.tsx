import { useState, useCallback } from 'react';
import { Landing } from './components/Landing';
import { ConfigureForm } from './components/ConfigureForm';
import { GeneratingView } from './components/GeneratingView';
import { ProjectPreview } from './components/ProjectPreview';
import { PushToGitHub } from './components/PushToGitHub';
import { generateProject } from './lib/aiEngine';
import type {
  AppView,
  ProjectConfig,
  GeneratedProject,
  GenerationProgress,
  PushResult,
} from './types';

const INITIAL_PROGRESS: GenerationProgress = {
  phase: 'idle',
  message: 'Ready',
  progress: 0,
};

function App() {
  const [view, setView] = useState<AppView>('landing');
  const [config, setConfig] = useState<ProjectConfig | null>(null);
  const [project, setProject] = useState<GeneratedProject | null>(null);
  const [progress, setProgress] = useState<GenerationProgress>(INITIAL_PROGRESS);
  const [_pushResult, setPushResult] = useState<PushResult | null>(null);

  const handleStartConfig = () => {
    setView('configure');
  };

  const handleGenerate = useCallback(async (cfg: ProjectConfig) => {
    setConfig(cfg);
    setView('generating');
    setProgress({ phase: 'planning', message: 'Analyzing requirements...', progress: 0 });

    try {
      const result = await generateProject(cfg, (message, prog, currentFile) => {
        // Map progress to phases
        let phase: GenerationProgress['phase'] = 'planning';
        if (prog < 20) phase = 'planning';
        else if (prog < 40) phase = 'generating-structure';
        else if (prog < 70) phase = 'generating-files';
        else if (prog < 85) phase = 'generating-readme';
        else if (prog < 100) phase = 'finalizing';
        else phase = 'complete';

        setProgress({
          phase,
          message,
          progress: prog,
          currentFile,
        });
      });

      setProject(result);
      
      // Small delay before switching to preview
      await new Promise(r => setTimeout(r, 800));
      setView('preview');
    } catch (error) {
      setProgress({
        phase: 'error',
        message: error instanceof Error ? error.message : 'Generation failed',
        progress: 0,
      });
    }
  }, []);

  const handlePushComplete = (result: PushResult) => {
    setPushResult(result);
  };

  return (
    <div className="min-h-screen bg-dark-950">
      {view === 'landing' && (
        <Landing onStart={handleStartConfig} />
      )}

      {view === 'configure' && (
        <ConfigureForm
          onGenerate={handleGenerate}
          onBack={() => setView('landing')}
        />
      )}

      {view === 'generating' && (
        <GeneratingView
          progress={progress}
          projectName={config?.name || 'project'}
        />
      )}

      {view === 'preview' && project && (
        <ProjectPreview
          project={project}
          onPush={() => setView('push')}
          onBack={() => setView('configure')}
        />
      )}

      {view === 'push' && project && (
        <PushToGitHub
          project={project}
          onBack={() => setView('preview')}
          onComplete={handlePushComplete}
        />
      )}
    </div>
  );
}

export default App;
