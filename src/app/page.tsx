'use client';

import React, { useRef, useState } from 'react';
import { Upload, Settings, BarChart3, Eye, Zap, RefreshCw, Download, AlertTriangle } from 'lucide-react';
import { useAudit } from '@/hooks/useAudit';
import { AIProvider } from '@/types/audit';

export default function Home() {
  const {
    results,
    isAnalyzing,
    currentProvider,
    setCurrentProvider,
    analyzeImage,
    clearResults,
    exportResults
  } = useAudit();

  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [pageUrl, setPageUrl] = useState('');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setUploadedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
      setError(null);
    }
  };

  const handleAnalyze = async () => {
    if (!fileInputRef.current?.files?.[0]) {
      setError('Por favor selecciona una imagen');
      return;
    }

    try {
      setError(null);
      await analyzeImage(fileInputRef.current.files[0], pageUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error en el análisis');
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-green-600 bg-green-100';
    if (score >= 70) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      high: 'bg-red-100 text-red-800 border-red-200',
      medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      low: 'bg-blue-100 text-blue-800 border-blue-200',
      // Versiones en español
      alta: 'bg-red-100 text-red-800 border-red-200',
      media: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      baja: 'bg-blue-100 text-blue-800 border-blue-200'
    };
    return colors[(priority || '').toLowerCase() as keyof typeof colors] || colors.medium;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border mb-6 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Sistema de Auditoría Visual - MVP</h1>
              <p className="text-gray-600 mt-1">Banco Guayaquil - Consistencia con Design System</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Settings className="w-5 h-5 text-gray-400" />
                <span className="text-sm text-gray-600">AI Activa:</span>
                <span className="font-semibold text-blue-600 capitalize">{currentProvider}</span>
              </div>
              {results.length > 0 && (
                <button
                  onClick={exportResults}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Exportar</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Panel de Control */}
          <div className="lg:col-span-1 space-y-6">
            {/* Selector de IA */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <Zap className="w-5 h-5 mr-2 text-blue-600" />
                Proveedor de IA
              </h3>
              <div className="space-y-3">
                {(['claude', 'openai'] as AIProvider[]).map(provider => (
                  <button
                    key={provider}
                    onClick={() => setCurrentProvider(provider)}
                    className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                      currentProvider === provider
                        ? 'border-blue-500 bg-blue-50 text-blue-900'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <div className="font-medium capitalize">{provider}</div>
                    <div className="text-sm text-gray-500">
                      {provider === 'claude' && 'Anthropic Claude - Análisis contextual avanzado'}
                      {provider === 'openai' && 'OpenAI GPT-4V - Detección visual precisa'}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Área de Subida */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <Upload className="w-5 h-5 mr-2 text-green-600" />
                Cargar Captura
              </h3>
              
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 cursor-pointer transition-colors"
              >
                {uploadedImage ? (
                  <div>
                    <img src={uploadedImage} alt="Uploaded" className="max-w-full h-32 mx-auto mb-3 rounded" />
                    <p className="text-sm text-gray-600">Click para cambiar imagen</p>
                  </div>
                ) : (
                  <div>
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">Click para subir captura de pantalla</p>
                    <p className="text-sm text-gray-400 mt-2">PNG, JPG hasta 10MB</p>
                  </div>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />

              <input
                type="text"
                placeholder="URL de la página (opcional)"
                value={pageUrl}
                onChange={(e) => setPageUrl(e.target.value)}
                className="w-full mt-4 px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />

              {error && (
                <div className="mt-4 p-3 bg-red-100 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              <button
                onClick={handleAnalyze}
                disabled={!uploadedImage || isAnalyzing}
                className="w-full mt-4 px-4 py-3 bg-green-600 text-white rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-green-700 transition-colors flex items-center justify-center space-x-2"
              >
                {isAnalyzing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Analizando con {currentProvider.toUpperCase()}...</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" />
                    <span>Analizar Interfaz</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Panel de Resultados */}
          <div className="lg:col-span-2">
            {results.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
                <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Sin análisis aún</h3>
                <p className="text-gray-600">Sube una captura de pantalla para comenzar el análisis de consistencia visual</p>
              </div>
            ) : (
              <div className="space-y-6">
                {results.map((result, index) => (
                  <div key={index} className="bg-white rounded-lg shadow-sm border overflow-hidden">
                    {/* Header del Resultado */}
                    <div className="px-6 py-4 border-b bg-gray-50">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center space-x-3">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreColor(result.overallScore)}`}>
                              Puntuación: {result.overallScore}/100
                            </span>
                            <span className="px-3 py-1 rounded-full text-xs bg-gray-200 text-gray-700 capitalize">
                              {result.aiProvider}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">
                            {result.pageUrl} - {new Date(result.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Grid de Métricas */}
                    <div className="p-6">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div className="text-center">
                          <div className={`text-2xl font-bold ${getScoreColor(result.colorCompliance.score)}`}>
                            {result.colorCompliance.score}%
                          </div>
                          <div className="text-sm text-gray-600">Colores</div>
                          {result.colorCompliance.figmaReferences && result.colorCompliance.figmaReferences.length > 0 && (
                            <div className="mt-1">
                              {result.colorCompliance.figmaReferences.map((ref, idx) => (
                                <a 
                                  key={idx}
                                  href={ref.url || "https://www.figma.com/design/1zvGOmrqDU2xgj7aljzvuQ/Cleo.DS--Web?t=krpHS5JScOjwqobC-0"} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="text-xs text-blue-600 hover:underline inline-block mr-1"
                                  title={ref.path}
                                >
                                  {ref.name}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="text-center">
                          <div className={`text-2xl font-bold ${getScoreColor(result.typographyScore.score)}`}>
                            {result.typographyScore.score}%
                          </div>
                          <div className="text-sm text-gray-600">Tipografía</div>
                          {result.typographyScore.figmaReferences && result.typographyScore.figmaReferences.length > 0 && (
                            <div className="mt-1">
                              {result.typographyScore.figmaReferences.map((ref, idx) => (
                                <a 
                                  key={idx}
                                  href={ref.url || "https://www.figma.com/design/1zvGOmrqDU2xgj7aljzvuQ/Cleo.DS--Web?t=krpHS5JScOjwqobC-0"} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="text-xs text-blue-600 hover:underline inline-block mr-1"
                                  title={ref.path}
                                >
                                  {ref.name}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="text-center">
                          <div className={`text-2xl font-bold ${getScoreColor(result.spacingAccuracy.score)}`}>
                            {result.spacingAccuracy.score}%
                          </div>
                          <div className="text-sm text-gray-600">Espaciado</div>
                          {result.spacingAccuracy.figmaReferences && result.spacingAccuracy.figmaReferences.length > 0 && (
                            <div className="mt-1">
                              {result.spacingAccuracy.figmaReferences.map((ref, idx) => (
                                <a 
                                  key={idx}
                                  href={ref.url || "https://www.figma.com/design/1zvGOmrqDU2xgj7aljzvuQ/Cleo.DS--Web?t=krpHS5JScOjwqobC-0"} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="text-xs text-blue-600 hover:underline inline-block mr-1"
                                  title={ref.path}
                                >
                                  {ref.name}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="text-center">
                          <div className={`text-2xl font-bold ${getScoreColor(result.componentFidelity.score)}`}>
                            {result.componentFidelity.score}%
                          </div>
                          <div className="text-sm text-gray-600">Componentes</div>
                          {result.componentFidelity.figmaReferences && result.componentFidelity.figmaReferences.length > 0 && (
                            <div className="mt-1">
                              {result.componentFidelity.figmaReferences.map((ref, idx) => (
                                <a 
                                  key={idx}
                                  href={ref.url || "https://www.figma.com/design/1zvGOmrqDU2xgj7aljzvuQ/Cleo.DS--Web?t=krpHS5JScOjwqobC-0"} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="text-xs text-blue-600 hover:underline inline-block mr-1"
                                  title={ref.path}
                                >
                                  {ref.name}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Recomendaciones */}
                      {result.recommendations.length > 0 && (
                        <div>
                          <h4 className="text-md font-semibold mb-3 flex items-center">
                            <AlertTriangle className="w-4 h-4 mr-2 text-orange-500" />
                            Recomendaciones ({result.recommendations.length})
                          </h4>
                          <div className="space-y-2">
                            {result.recommendations.map((rec, idx) => (
                              <div key={idx} className={`p-3 rounded-lg border ${getPriorityColor(rec.priority)}`}>
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center space-x-2 mb-1">
                                      <span className="text-xs font-medium uppercase tracking-wide">
                                        {rec.priority === 'high' ? 'ALTA' : 
                                          rec.priority === 'medium' ? 'MEDIA' : 
                                          rec.priority === 'low' ? 'BAJA' : 
                                          rec.priority}
                                      </span>
                                    </div>
                                    <p className="font-medium text-sm mb-1">{rec.issue}</p>
                                    <p className="text-sm opacity-75">{rec.solution}</p>
                                    {rec.figmaReference && (
                                      <p className="text-xs mt-2 text-blue-600">
                                        <a href={rec.figmaReference.url || "https://www.figma.com/design/1zvGOmrqDU2xgj7aljzvuQ/Cleo.DS--Web?t=krpHS5JScOjwqobC-0"} 
                                           target="_blank" 
                                           rel="noopener noreferrer" 
                                           className="flex items-center">
                                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 32 32" fill="currentColor">
                                            <path d="M16 16C16 13.7909 17.7909 12 20 12C22.2091 12 24 13.7909 24 16C24 18.2091 22.2091 20 20 20C17.7909 20 16 18.2091 16 16Z"></path>
                                            <path d="M8 24C8 21.7909 9.79086 20 12 20H16V24C16 26.2091 14.2091 28 12 28C9.79086 28 8 26.2091 8 24Z"></path>
                                            <path d="M16 4V12H20C22.2091 12 24 10.2091 24 8C24 5.79086 22.2091 4 20 4H16Z"></path>
                                            <path d="M8 8C8 10.2091 9.79086 12 12 12H16V4H12C9.79086 4 8 5.79086 8 8Z"></path>
                                            <path d="M8 16C8 18.2091 9.79086 20 12 20H16V12H12C9.79086 12 8 13.7909 8 16Z"></path>
                                          </svg>
                                          <span className="flex flex-col">
                                            <span className="font-medium">{rec.figmaReference.name}</span>
                                            <span className="text-gray-500">{rec.figmaReference.path}</span>
                                          </span>
                                        </a>
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>MVP - Sistema de Auditoría Visual © 2025</p>
          <p className="mt-1">Banco Guayaquil - Siguiente: Evolución a Microservicios</p>
        </div>
      </div>
    </div>
  );
}