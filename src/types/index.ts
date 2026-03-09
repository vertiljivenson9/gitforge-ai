// ─── Project Types ────────────────────────────────────────────────────────────

export type ProjectStack = 
  | 'react-ts'
  | 'react-js'
  | 'nextjs'
  | 'vue'
  | 'svelte'
  | 'node-express'
  | 'node-fastify'
  | 'python-fastapi'
  | 'python-flask'
  | 'rust-cli'
  | 'go-api'
  | 'static-html';

export type ProjectLicense = 'MIT' | 'Apache-2.0' | 'GPL-3.0' | 'BSD-3-Clause' | 'UNLICENSED';

export interface ProjectConfig {
  name: string;
  description: string;
  stack: ProjectStack;
  features: string[];
  license: ProjectLicense;
  includeCI: boolean;
  includeDocker: boolean;
  includeTests: boolean;
}

// ─── File Tree Types ──────────────────────────────────────────────────────────

export interface FileNode {
  name: string;
  type: 'file' | 'directory';
  path: string;
  content?: string;
  language?: string;
  children?: FileNode[];
  isGenerated?: boolean;
}

export interface GeneratedProject {
  config: ProjectConfig;
  files: FileNode[];
  readme: string;
  totalFiles: number;
  estimatedLines: number;
}

// ─── Generation State ─────────────────────────────────────────────────────────

export type GenerationPhase =
  | 'idle'
  | 'loading-model'
  | 'planning'
  | 'generating-structure'
  | 'generating-files'
  | 'generating-readme'
  | 'finalizing'
  | 'complete'
  | 'error';

export interface GenerationProgress {
  phase: GenerationPhase;
  message: string;
  progress: number; // 0-100
  currentFile?: string;
  streamBuffer?: string;
}

// ─── GitHub Types ─────────────────────────────────────────────────────────────

export interface GitHubRepo {
  name: string;
  description: string;
  html_url: string;
  full_name: string;
  private: boolean;
}

export interface GitHubUser {
  login: string;
  name: string;
  avatar_url: string;
  public_repos: number;
}

export interface PushResult {
  success: boolean;
  repoUrl?: string;
  error?: string;
  filesCreated?: number;
}

// ─── App State ────────────────────────────────────────────────────────────────

export type AppView = 'landing' | 'configure' | 'generating' | 'preview' | 'push';

export interface AppState {
  view: AppView;
  config: ProjectConfig | null;
  project: GeneratedProject | null;
  progress: GenerationProgress;
  githubToken: string;
  githubUser: GitHubUser | null;
  pushResult: PushResult | null;
}

// ─── Model State ─────────────────────────────────────────────────────────────

export type ModelStatus = 'idle' | 'downloading' | 'ready' | 'generating' | 'error';

export interface ModelState {
  status: ModelStatus;
  downloadProgress: number;
  modelName: string;
  error?: string;
}

// ─── Stack Metadata ───────────────────────────────────────────────────────────

export interface StackMeta {
  id: ProjectStack;
  label: string;
  emoji: string;
  description: string;
  color: string;
  tags: string[];
}
