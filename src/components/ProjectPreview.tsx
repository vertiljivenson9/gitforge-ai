import React, { useState } from 'react';
import {
  File, Folder, FolderOpen, ChevronRight, ChevronDown,
  Copy, CheckCheck, Code2, ArrowRight, ArrowLeft,
  FileText, Star
} from 'lucide-react';
import type { FileNode, GeneratedProject } from '../types';

// Syntax highlighting (simple, no external dep issues)
const LANG_COLORS: Record<string, string> = {
  typescript: 'text-blue-300',
  javascript: 'text-yellow-300',
  python: 'text-green-300',
  json: 'text-orange-300',
  yaml: 'text-purple-300',
  markdown: 'text-dark-200',
  html: 'text-red-300',
  css: 'text-pink-300',
  dockerfile: 'text-blue-400',
  text: 'text-dark-300',
  rust: 'text-orange-400',
  go: 'text-cyan-300',
};

const LANG_BADGE: Record<string, string> = {
  typescript: 'bg-blue-900/40 text-blue-300 border-blue-700/30',
  javascript: 'bg-yellow-900/40 text-yellow-300 border-yellow-700/30',
  python: 'bg-green-900/40 text-green-300 border-green-700/30',
  json: 'bg-orange-900/40 text-orange-300 border-orange-700/30',
  yaml: 'bg-purple-900/40 text-purple-300 border-purple-700/30',
  markdown: 'bg-dark-700 text-dark-300 border-dark-600',
  html: 'bg-red-900/40 text-red-300 border-red-700/30',
  css: 'bg-pink-900/40 text-pink-300 border-pink-700/30',
  dockerfile: 'bg-blue-900/40 text-blue-300 border-blue-700/30',
  text: 'bg-dark-700 text-dark-400 border-dark-600',
  rust: 'bg-orange-900/40 text-orange-300 border-orange-700/30',
  go: 'bg-cyan-900/40 text-cyan-300 border-cyan-700/30',
};

// ─── File Tree Node ───────────────────────────────────────────────────────────

interface TreeNodeProps {
  node: FileNode;
  depth: number;
  selectedPath: string | null;
  onSelect: (node: FileNode) => void;
  expandedPaths: Set<string>;
  onToggleExpand: (path: string) => void;
}

