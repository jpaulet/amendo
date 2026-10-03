// ============================================================
// AI Provider — Modular, extensible AI integration layer
// Supports multiple providers: Claude, OpenAI, Gemini, local
// ============================================================

export interface AIMessage {
  role: "system" | "user" | "assistant"
  content: string
}

export interface AIResponse {
  text: string
  model: string
  provider: string
  tokensUsed?: number
  latencyMs?: number
}

export interface AIProviderConfig {
  id: string
  name: string
  apiKey: string
  model: string
  maxTokens: number
  temperature: number
  /** Priority order — lower = higher priority */
  priority: number
  /** Is this provider enabled? */
  enabled: boolean
}

/**
 * Abstract AI provider interface.
 * Each provider (Claude, OpenAI, Gemini, etc.) implements this.
 */
export interface AIProvider {
  readonly id: string
  readonly name: string

  /** Check if this provider is configured and available */
  isAvailable(): boolean

  /** Send a completion request */
  complete(messages: AIMessage[], options?: {
    maxTokens?: number
    temperature?: number
    jsonMode?: boolean
  }): Promise<AIResponse>
}

/**
 * Standard content review request shared across all AI providers
 */
export interface ContentReviewRequest {
  title?: string
  description: string
  contentType: "idea" | "borrador" | "propuesta" | "comment" | "signal"
  /** Optional context: existing legal text, previous version, etc. */
  context?: string
}

/**
 * Standard content review response
 */
export interface ContentReviewResponse {
  passed: boolean
  score: number
  status: "APPROVED" | "FLAGGED" | "BLOCKED"
  flags: ContentFlag[]
  suggestions: AISuggestion[]
  qualityScore: number
  constitutionalCompatibility: number
  summary: string
  /** Provider that generated this review */
  provider: string
  model: string
  latencyMs: number
}

export interface ContentFlag {
  category: string
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "INFO"
  reason: string
}

export interface AISuggestion {
  id: string
  type: "addition" | "removal" | "modification" | "rewrite"
  /** What section/field this applies to */
  target: "title" | "description" | "legalText" | "objectives" | "general"
  /** Original text (for modification/removal) */
  original?: string
  /** Suggested replacement */
  suggested: string
  /** Why this change is suggested */
  reason: string
  /** Confidence 0-1 */
  confidence: number
}

// ============================================================
// Provider Registry — singleton managing all available providers
// ============================================================

class AIProviderRegistry {
  private providers: Map<string, AIProvider> = new Map()

  register(provider: AIProvider): void {
    this.providers.set(provider.id, provider)
  }

  get(id: string): AIProvider | undefined {
    return this.providers.get(id)
  }

  /** Get the best available provider (by priority order) */
  getBestAvailable(): AIProvider | null {
    // Sort by the order they were registered (first = highest priority)
    for (const provider of this.providers.values()) {
      if (provider.isAvailable()) return provider
    }
    return null
  }

  /** Get all available providers */
  getAvailable(): AIProvider[] {
    return Array.from(this.providers.values()).filter((p) => p.isAvailable())
  }

  /** List all registered providers with their status */
  listAll(): { id: string; name: string; available: boolean }[] {
    return Array.from(this.providers.values()).map((p) => ({
      id: p.id,
      name: p.name,
      available: p.isAvailable(),
    }))
  }
}

export const aiRegistry = new AIProviderRegistry()
