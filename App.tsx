import React, { useState, useCallback } from 'react';
import { GoogleGenAI } from "@google/genai";
import { FileUpload } from './components/FileUpload';
import { MarkdownOutput } from './components/MarkdownOutput';
import { parseNotebookToMarkdown, ParserOptions } from './services/notebookParser';
import { GithubIcon, FileCodeIcon, WandIcon } from './components/icons';

const App: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [markdown, setMarkdown] = useState<string>('');
  const [tokenCount, setTokenCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  // Options State
  const [parserOptions, setParserOptions] = useState<ParserOptions>({
    includeCode: true,
    includeMarkdown: true,
    includeOutput: true,
    includeMetadata: true,
  });

  const handleOptionChange = (key: keyof ParserOptions) => {
    setParserOptions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleFileSelect = (selectedFile: File | null) => {
    if (selectedFile) {
      if (!selectedFile.name.endsWith('.ipynb')) {
        setError('Invalid file type. Please upload a .ipynb file.');
        setFile(null);
        setFileName('');
        return;
      }
      setFile(selectedFile);
      setFileName(selectedFile.name);
      setError(null);
      setMarkdown('');
      setTokenCount(null);
    }
  };

  const handleClear = () => {
    setFile(null);
    setFileName('');
    setMarkdown('');
    setTokenCount(null);
    setError(null);
    const fileInput = document.getElementById('file-upload') as HTMLInputElement;
    if(fileInput) fileInput.value = '';
  };
  
  const handleConvert = useCallback(() => {
    if (!file) {
      setError('Please select a file first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setMarkdown('');
    setTokenCount(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const content = event.target?.result as string;
        if (!content) {
          throw new Error("File content is empty.");
        }
        // Pass the options to the parser
        const generatedMarkdown = parseNotebookToMarkdown(content, parserOptions);
        setMarkdown(generatedMarkdown);

        // Count tokens using Gemini API, fallback to heuristic if fails or no key
        try {
          const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
          const response = await ai.models.countTokens({
            model: 'gemini-2.5-flash',
            contents: generatedMarkdown,
          });
          setTokenCount(response.totalTokens);
        } catch (apiError) {
          console.warn("Token counting API failed, using fallback:", apiError);
          // Fallback: Crude estimation (approx 4 chars per token)
          setTokenCount(Math.ceil(generatedMarkdown.length / 4));
        }

      } catch (e) {
        if (e instanceof Error) {
            setError(`Failed to parse notebook: ${e.message}. Make sure it is a valid JSON .ipynb file.`);
        } else {
            setError('An unknown error occurred during parsing.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    reader.onerror = () => {
      setError('Failed to read the file.');
      setIsLoading(false);
    };

    reader.readAsText(file);
  }, [file, parserOptions]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans flex flex-col">
      <header className="p-4 border-b border-gray-700 bg-gray-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <FileCodeIcon className="h-8 w-8 text-cyan-400" />
            <h1 className="text-2xl font-bold tracking-tight text-white">Notebook to LLM Markdown</h1>
          </div>
          <a href="https://github.com/google/prompt-gallery" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
            <GithubIcon className="h-6 w-6" />
          </a>
        </div>
      </header>
      
      <main className="container mx-auto p-4 md:p-8 flex-grow">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-full">
          {/* Input Section */}
          <div className="flex flex-col space-y-4">
            <div className="bg-gray-800/50 rounded-lg border border-gray-700 p-6 flex-grow flex flex-col space-y-4">
                <h2 className="text-xl font-semibold text-white">1. Upload Notebook</h2>
                <FileUpload onFileSelect={handleFileSelect} fileName={fileName} error={error}/>
                
                 {/* Options Control */}
                 <div className="bg-gray-800 rounded-md p-4 border border-gray-700 space-y-3">
                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Content Options</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="flex items-center space-x-2 cursor-pointer group">
                            <input 
                                type="checkbox" 
                                checked={parserOptions.includeCode} 
                                onChange={() => handleOptionChange('includeCode')} 
                                className="w-4 h-4 text-cyan-500 bg-gray-700 border-gray-600 rounded focus:ring-cyan-500 focus:ring-offset-gray-800"
                            />
                            <span className="text-sm text-gray-300 group-hover:text-white transition-colors">Code Cells</span>
                        </label>
                         <label className="flex items-center space-x-2 cursor-pointer group">
                            <input 
                                type="checkbox" 
                                checked={parserOptions.includeMarkdown} 
                                onChange={() => handleOptionChange('includeMarkdown')} 
                                className="w-4 h-4 text-cyan-500 bg-gray-700 border-gray-600 rounded focus:ring-cyan-500 focus:ring-offset-gray-800"
                            />
                            <span className="text-sm text-gray-300 group-hover:text-white transition-colors">Markdown Cells</span>
                        </label>
                         <label className="flex items-center space-x-2 cursor-pointer group">
                            <input 
                                type="checkbox" 
                                checked={parserOptions.includeOutput} 
                                onChange={() => handleOptionChange('includeOutput')} 
                                disabled={!parserOptions.includeCode}
                                className={`w-4 h-4 text-cyan-500 bg-gray-700 border-gray-600 rounded focus:ring-cyan-500 focus:ring-offset-gray-800 ${!parserOptions.includeCode ? 'opacity-50 cursor-not-allowed' : ''}`}
                            />
                            <span className={`text-sm transition-colors ${!parserOptions.includeCode ? 'text-gray-600' : 'text-gray-300 group-hover:text-white'}`}>Cell Outputs</span>
                        </label>
                         <label className="flex items-center space-x-2 cursor-pointer group">
                            <input 
                                type="checkbox" 
                                checked={parserOptions.includeMetadata} 
                                onChange={() => handleOptionChange('includeMetadata')} 
                                className="w-4 h-4 text-cyan-500 bg-gray-700 border-gray-600 rounded focus:ring-cyan-500 focus:ring-offset-gray-800"
                            />
                            <span className="text-sm text-gray-300 group-hover:text-white transition-colors">Cell Metadata</span>
                        </label>
                    </div>
                </div>

                <div className="flex items-center space-x-4 pt-2">
                <button
                    onClick={handleConvert}
                    disabled={!file || isLoading}
                    className="w-full flex justify-center items-center bg-cyan-500 hover:bg-cyan-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-md transition-all duration-200"
                >
                    {isLoading ? (
                    <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Converting...
                    </>
                    ) : (
                    <>
                        <WandIcon className="h-5 w-5 mr-2"/>
                        Convert to Markdown
                    </>
                    )}
                </button>
                { (file || markdown) && (
                    <button
                        onClick={handleClear}
                        className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded-md transition-colors"
                    >
                        Clear
                    </button>
                )}
                </div>
            </div>
          </div>

          {/* Output Section */}
          <div className="flex flex-col bg-gray-800/50 rounded-lg border border-gray-700 p-6 space-y-4">
             <h2 className="text-xl font-semibold text-white">2. Copy Markdown</h2>
            <MarkdownOutput markdown={markdown} isLoading={isLoading} tokenCount={tokenCount} />
          </div>
        </div>
      </main>
      <footer className="text-center p-4 text-gray-500 text-sm border-t border-gray-700">
        <p>A simple tool to convert Jupyter Notebooks into a token-efficient format for LLMs.</p>
      </footer>
    </div>
  );
};

export default App;