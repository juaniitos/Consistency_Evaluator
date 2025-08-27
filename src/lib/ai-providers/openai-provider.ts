import OpenAI from 'openai';
import type { ChatCompletionMessageParam, ChatCompletionUserMessageParam } from 'openai/resources/chat';
import { AIProvider } from './base-provider';
import { AuditResult, DesignSystem } from '@/types/audit';

export class OpenAIProvider extends AIProvider {
  private client: OpenAI;

  constructor(apiKey: string) {
    super('openai', { apiKey });
    this.client = new OpenAI({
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

    try {
      // Lista de modelos a intentar en orden de preferencia
      // Basado en los logs, gpt-4o funciona pero gpt-4o-vision no
      const modelsToTry = ['gpt-4o', 'gpt-4-vision', 'gpt-4'];
      let lastError = null;
      
      for (const model of modelsToTry) {
        try {
          console.log(`Intentando con modelo OpenAI: ${model}`);
          
          // Verificar si estamos usando un modelo con capacidades de visión
          const isVisionModel = model.includes('vision') || model === 'gpt-4o';
          
          // Crear mensaje con o sin imagen dependiendo del modelo
          let messages: ChatCompletionMessageParam[];
          
          if (isVisionModel) {
            const userMessage: ChatCompletionUserMessageParam = {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: prompt
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: `data:image/png;base64,${base64Image}`,
                    detail: 'high'
                  }
                }
              ]
            };
            messages = [userMessage];
          } else {
            messages = [
              {
                role: 'user',
                content: `${prompt}\n\n[Nota: No puedo ver la imagen con este modelo. Por favor, usa un modelo con capacidades de visión.]`
              }
            ];
          }
          
          const response = await this.client.chat.completions.create({
            model: model,
            messages: messages,
            max_tokens: 4000
          });
          
          const content = response.choices[0].message.content || '';
          return this.parseResponse(content, pageUrl);
        } catch (error) {
          console.error(`Error con modelo ${model}:`, error);
          lastError = error;
        }
      }
      
      // Si llegamos aquí, ningún modelo funcionó
      throw new Error(`Ningún modelo OpenAI disponible funcionó: ${lastError}`);

    } catch (error) {
      console.error('OpenAI API Error:', error);
      throw new Error(`OpenAI analysis failed: ${error}`);
    }
  }
}