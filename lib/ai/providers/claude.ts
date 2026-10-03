import type { AIProvider, AIMessage, AIResponse } from "../provider"

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages"

export class ClaudeProvider implements AIProvider {
  readonly id = "claude"
  readonly name = "Claude (Anthropic)"
  private apiKey: string
  private model: string

  constructor(apiKey?: string, model?: string) {
    this.apiKey = apiKey || process.env.ANTHROPIC_API_KEY || ""
    this.model = model || "claude-sonnet-4-20250514"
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
      throw new Error("Claude API key not configured")
    }

    const systemMessage = messages.find((m) => m.role === "system")
    const userMessages = messages.filter((m) => m.role !== "system")

    const start = Date.now()

    const response = await fetch(ANTHROPIC_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: options?.maxTokens || 2048,
        ...(options?.temperature !== undefined && { temperature: options.temperature }),
        ...(systemMessage && { system: systemMessage.content }),
        messages: userMessages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      }),
    })

    const latencyMs = Date.now() - start

    if (!response.ok) {
      const errorText = await response.text()
      throw new Error(`Claude API error ${response.status}: ${errorText}`)
    }

    const data = await response.json()
    const text = data.content?.[0]?.text || ""
    const tokensUsed = (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0)

    return {
      text,
      model: this.model,
      provider: this.id,
      tokensUsed,
      latencyMs,
    }
  }
}
