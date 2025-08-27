import { ClaudeProvider } from '../ai-providers/claude-provider';
import { OpenAIProvider } from '../ai-providers/openai-provider';
import { AIProvider as AIProviderType } from '@/types/audit';

export class AIFactory {
  static create(provider: AIProviderType, apiKey: string) {
    switch (provider) {
      case 'claude':
        return new ClaudeProvider(apiKey);
      case 'openai':
        return new OpenAIProvider(apiKey);
      default:
        throw new Error(`Unknown AI provider: ${provider}`);
    }
  }

  static getAvailableProviders(): AIProviderType[] {
    return ['claude', 'openai'];
  }
}