import { consumeAIQuota } from "../quota"
import type { AIProvider, AIMessage, AIResponse } from "../provider"

export class GeminiProvider implements AIProvider {
  readonly id = "gemini"
  readonly name = "Gemini (Google)"
  private apiKey: string
  private model: string

  constructor(apiKey?: string, model?: string) {
    this.apiKey = apiKey || (process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY) || ""
    this.model = model || "gemini-2.0-flash"
  }

  isAvailable(): boolean {
    return this.apiKey.length > 0
  }

  async complete(messages: AIMessage[], options?: {
    maxTokens?: number
    temperature?: number
    jsonMode?: boolean
  }): Promise<AIResponse> {
    if (!this.isAvailable()) {
      throw new Error("Google AI API key not configured")
    }
    // Every paid call spends one unit of the shared budget (lib/ai/quota.ts).
    await consumeAIQuota()

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`

    // Convert messages to Gemini format
    const systemMessage = messages.find((m) => m.role === "system")
    const userMessages = messages.filter((m) => m.role !== "system")

    const contents = userMessages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }))

    const start = Date.now()

    const body: Record<string, unknown> = {
      contents,
      generationConfig: {
        maxOutputTokens: options?.maxTokens || 2048,
        ...(options?.temperature !== undefined && { temperature: options.temperature }),
        ...(options?.jsonMode && { responseMimeType: "application/json" }),
      },
    }
    if (systemMessage) {
      body.systemInstruction = { parts: [{ text: systemMessage.content }] }
    }

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    const latencyMs = Date.now() - start

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Gemini API error ${response.status}: ${errorText}`)
    }

    const data = await response.json()
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || ""
    const tokensUsed = (data.usageMetadata?.promptTokenCount || 0) + (data.usageMetadata?.candidatesTokenCount || 0)

    return {
      text,
      model: this.model,
      provider: this.id,
      tokensUsed,
      latencyMs,
    }
  }
}
