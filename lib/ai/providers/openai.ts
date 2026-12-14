import { consumeAIQuota } from "../quota"
import type { AIProvider, AIMessage, AIResponse } from "../provider"

const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions"

export class OpenAIProvider implements AIProvider {
  readonly id = "openai"
  readonly name = "GPT (OpenAI)"
  private apiKey: string
  private model: string

  constructor(apiKey?: string, model?: string) {
    this.apiKey = apiKey || process.env.OPENAI_API_KEY || ""
    this.model = model || "gpt-4o"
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
      throw new Error("OpenAI API key not configured")
    }
    // Every paid call spends one unit of the shared budget (lib/ai/quota.ts).
    await consumeAIQuota()

    const start = Date.now()

    const body: Record<string, unknown> = {
      model: this.model,
      max_tokens: options?.maxTokens || 2048,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    }
    if (options?.temperature !== undefined) body.temperature = options.temperature
    if (options?.jsonMode) body.response_format = { type: "json_object" }

    const response = await fetch(OPENAI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(body),
    })

    const latencyMs = Date.now() - start

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`OpenAI API error ${response.status}: ${errorText}`)
    }

    const data = await response.json()
    const text = data.choices?.[0]?.message?.content || ""
    const tokensUsed = (data.usage?.prompt_tokens || 0) + (data.usage?.completion_tokens || 0)

    return {
      text,
      model: this.model,
      provider: this.id,
      tokensUsed,
      latencyMs,
    }
  }
}
