import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { 
  X, 
  Code2, 
  FileCode, 
  FolderTree, 
  Copy, 
  Check, 
  Database, 
  Server, 
  Layers, 
  Cpu
} from 'lucide-react';

interface ArchitectureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ArchitectureModal: React.FC<ArchitectureModalProps> = ({ isOpen, onClose }) => {
  const [files, setFiles] = useState<any[]>([]);
  const [selectedFile, setSelectedFile] = useState<any | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      api.getArchitectureFiles()
        .then(res => {
          setFiles(res.files || []);
          if (res.files && res.files.length > 0) {
            setSelectedFile(res.files[0]);
          }
        })
        .catch(err => console.error('Failed to load architecture files:', err))
        .finally(() => setLoading(false));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopyCode = () => {
    if (!selectedFile) return;
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'database':
        return <Database className="w-3.5 h-3.5 text-amber-400" />;
      case 'models':
        return <Layers className="w-3.5 h-3.5 text-blue-400" />;
      case 'routes':
        return <Server className="w-3.5 h-3.5 text-emerald-400" />;
      case 'utils':
        return <Cpu className="w-3.5 h-3.5 text-purple-400" />;
      default:
        return <FileCode className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-5xl h-[85vh] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/80 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shadow-xs">
              <FolderTree className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold text-slate-900">
                  Project 1: Python + Flask + MySQL Architecture Blueprint
                </h3>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold">
                  Section 3.2 Spec
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Inspect the backend models, routes, MySQL schema, and AJAX fetch controllers.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Main Split: Left File Navigator | Right Code Preview */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 min-h-0">
          {/* File Explorer Tree */}
          <div className="md:col-span-4 bg-slate-50/60 border-r border-slate-200 p-4 overflow-y-auto space-y-4">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
              task_management_system/
            </div>

            {loading ? (
              <div className="py-8 text-center text-xs text-slate-400">Loading files...</div>
            ) : (
              <div className="space-y-1">
                {files.map((file) => {
                  const isSelected = selectedFile?.path === file.path;
                  return (
                    <button
                      key={file.path}
                      onClick={() => setSelectedFile(file)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-mono transition-all flex items-center justify-between group ${
                        isSelected
                          ? 'bg-blue-50 text-blue-700 border border-blue-200 font-bold shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center space-x-2 truncate">
                        {getCategoryIcon(file.category)}
                        <span className="truncate">{file.path}</span>
                      </div>
                      <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-slate-200/70 text-slate-600 group-hover:text-slate-800 font-bold">
                        {file.language}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="pt-4 border-t border-slate-200 text-[11px] text-slate-500 leading-relaxed">
              <strong className="text-slate-800 block mb-1">Architecture Mapping:</strong>
              This Task Management System implements these exact data models, route controllers, and dynamic AJAX workflows.
            </div>
          </div>

          {/* Right: Code Viewer & Description */}
          <div className="md:col-span-8 flex flex-col bg-slate-900 overflow-hidden">
            {selectedFile ? (
              <>
                {/* File Header Details */}
                <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between shrink-0">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-mono font-bold text-slate-100">{selectedFile.path}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-sans font-medium">
                        {selectedFile.category} layer
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">{selectedFile.description}</p>
                  </div>

                  <button
                    onClick={handleCopyCode}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors shadow-xs"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Code Body */}
                <div className="flex-1 p-4 bg-slate-950 overflow-y-auto font-mono text-xs text-slate-200 leading-relaxed select-text">
                  <pre className="whitespace-pre overflow-x-auto">
                    <code>{selectedFile.content}</code>
                  </pre>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-500 text-xs">
                Select a file on the left to inspect its implementation.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
