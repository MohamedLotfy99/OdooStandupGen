import type { AiProvider, StandupPromptInput } from './types'
import { buildPrompt } from './promptBuilder'

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[]
  error?: { message?: string }
}

/** Google AI Studio's Gemini API — genuine free tier, no billing setup required. */
export class GeminiProvider implements AiProvider {
  constructor(
    private readonly apiKey: string,
    private readonly model: string
  ) {}

  async generateStandup(input: StandupPromptInput): Promise<string> {
    const prompt = buildPrompt(input)
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': this.apiKey },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      }
    )

    const body = (await res.json()) as GeminiResponse

    if (!res.ok || body.error) {
      throw new Error(`Gemini request failed: ${body.error?.message ?? res.statusText}`)
    }

    const text = body.candidates?.[0]?.content?.parts?.[0]?.text
    if (!text) {
      throw new Error('Gemini returned an empty response.')
    }
    return text.trim()
  }
}
