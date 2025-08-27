import { NextApiRequest, NextApiResponse } from 'next';
import { runMiddleware, uploadMiddleware } from '@/lib/upload-handler';
import { AuditService } from '@/lib/services/audit-service';
import { AIProvider } from '@/types/audit';

interface ExtendedNextApiRequest extends NextApiRequest {
  file?: {
    buffer: Buffer;
    originalname: string;
    mimetype: string;
  };
}

export default async function handler(
  req: ExtendedNextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    // Procesar archivo subido
    await runMiddleware(req, res, uploadMiddleware);

    if (!req.file) {
      return res.status(400).json({ error: 'No se ha subido ninguna imagen' });
    }

    const { 
      provider = 'claude', 
      pageUrl = 'Página del Banco Guayaquil' 
    } = req.body;

    // Validar proveedor
    const validProviders: AIProvider[] = ['claude', 'openai'];
    if (!validProviders.includes(provider as AIProvider)) {
      return res.status(400).json({ error: 'Proveedor de IA no válido' });
    }

    // Obtener servicio de auditoría
    const auditService = AuditService.getInstance();
    
    // Realizar análisis (el método analyzeImage ahora usa internamente tokens.json)
    const result = await auditService.analyzeImage(
      req.file.buffer,
      pageUrl,
      null, // Ya no necesitamos pasar designSystem, se usa el basado en tokens.json
      provider as AIProvider
    );
    
    // Enriquecer los resultados con URLs específicas para los componentes
    if (result.recommendations) {
      // Procesar recomendaciones en paralelo
      const enhancedRecommendations = await Promise.all(result.recommendations.map(async (rec) => {
        // Si la recomendación tiene una referencia a Figma pero no tiene URL específica
        if (rec.figmaReference && (!rec.figmaReference.url || rec.figmaReference.url.indexOf('node-id') === -1)) {
          // Extraer el tipo de componente del issue o del path
          let componentType = '';
          let componentName = '';
          
          if (rec.issue.toLowerCase().includes('botón') || rec.issue.toLowerCase().includes('button')) {
            componentType = 'button';
          } else if (rec.issue.toLowerCase().includes('input') || rec.issue.toLowerCase().includes('campo')) {
            componentType = 'input';
          } else if (rec.issue.toLowerCase().includes('tarjeta') || rec.issue.toLowerCase().includes('card')) {
            componentType = 'card';
          } else if (rec.issue.toLowerCase().includes('icono')) {
            componentType = 'icon';
          } else if (rec.figmaReference.path) {
            // Intentar extraer el tipo de componente del path
            const pathParts = rec.figmaReference.path.toLowerCase().split('>');
            componentType = pathParts[pathParts.length - 1].trim();
            componentName = rec.figmaReference.name;
          }
          
          // Si pudimos identificar un tipo de componente, intentamos obtener una URL específica
          if (componentType) {
            const specificUrl = await auditService.getComponentFigmaUrl(componentType, componentName);
            if (specificUrl) {
              return {
                ...rec,
                figmaReference: {
                  ...rec.figmaReference,
                  url: specificUrl
                }
              };
            }
          }
        }
        
        // Si no pudimos obtener una URL específica, devolver la recomendación original
        return rec;
      }));
      
      result.recommendations = enhancedRecommendations;
    }

    res.status(200).json(result);

  } catch (error) {
    console.error('Error de análisis:', error);
    res.status(500).json({ 
      error: 'El análisis ha fallado',
      message: error instanceof Error ? error.message : 'Error desconocido'
    });
  }
}

export const config = {
  api: {
    bodyParser: false,
  },
};