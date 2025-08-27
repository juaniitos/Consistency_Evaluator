import { useState } from 'react';
import { AuditResult, AIProvider } from '@/types/audit';

export function useAudit() {
  const [results, setResults] = useState<AuditResult[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentProvider, setCurrentProvider] = useState<AIProvider>('claude');

  const analyzeImage = async (file: File, pageUrl: string = '') => {
    setIsAnalyzing(true);
    
    try {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('provider', currentProvider);
      formData.append('pageUrl', pageUrl || 'Página del Banco Guayaquil');

      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'El análisis ha fallado');
      }

      const result: AuditResult = await response.json();
      setResults(prev => [result, ...prev]);
      
      return result;
    } catch (error) {
      console.error('Analysis error:', error);
      throw error;
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearResults = () => {
    setResults([]);
  };

  const exportResults = () => {
    const dataStr = JSON.stringify(results, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `banco-audit-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return {
    results,
    isAnalyzing,
    currentProvider,
    setCurrentProvider,
    analyzeImage,
    clearResults,
    exportResults
  };
}