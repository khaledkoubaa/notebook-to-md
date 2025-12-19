
import React, { useState, useEffect } from 'react';
import { ClipboardIcon, CheckIcon } from './icons';

interface MarkdownOutputProps {
  markdown: string;
  isLoading: boolean;
  tokenCount: number | null;
}

export const MarkdownOutput: React.FC<MarkdownOutputProps> = ({ markdown, isLoading, tokenCount }) => {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (isCopied) {
      const timer = setTimeout(() => {
        setIsCopied(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isCopied]);

  const handleCopy = () => {
    if (markdown) {
      navigator.clipboard.writeText(markdown);
      setIsCopied(true);
    }
  };

  const hasContent = markdown && markdown.length > 0;

  return (
    <div className="relative w-full h-full flex flex-col">
      <div className="flex-grow bg-gray-900 rounded-md overflow-auto relative border border-gray-700 min-h-[200px] md:min-h-[300px]">
        {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900/50">
                <p className="text-gray-400">Generating Markdown...</p>
            </div>
        )}
        {!isLoading && !hasContent && (
             <div className="absolute inset-0 flex items-center justify-center">
                <p className="text-gray-500">Output will appear here</p>
            </div>
        )}
        <pre className="p-4 text-sm text-gray-300 whitespace-pre-wrap break-words font-mono">
            <code>{markdown}</code>
        </pre>
      </div>
      {hasContent && (
        <div className="absolute top-2 right-2 flex items-center space-x-2">
            {tokenCount !== null && (
                <div className="bg-gray-800/90 backdrop-blur-sm border border-gray-600 text-gray-300 text-xs font-mono px-2.5 py-1.5 rounded-md shadow-sm select-none">
                    {tokenCount.toLocaleString()} tokens
                </div>
            )}
            <button
              onClick={handleCopy}
              className="p-1.5 bg-gray-700/80 hover:bg-gray-600/80 rounded-md text-gray-300 hover:text-white transition-colors border border-gray-600/50"
              aria-label="Copy to clipboard"
            >
              {isCopied ? <CheckIcon className="h-5 w-5 text-green-400" /> : <ClipboardIcon className="h-5 w-5" />}
            </button>
        </div>
      )}
    </div>
  );
};