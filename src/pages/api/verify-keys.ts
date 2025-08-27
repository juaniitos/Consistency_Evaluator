import { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método no permitido' });
  }

  try {
    const apiStatus = {
      anthropic: {
        key: process.env.ANTHROPIC_API_KEY ? 
          `${process.env.ANTHROPIC_API_KEY.substring(0, 8)}...${process.env.ANTHROPIC_API_KEY.slice(-4)}` : 
          'No configurada',
        configured: !!process.env.ANTHROPIC_API_KEY
      },
      openai: {
        key: process.env.OPENAI_API_KEY ? 
          `${process.env.OPENAI_API_KEY.substring(0, 8)}...${process.env.OPENAI_API_KEY.slice(-4)}` :
          'No configurada',
        configured: !!process.env.OPENAI_API_KEY
      },
      figma: {
        key: process.env.FIGMA_API_KEY ? 
          `${process.env.FIGMA_API_KEY.substring(0, 8)}...${process.env.FIGMA_API_KEY.slice(-4)}` :
          'No configurada',
        url: process.env.FIGMA_DESIGN_URL || 'URL no configurada',
        configured: !!process.env.FIGMA_API_KEY && !!process.env.FIGMA_DESIGN_URL
      }
    };

    res.status(200).json({
      status: 'ok',
      apiStatus,
      nodeVersion: process.version,
      environment: process.env.NODE_ENV,
    });
  } catch (error) {
    console.error('Error checking API keys:', error);
    res.status(500).json({ error: 'Error al verificar las claves API' });
  }
}
