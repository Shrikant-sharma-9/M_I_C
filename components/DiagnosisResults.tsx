
import React from 'react';
import type { DiagnosisResult } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { Spinner } from './Spinner';

interface DiagnosisResultsProps {
  image: string | null;
  results: DiagnosisResult | null;
  isLoading: boolean;
  error: string | null;
}

const AttentionMap: React.FC<{ image: string; results: DiagnosisResult }> = ({ image, results }) => {
  return (
    <div className="relative w-full aspect-square bg-black rounded-lg overflow-hidden">
      <img src={image} alt="X-ray with attention map" className="object-contain w-full h-full" />
      <svg className="absolute top-0 left-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        {results.diagnoses.map((diag, index) => {
          const color = `hsla(${200 + index * 40}, 90%, 60%, 0.5)`;
          const strokeColor = `hsla(${200 + index * 40}, 90%, 60%, 0.9)`;
          return (
            <circle
              key={diag.condition}
              cx={diag.attentionArea.x}
              cy={diag.attentionArea.y}
              r={diag.attentionArea.radius}
              fill={color}
              stroke={strokeColor}
              strokeWidth="0.5"
              style={{
                filter: `blur(${diag.attentionArea.radius / 10}px)`,
                transformOrigin: `${diag.attentionArea.x}% ${diag.attentionArea.y}%`,
                animation: 'pulse 2s infinite ease-in-out',
                animationDelay: `${index * 0.2}s`
              }}
            />
          );
        })}
      </svg>
      <style>{`
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.6; }
          50% { transform: scale(1.05); opacity: 0.8; }
        }
      `}</style>
    </div>
  );
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-800 p-2 border border-gray-600 rounded-md shadow-lg">
        <p className="label text-gray-200">{`${label} : ${(payload[0].value * 100).toFixed(1)}%`}</p>
      </div>
    );
  }
  return null;
};

export const DiagnosisResults: React.FC<DiagnosisResultsProps> = ({ image, results, isLoading, error }) => {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center">
        <Spinner size="lg" />
        <h3 className="text-xl font-semibold mt-4 text-gray-200">Analyzing X-Ray...</h3>
        <p className="text-gray-400 mt-1">This may take a moment.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center text-red-400">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h3 className="text-xl font-semibold mt-4">Analysis Failed</h3>
        <p className="text-red-400/80 mt-1">{error}</p>
      </div>
    );
  }
  
  if (!results || !image) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c.102-.128.22-.254.354-.372M9.75 3.104A2.25 2.25 0 007.5 1.5h-3A2.25 2.25 0 002.25 3.75v16.5A2.25 2.25 0 004.5 22.5h15A2.25 2.25 0 0021.75 20.25V3.75A2.25 2.25 0 0019.5 1.5h-3a2.25 2.25 0 00-2.25 1.604M14.25 14.5l-4.25 4.5a2.25 2.25 0 000 3.182l4.25 4.5a2.25 2.25 0 003.182 0l4.25-4.5a2.25 2.25 0 000-3.182l-4.25-4.5a2.25 2.25 0 00-3.182 0z" />
        </svg>
        <h3 className="text-xl font-semibold mt-4 text-gray-300">Awaiting Analysis</h3>
        <p className="text-gray-500 mt-1">Upload an X-ray image to begin.</p>
      </div>
    );
  }
  
  const COLORS = ['#06b6d4', '#22d3ee', '#67e8f9', '#a5f3fc'];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-gray-100 mb-2">Attention Map</h3>
        <p className="text-sm text-gray-400 mb-4">Highlighted areas indicate regions the AI focused on for its diagnosis.</p>
        <AttentionMap image={image} results={results} />
      </div>
      <div>
        <h3 className="text-xl font-semibold text-gray-100 mb-4">Diagnosis Probabilities</h3>
        <div className="w-full h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={results.diagnoses} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#4a5568" />
              <XAxis type="number" domain={[0, 1]} hide={true} />
              <YAxis dataKey="condition" type="category" width={100} tick={{ fill: '#d1d5db' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(100, 116, 139, 0.2)' }}/>
              <Bar dataKey="probability" background={{ fill: '#374151' }}>
                {results.diagnoses.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