function TreeNode({ node, depth, selectedPath, onSelect, expandedPaths, onToggleExpand }: TreeNodeProps) {
  const isExpanded = expandedPaths.has(node.path);
  const isSelected = selectedPath === node.path;

  if (node.type === 'directory') {
    return (
      <div>
        <button
          onClick={() => onToggleExpand(node.path)}
          className={`w-full flex items-center gap-1.5 px-2 py-1 rounded-md text-sm hover:bg-dark-700 transition-colors text-left ${
            isSelected ? 'bg-dark-700' : ''
          }`}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
        >
          <span className="text-dark-500 w-3.5 flex-shrink-0">
            {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </span>
          {isExpanded 
            ? <FolderOpen className="w-3.5 h-3.5 text-yellow-400/70 flex-shrink-0" />
            : <Folder className="w-3.5 h-3.5 text-yellow-400/70 flex-shrink-0" />
          }
          <span className="text-dark-200 font-medium truncate">{node.name}</span>
        </button>
        {isExpanded && node.children && (
          <div>
            {node.children.map(child => (
              <TreeNode
                key={child.path}
                node={child}
                depth={depth + 1}
                selectedPath={selectedPath}
                onSelect={onSelect}
                expandedPaths={expandedPaths}
                onToggleExpand={onToggleExpand}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      onClick={() => onSelect(node)}
      className={`w-full flex items-center gap-1.5 px-2 py-1 rounded-md text-sm transition-colors text-left group ${
        isSelected
          ? 'bg-forge-600/20 text-forge-300'
          : 'hover:bg-dark-700 text-dark-300 hover:text-dark-100'
      }`}
      style={{ paddingLeft: `${depth * 16 + 8}px` }}
    >
      <span className="w-3.5 flex-shrink-0" />
      <File className={`w-3.5 h-3.5 flex-shrink-0 ${isSelected ? 'text-forge-400' : 'text-dark-500 group-hover:text-dark-400'}`} />
      <span className="truncate font-mono text-xs">{node.name}</span>
    </button>
  );
}

// ─── Project Preview ──────────────────────────────────────────────────────────

interface ProjectPreviewProps {
  project: GeneratedProject;
  onPush: () => void;
  onBack: () => void;
}

export function ProjectPreview({ project, onPush, onBack }: ProjectPreviewProps) {
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
  const [copied, setCopied] = useState(false);
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(() => {
    // Auto-expand top-level dirs
    const paths = new Set<string>();
    project.files.forEach(f => {
      if (f.type === 'directory') paths.add(f.path);
    });
    return paths;
  });

  // Auto-select README by default
  React.useEffect(() => {
    const readme = project.files.find(f => f.name === 'README.md');
    if (readme) setSelectedFile(readme);
  }, [project]);

  const toggleExpand = (path: string) => {
    setExpandedPaths(prev => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  };

  const handleCopy = () => {
    if (selectedFile?.content) {
      navigator.clipboard.writeText(selectedFile.content).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  const lang = selectedFile?.language || 'text';
  const langClass = LANG_COLORS[lang] || 'text-dark-300';
  const badgeClass = LANG_BADGE[lang] || LANG_BADGE.text;

  return (
    <div className="min-h-screen bg-dark-950 flex flex-col">
      {/* Header */}
      <header className="border-b border-dark-800/50 glass sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
          <button onClick={onBack} className="btn-ghost text-sm">
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono font-bold text-white truncate">{project.config.name}</span>
              <span className="badge-purple shrink-0">{project.config.stack}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs text-dark-400 hidden sm:block">
              {project.totalFiles} files · ~{project.estimatedLines.toLocaleString()} lines
            </span>
            <button onClick={onPush} className="btn-primary">
              Push to GitHub
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden" style={{ height: 'calc(100vh - 57px)' }}>
        
        {/* File Tree Sidebar */}
        <aside className="w-64 shrink-0 border-r border-dark-800 overflow-y-auto bg-dark-900">
          <div className="p-3 border-b border-dark-800">
            <div className="flex items-center gap-2 text-xs text-dark-500">
              <Code2 className="w-3.5 h-3.5" />
              <span>Project Explorer</span>
            </div>
          </div>
          <div className="p-2">
            {project.files.map(node => (
              <TreeNode
                key={node.path}
                node={node}
                depth={0}
                selectedPath={selectedFile?.path || null}
                onSelect={setSelectedFile}
                expandedPaths={expandedPaths}
                onToggleExpand={toggleExpand}
              />
            ))}
          </div>
        </aside>

        {/* File Content */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {selectedFile ? (
            <>
              {/* File Header */}
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-dark-800 bg-dark-900 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <File className="w-3.5 h-3.5 text-dark-500 shrink-0" />
                  <span className="font-mono text-sm text-dark-200 truncate">{selectedFile.path}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {selectedFile.language && (
                    <span className={`badge border text-xs ${badgeClass}`}>
                      {selectedFile.language}
                    </span>
                  )}
                  <button
                    onClick={handleCopy}
                    className="btn-ghost text-xs py-1 px-2"
                  >
                    {copied ? (
                      <>
                        <CheckCheck className="w-3.5 h-3.5 text-green-400" />
                        <span className="text-green-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-auto">
                {selectedFile.language === 'markdown' ? (
                  <div className="p-6 max-w-3xl">
                    <pre className="whitespace-pre-wrap font-mono text-sm text-dark-200 leading-relaxed">
                      {selectedFile.content}
                    </pre>
                  </div>
                ) : (
                  <div className="relative">
                    <pre className={`p-4 font-mono text-xs leading-relaxed overflow-x-auto ${langClass}`}>
                      <code>{selectedFile.content}</code>
                    </pre>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-dark-500">
              <div className="text-center">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Select a file to preview</p>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-dark-800 bg-dark-900 px-4 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-4 text-xs text-dark-500">
          <span className="flex items-center gap-1.5">
            <Star className="w-3.5 h-3.5 text-yellow-400" />
            Generated with GitForge AI
          </span>
          <span>{project.totalFiles} files generated</span>
          <span>~{project.estimatedLines.toLocaleString()} lines of code</span>
        </div>
        <button onClick={onPush} className="btn-primary text-sm">
          Push to GitHub
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
