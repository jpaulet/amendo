// ============================================================
// AI Module — Entry point
// Initializes and registers all configured providers
// ============================================================

import { aiRegistry } from "./provider"
import { ClaudeProvider } from "./providers/claude"
import { OpenAIProvider } from "./providers/openai"
import { GeminiProvider } from "./providers/gemini"

let initialized = false

/**
 * Initialize all AI providers from environment variables.
 * Safe to call multiple times — only runs once.
 */
export function initAI(): void {
  if (initialized) return
  initialized = true

  // Register providers in priority order (first = highest priority)
  aiRegistry.register(new ClaudeProvider())
  aiRegistry.register(new OpenAIProvider())
  aiRegistry.register(new GeminiProvider())
}

// Auto-initialize on import
initAI()

export { aiRegistry } from "./provider"
export { reviewContent } from "./review"
export type {
  AIProvider,
  AIMessage,
  AIResponse,
  ContentReviewRequest,
  ContentReviewResponse,
  ContentFlag,
  AISuggestion,
} from "./provider"
