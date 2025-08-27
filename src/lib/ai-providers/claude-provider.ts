import Anthropic from '@anthropic-ai/sdk';
import { AIProvider } from './base-provider';
import { AuditResult, DesignSystem } from '@/types/audit';

export class ClaudeProvider extends AIProvider {
  private client: Anthropic;

  constructor(apiKey: string) {
    super('claude', { apiKey });
    this.client = new Anthropic({
      apiKey: apiKey
    });
  }

  async analyzeImage(
    imageBuffer: Buffer, 
    pageUrl: string, 
    designSystem: DesignSystem
  ): Promise<AuditResult> {
    const base64Image = imageBuffer.toString('base64');
    const prompt = this.generatePrompt(pageUrl, designSystem);
    
    // Lista de modelos a intentar en orden de preferencia
    // Basado en los logs, claude-3-haiku-20240307 funciona pero los otros antiguos no
    const modelsToTry = [
      'claude-3-haiku-20240307',
      'claude-3-opus',
      'claude-3-sonnet',
      'claude-3-haiku',
      'claude-2.1'
    ];
    
    let lastError = null;
    
    // Intentar con cada modelo hasta que uno funcione
    for (const model of modelsToTry) {
      try {
        console.log(`Intentando con modelo Claude: ${model}`);
        const response = await this.client.messages.create({
          model: model,
          max_tokens: 4000,
          messages: [{
            role: 'user',
            content: [
              {
                type: 'image',
                source: {
                  type: 'base64',
                  media_type: 'image/png',
                  data: base64Image
                }
              },
              {
                type: 'text', 
                text: prompt
              }
            ]
          }]
        });

        const content = response.content[0].type === 'text' ? response.content[0].text : '';
        return this.parseResponse(content, pageUrl);
      } catch (error) {
        console.error(`Error con modelo ${model}:`, error);
        lastError = error;
        // Continuar con el siguiente modelo si hay error
      }
    }
    
    // Si llegamos aquí, ningún modelo funcionó
    console.error('Todos los modelos de Claude fallaron');
    throw new Error(`Claude analysis failed: ${lastError}`);
  }
}