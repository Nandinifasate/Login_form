
import React, { useState } from 'react';

interface CodeBlockProps {
  filename: string;
  code: string;
  language: string;
  description: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ filename, code, language, description }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-8">
      <div className="bg-slate-800 px-4 py-2 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">{language}</span>
          <span className="text-white text-sm font-medium">{filename}</span>
        </div>
        <button 
          onClick={handleCopy}
          className="text-xs text-slate-300 hover:text-white transition-colors flex items-center gap-1 bg-slate-700 px-2 py-1 rounded"
        >
          {copied ? 'Copied!' : 'Copy Code'}
        </button>
      </div>
      <div className="p-4 border-b border-slate-100 bg-slate-50">
        <p className="text-sm text-slate-600 italic">{description}</p>
      </div>
      <div className="relative">
        <pre className="p-4 text-sm overflow-x-auto text-slate-800 bg-white leading-relaxed">
          <code>{code}</code>
        </pre>
      </div>
    </div>
  );
};
