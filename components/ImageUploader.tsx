
import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadIcon } from './icons/UploadIcon';
import { Spinner } from './Spinner';

interface ImageUploaderProps {
  onImageUpload: (file: File) => void;
  isProcessing: boolean;
  uploadedImage: string | null;
  onReset: () => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload, isProcessing, uploadedImage, onReset }) => {
  const [dragOver, setDragOver] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onImageUpload(acceptedFiles[0]);
    }
    setDragOver(false);
  }, [onImageUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/png': ['.png'], 'image/jpeg': ['.jpg', '.jpeg'] },
    multiple: false,
    disabled: isProcessing || !!uploadedImage,
    onDragEnter: () => setDragOver(true),
    onDragLeave: () => setDragOver(false),
  });

  const baseClasses = "relative flex flex-col items-center justify-center w-full p-8 border-2 border-dashed rounded-lg cursor-pointer transition-all duration-300 ease-in-out";
  const idleClasses = "border-gray-600 bg-gray-700/20 hover:bg-gray-700/40";
  const activeClasses = "border-cyan-400 bg-cyan-900/30";

  if (uploadedImage) {
    return (
        <div className="space-y-4">
            <h3 className="text-xl font-semibold text-gray-100">Uploaded X-Ray</h3>
            <div className="relative aspect-square w-full bg-black rounded-lg overflow-hidden">
                <img src={uploadedImage} alt="Uploaded X-ray" className="object-contain w-full h-full" />
            </div>
            <button
                onClick={onReset}
                disabled={isProcessing}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed flex items-center justify-center"
            >
                {isProcessing ? <Spinner /> : 'Analyze Another Image'}
            </button>
        </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-semibold text-gray-100">Upload Image</h3>
      <div {...getRootProps()} className={`${baseClasses} ${isDragActive || dragOver ? activeClasses : idleClasses}`}>
        <input {...getInputProps()} />
        <div className="text-center">
            <UploadIcon className={`w-12 h-12 mx-auto mb-4 ${isDragActive ? 'text-cyan-300' : 'text-gray-400'}`} />
            <p className="font-semibold text-lg text-gray-200">
                <span className="text-cyan-400">Click to upload</span> or drag and drop
            </p>
            <p className="text-sm text-gray-500">PNG or JPG</p>
        </div>
      </div>
      {isProcessing && (
        <div className="flex items-center justify-center space-x-2 text-cyan-400">
          <Spinner />
          <span>Analyzing image...</span>
        </div>
      )}
    </div>
  );
};
