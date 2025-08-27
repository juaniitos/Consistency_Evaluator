'use client';

import React, { useEffect, useState } from 'react';
import { DesignSystem } from '@/types/audit';

export default function DesignSystemViewer() {
  const [designSystem, setDesignSystem] = useState<DesignSystem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDesignSystem() {
      try {
        const response = await fetch('/api/health');
        if (response.ok) {
          const data = await response.json();
          setDesignSystem(data.designSystem);
        } else {
          console.error('Error al cargar el sistema de diseño');
        }
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchDesignSystem();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center">
        <p className="text-lg">Cargando sistema de diseño...</p>
      </div>
    );
  }

  if (!designSystem) {
    return (
      <div className="p-8">
        <p className="text-lg text-red-600">No se pudo cargar el sistema de diseño.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-8">Sistema de Diseño del Banco</h1>
      
      <div className="mb-10">
        <h2 className="text-xl font-semibold mb-4">Colores</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <ColorCard name="Primario" color={designSystem.colors.primary} />
          <ColorCard name="Secundario" color={designSystem.colors.secondary} />
          <ColorCard name="Éxito" color={designSystem.colors.success} />
          <ColorCard name="Advertencia" color={designSystem.colors.warning} />
          <ColorCard name="Peligro" color={designSystem.colors.danger} />
        </div>
      </div>
      
      <div className="mb-10">
        <h2 className="text-xl font-semibold mb-4">Tipografía</h2>
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <p className="mb-2"><span className="font-bold">Familia de fuentes:</span> {designSystem.typography.fontFamily}</p>
          <p className="mb-2"><span className="font-bold">Peso de títulos:</span> {designSystem.typography.headingWeight}</p>
          <p className="mb-2"><span className="font-bold">Peso de texto:</span> {designSystem.typography.bodyWeight}</p>
          
          <div className="mt-4">
            <h3 className="text-2xl font-semibold mb-2" style={{fontFamily: designSystem.typography.fontFamily, fontWeight: designSystem.typography.headingWeight}}>
              Ejemplo de Título
            </h3>
            <p style={{fontFamily: designSystem.typography.fontFamily, fontWeight: designSystem.typography.bodyWeight}}>
              Este es un ejemplo de texto que utiliza la tipografía del sistema de diseño del banco.
            </p>
          </div>
        </div>
      </div>
      
      <div>
        <h2 className="text-xl font-semibold mb-4">Espaciado</h2>
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <p className="mb-4"><span className="font-bold">Unidad de espaciado:</span> {designSystem.spacing.unit}px</p>
          
          <div className="mb-4">
            <h3 className="font-medium mb-2">Escala de Espaciado:</h3>
            <div className="flex flex-wrap gap-4">
              {designSystem.spacing.scale.map((size, index) => (
                <div key={index} className="text-center">
                  <div 
                    className="bg-blue-100 border border-blue-200" 
                    style={{width: `${size}px`, height: `${size}px`}}
                  ></div>
                  <span className="text-sm">{size}px</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ColorCard({ name, color }: { name: string; color: string }) {
  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden">
      <div 
        className="h-24 w-full"
        style={{ backgroundColor: color }}
      ></div>
      <div className="p-3">
        <p className="font-medium">{name}</p>
        <p className="text-sm text-gray-600">{color}</p>
      </div>
    </div>
  );
}
