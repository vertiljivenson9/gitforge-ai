import { useState } from 'react';
import {
  Github, Lock, Unlock, ArrowLeft, CheckCircle2,
  AlertCircle, Loader2, ExternalLink, Eye, EyeOff, Key,
  Upload
} from 'lucide-react';
import type { GitHubUser, PushResult, GeneratedProject } from '../types';
import { validateToken, pushToGitHub } from '../lib/github';

interface PushToGitHubProps {
  project: GeneratedProject;
  onBack: () => void;
  onComplete: (result: PushResult) => void;
}

export function PushToGitHub({ project, onBack, onComplete }: PushToGitHubProps) {
  const [token, setToken] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [isPrivate, setIsPrivate] = useState(false);
  const [user, setUser] = useState<GitHubUser | null>(null);
  const [validating, setValidating] = useState(false);
  const [pushing, setPushing] = useState(false);
  const [pushProgress, setPushProgress] = useState({ message: '', progress: 0 });
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PushResult | null>(null);

  const handleValidateToken = async () => {
    if (!token.trim()) return;
    setValidating(true);
    setError(null);
    setUser(null);
    try {
      const res = await validateToken(token.trim());
      if (res.valid && res.user) {
        setUser(res.user);
      } else {
        setError(res.error || 'Invalid token');
      }
    } catch (e) {
      setError('Failed to validate token');
    } finally {
      setValidating(false);
    }
  };

  const handlePush = async () => {
    if (!user || !token) return;
    setPushing(true);
    setError(null);
    
    try {
      const res = await pushToGitHub(
        token,
        project.config,
        project.files,
        isPrivate,
        (msg, progress) => {
          setPushProgress({ message: msg, progress });
        }
      );
      
      setResult(res);
      if (res.success) {
        onComplete(res);
      } else {
        setError(res.error || 'Push failed');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setPushing(false);
    }
  };

  if (result?.success) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center px-4">
        <div className="max-w-lg w-full">
          <div className="card-glow p-8 text-center animate-slide-up">
            {/* Success Animation */}
            <div className="w-20 h-20 bg-green-500/20 border border-green-500/50 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-green-400" />
            </div>

            <h1 className="text-3xl font-black text-white mb-2">Repository Created! 🎉</h1>
            <p className="text-dark-400 mb-8">
              Your project is now live on GitHub with {result.filesCreated} files.
            </p>

            {/* Repo Link */}
            <a
              href={result.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between p-4 bg-dark-800 border border-dark-700 rounded-xl hover:border-forge-600/50 hover:bg-dark-700 transition-all group mb-6"
            >
              <div className="flex items-center gap-3">
                <Github className="w-5 h-5 text-dark-400 group-hover:text-white" />
                <span className="font-mono text-sm text-dark-200 group-hover:text-white truncate">
                  {result.repoUrl?.replace('https://github.com/', '')}
                </span>
              </div>
              <ExternalLink className="w-4 h-4 text-dark-500 group-hover:text-forge-400 shrink-0" />
            </a>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { label: 'Files', value: result.filesCreated },
                { label: 'Branch', value: 'main' },
                { label: 'Status', value: isPrivate ? '🔒 Private' : '🌐 Public' },
              ].map(stat => (
                <div key={stat.label} className="bg-dark-800 rounded-xl p-3">
                  <div className="text-lg font-bold text-white">{stat.value}</div>
                  <div className="text-xs text-dark-500">{stat.label}</div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <a
                href={result.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary flex-1 justify-center"
              >
                <Github className="w-4 h-4" />
                Open Repository
              </a>
              <button
                onClick={() => window.location.reload()}
                className="btn-secondary"
              >
                New Project
              </button>
            </div>

            <p className="mt-6 text-xs text-dark-600">
              🔥 Generated & deployed with <strong className="text-forge-500">GitForge AI</strong>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dark-950">
      {/* Header */}
      <header className="border-b border-dark-800/50 glass sticky top-0 z-50">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <button onClick={onBack} className="btn-ghost text-sm" disabled={pushing}>
            <ArrowLeft className="w-4 h-4" />
            Back to Preview
          </button>
          <div className="flex-1" />
          <div className="text-sm text-dark-500">
            {project.totalFiles} files ready
          </div>
        </div>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-10 space-y-8">
        
        <div className="text-center">
          <div className="w-16 h-16 bg-dark-800 border border-dark-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Github className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Push to GitHub</h1>
          <p className="text-dark-400">
            Enter your GitHub Personal Access Token to create and push the repository.
          </p>
        </div>

        {/* Token Input */}
        <div className="card p-6 space-y-4">
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-dark-300 mb-2">
              <Key className="w-3.5 h-3.5" />
              GitHub Personal Access Token
            </label>
            <div className="relative">
              <input
                type={showToken ? 'text' : 'password'}
                value={token}
                onChange={e => { setToken(e.target.value); setUser(null); setError(null); }}
                onKeyDown={e => e.key === 'Enter' && handleValidateToken()}
                placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                className="input-field font-mono pr-20"
                disabled={pushing}
              />
              <button
                type="button"
                onClick={() => setShowToken(!showToken)}
                className="absolute right-10 top-1/2 -translate-y-1/2 text-dark-500 hover:text-dark-300"
              >
                {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={handleValidateToken}
                disabled={!token.trim() || validating}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-500 hover:text-forge-400 disabled:opacity-30"
                title="Validate token"
              >
                {validating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Token Instructions */}
          <div className="bg-dark-800/50 rounded-xl p-4 text-sm">
            <p className="text-dark-400 mb-2 font-medium">How to get a token:</p>
            <ol className="text-dark-500 space-y-1 text-xs list-decimal list-inside">
              <li>Go to GitHub → Settings → Developer settings</li>
              <li>Personal access tokens → Tokens (classic)</li>
              <li>Generate new token → Select <code className="text-forge-400">repo</code> scope</li>
              <li>Copy and paste the token above</li>
            </ol>
            <a
              href="https://github.com/settings/tokens/new?scopes=repo&description=GitForge+AI"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-forge-400 hover:text-forge-300 mt-2 text-xs"
            >
              Open GitHub token page
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* User Info */}
          {user && (
            <div className="flex items-center gap-3 p-3 bg-green-900/20 border border-green-700/30 rounded-xl animate-fade-in">
              <img src={user.avatar_url} alt={user.login} className="w-10 h-10 rounded-full" />
              <div>
                <div className="text-sm font-medium text-white">{user.name || user.login}</div>
                <div className="text-xs text-green-400">
                  @{user.login} · {user.public_repos} public repos
                </div>
              </div>
              <CheckCircle2 className="w-5 h-5 text-green-400 ml-auto" />
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-900/20 border border-red-700/30 rounded-xl text-red-300 text-sm animate-fade-in">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}
        </div>

        {/* Repo Settings */}
        {user && (
          <div className="card p-6 space-y-4 animate-slide-up">
            <h3 className="text-sm font-medium text-dark-300">Repository Settings</h3>
            
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-white">Repository Name</div>
                <div className="font-mono text-xs text-dark-400">{user.login}/{project.config.name}</div>
              </div>
              <span className="badge-purple">{project.config.stack}</span>
            </div>

            <div className="border-t border-dark-700 pt-4">
              <label className="flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-2">
                  {isPrivate ? (
                    <Lock className="w-4 h-4 text-yellow-400" />
                  ) : (
                    <Unlock className="w-4 h-4 text-green-400" />
                  )}
                  <div>
                    <div className="text-sm text-white">{isPrivate ? 'Private' : 'Public'} repository</div>
                    <div className="text-xs text-dark-500">
                      {isPrivate ? 'Only you can see this repository' : 'Anyone can see this repository'}
                    </div>
                  </div>
                </div>
                <div
                  onClick={() => setIsPrivate(!isPrivate)}
                  className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${
                    isPrivate ? 'bg-yellow-500' : 'bg-forge-600'
                  }`}
                >
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
                    isPrivate ? 'translate-x-5' : 'translate-x-0.5'
                  }`} />
                </div>
              </label>
            </div>
          </div>
        )}

        {/* Push Progress */}
        {pushing && (
          <div className="card p-5 animate-slide-up">
            <div className="flex items-center gap-3 mb-3">
              <Loader2 className="w-5 h-5 text-forge-400 animate-spin" />
              <span className="text-sm text-white">{pushProgress.message}</span>
            </div>
            <div className="progress-bar">
              <div
                className="progress-fill transition-all duration-500"
                style={{ width: `${pushProgress.progress}%` }}
              />
            </div>
            <div className="text-right text-xs text-forge-400 mt-1">{pushProgress.progress}%</div>
          </div>
        )}

        {/* Push Button */}
        {user && !pushing && (
          <button
            onClick={handlePush}
            className="btn-primary w-full justify-center py-4 text-base shadow-xl shadow-forge-600/20 animate-slide-up"
          >
            <Upload className="w-5 h-5" />
            Create & Push Repository
          </button>
        )}

        {/* Privacy Notice */}
        <div className="text-center text-xs text-dark-600">
          <Lock className="w-3 h-3 inline mr-1" />
          Your token is never stored or sent to any server. All operations happen in your browser.
        </div>
      </div>
    </div>
  );
}
