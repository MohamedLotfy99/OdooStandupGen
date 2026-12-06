import type { AiSettings } from '@shared/types'
import type { AiProvider } from './types'
import { GeminiProvider } from './gemini'
import { TemplateFallbackProvider } from './templateFallback'

export function createAiProvider(settings: AiSettings): AiProvider | null {
  if (settings.provider === 'gemini' && settings.apiKey) {
    return new GeminiProvider(settings.apiKey, settings.model)
  }
  return null
}

export { TemplateFallbackProvider }
