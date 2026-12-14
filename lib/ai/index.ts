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

  // AI_PROVIDERS restricts which providers may ever be called, e.g.
  // AI_PROVIDERS=claude on a shared demo so only one bill (with a spend cap)
  // is possible even if another key is configured by mistake. Unset = all.
  const allowed = (process.env.AI_PROVIDERS || "claude,openai,gemini")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)

  // Register providers in priority order (first = highest priority)
  if (allowed.includes("claude")) aiRegistry.register(new ClaudeProvider())
  if (allowed.includes("openai")) aiRegistry.register(new OpenAIProvider())
  if (allowed.includes("gemini")) aiRegistry.register(new GeminiProvider())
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
