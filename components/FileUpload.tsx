
import React, { useCallback, useState } from 'react';
import { UploadIcon } from './icons';

interface FileUploadProps {
  onFileSelect: (file: File | null) => void;
  fileName: string | null;
  error: string | null;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, fileName, error }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    } else {
      onFileSelect(null);
    }
  };

  const handleDragEnter = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);
  
  const handleDragOver = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  }, [onFileSelect]);
  

  const borderColor = error ? 'border-red-500' : isDragging ? 'border-cyan-400' : 'border-gray-600';
  const bgColor = isDragging ? 'bg-gray-700' : 'bg-gray-800';

  return (
    <div className="flex flex-col w-full h-full">
      <label
        htmlFor="file-upload"
        className={`flex flex-col items-center justify-center w-full h-full border-2 ${borderColor} border-dashed rounded-lg cursor-pointer ${bgColor} hover:bg-gray-700 transition-colors duration-200 p-6`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
            <UploadIcon className="w-10 h-10 mb-4 text-gray-400" />
            {fileName ? (
                <>
                    <p className="mb-2 text-sm text-green-400 font-semibold">{fileName}</p>
                    <p className="text-xs text-gray-400">Drag and drop or click to replace</p>
                </>
            ) : (
                <>
                    <p className="mb-2 text-sm text-gray-400"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                    <p className="text-xs text-gray-400">Jupyter Notebook (.ipynb)</p>
                </>
            )}
        </div>
        <input id="file-upload" type="file" className="hidden" accept=".ipynb" onChange={handleFileChange} />
      </label>
      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </div>
  );
};
