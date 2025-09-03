
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { DiagnosisResults } from './components/DiagnosisResults';
import { getDiagnosis } from './services/diagnosisService';
import type { DiagnosisResult } from './types';

const App: React.FC = () => {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = useCallback(async (file: File) => {
    setIsLoading(true);
    setDiagnosis(null);
    setError(null);
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const base64Image = reader.result as string;
      setUploadedImage(base64Image);
      try {
        const result = await getDiagnosis(base64Image);
        setDiagnosis(result);
      } catch (err) {
        setError('Failed to get diagnosis. Please try again.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    reader.onerror = () => {
      setError('Failed to read the image file.');
      setIsLoading(false);
    };
  }, []);

  const handleReset = useCallback(() => {
    setUploadedImage(null);
    setDiagnosis(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">
            AI-Powered X-Ray Analysis
          </h2>
          <p className="mt-2 text-lg text-gray-400 max-w-2xl mx-auto">
            Upload a chest X-ray to receive a simulated diagnostic analysis, including condition probabilities and an explanatory attention map. For educational purposes only.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="bg-gray-800/50 p-6 rounded-2xl shadow-2xl border border-gray-700 backdrop-blur-sm">
            <ImageUploader 
              onImageUpload={handleImageUpload} 
              isProcessing={isLoading} 
              uploadedImage={uploadedImage}
              onReset={handleReset}
            />
          </div>
          <div className="bg-gray-800/50 p-6 rounded-2xl shadow-2xl border border-gray-700 backdrop-blur-sm min-h-[500px]">
            <DiagnosisResults
              image={uploadedImage}
              results={diagnosis}
              isLoading={isLoading}
              error={error}
            />
          </div>
        </div>

        <footer className="text-center mt-12 py-4 text-gray-500 text-sm">
          <p>Disclaimer: This is a demonstration project and not a medical tool. Do not use for actual medical diagnosis.</p>
          <p>&copy; 2024 GenAI Labs. All Rights Reserved.</p>
        </footer>
      </main>
    </div>
  );
};

export default App;
