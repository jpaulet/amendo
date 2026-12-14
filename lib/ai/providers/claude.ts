import { consumeAIQuota } from "../quota"
import type { AIProvider, AIMessage, AIResponse } from "../provider"

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages"

export class ClaudeProvider implements AIProvider {
  readonly id = "claude"
  readonly name = "Claude (Anthropic)"
  private apiKey: string
  private model: string

  constructor(apiKey?: string, model?: string) {
    this.apiKey = apiKey || process.env.ANTHROPIC_API_KEY || ""
    this.model = model || "claude-opus-5-5"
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
    // Every paid call spends one unit of the shared budget (lib/ai/quota.ts).
    await consumeAIQuota()

    const systemMessage = messages.find((m) => m.role === "system")
    const userMessages = messages.filter((m) => m.role !== "system")

    const start = Date.now()

    const response = await fetch(ANTHROPIC_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
        // Keys not scoped to a workspace are rejected without this header.
        ...(process.env.ANTHROPIC_WORKSPACE_ID && { "anthropic-workspace-id": process.env.ANTHROPIC_WORKSPACE_ID }),
        "anthropic-beta": "server-side-fallback-2026-07-01",
      },
      body: JSON.stringify({
        model: this.model,
        // Thinking is always on and shares this budget with the answer, so keep headroom.
        max_tokens: Math.max(options?.maxTokens || 0, 16000),
        // Sampling params (temperature) are rejected by this model; depth is set via effort.
        output_config: { effort: "low" },
        fallbacks: "default",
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
    if (data.stop_reason === "refusal" || data.stop_reason === "max_tokens") {
      throw new Error(`Claude stopped early: ${data.stop_reason}`)
    }
    // Thinking blocks come before the answer, so pick out the text blocks.
    const text = (data.content || [])
      .filter((b: { type: string }) => b.type === "text")
      .map((b: { text: string }) => b.text)
      .join("")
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
