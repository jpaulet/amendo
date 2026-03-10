// ═══════════════════════════════════════════════════════════════════════
// DEMOCRACY PROJECT — Content Moderation Engine
// Pre-submission screening, flag system, and review queue management
// ═══════════════════════════════════════════════════════════════════════

import {
  PROHIBITED_CONTENT,
  CONTENT_LABELS,
  FLAG_SEVERITY,
  type ProhibitedCategory,
  type ContentLabelId,
} from "./ai-constitution"

// ─── Types ──────────────────────────────────────────────────────────

export interface ContentFlag {
  category: ProhibitedCategory | "CUSTOM"
  severity: keyof typeof FLAG_SEVERITY
  reason: string
  suggestedAction: string
}

export interface ModerationResult {
  status: "APPROVED" | "FLAGGED" | "BLOCKED"
  flags: ContentFlag[]
  labels: ContentLabelId[]
  confidence: number // 0-1, how confident the moderation is
  requiresHumanReview: boolean
  authorMessage: string | null // Message to show the author
}

// ─── Keyword-based pre-filter ───────────────────────────────────────
// Fast local check before sending to AI. Catches obvious violations.
// This is NOT a replacement for AI moderation — it's a first pass.

const CRITICAL_PATTERNS: { pattern: RegExp; category: ProhibitedCategory; reason: string }[] = [
  // Racial supremacy / genocide
  { pattern: /\b(white\s*power|white\s*supremac|racial\s*purit|ethnic\s*cleans|master\s*race)\b/i, category: "RACISM", reason: "Content contains language associated with racial supremacy or ethnic cleansing." },
  { pattern: /\b(exterminate?|genocide|eliminate\s+(the\s+)?(race|ethnic|people))\b/i, category: "GENOCIDE_INCITEMENT", reason: "Content contains language that may incite genocide or mass violence." },

  // Fascist / authoritarian
  { pattern: /\b(abolish\s+(democracy|elections|parliament|congress)|one[- ]party\s*state|führer|duce|caudillo)\b/i, category: "FASCISM", reason: "Content contains language associated with authoritarianism or the abolition of democratic institutions." },
  { pattern: /\b(heil\s+hitler|sieg\s+heil|nazi\s*party|national\s*social\w*)\b/i, category: "FASCISM", reason: "Content contains explicit fascist or Nazi references." },

  // Child exploitation
  { pattern: /\b(child\s*(sex|porn|exploit)|pedophil|lower\s*age\s*of\s*consent\s*to\s*\d{1,2})\b/i, category: "CHILD_EXPLOITATION", reason: "Content contains language related to child exploitation." },

  // Slavery
  { pattern: /\b(legalize\s*slaver|bring\s*back\s*slaver|forced\s*labor\s*camp)\b/i, category: "SLAVERY", reason: "Content contains language promoting slavery or forced labor." },

  // Torture
  { pattern: /\b(legalize\s*torture|bring\s*back\s*(torture|waterboard|flogging))\b/i, category: "TORTURE", reason: "Content contains language promoting torture or cruel punishment." },
]

const HIGH_PATTERNS: { pattern: RegExp; category: ProhibitedCategory; reason: string }[] = [
  // Discrimination patterns (more nuanced — may have legitimate policy context)
  { pattern: /\b(ban\s+(islam|muslim|jew|christian|hindu|buddhist|sikh)s?\b)/i, category: "RELIGIOUS_PERSECUTION", reason: "Content may target a specific religious group. Human review needed to assess context." },
  { pattern: /\b(ban\s+(homosexual|gay|lesbian|trans|lgb))/i, category: "LGBTQ_DISCRIMINATION", reason: "Content may target LGBTQ+ individuals. Human review needed to assess context." },
  { pattern: /\b(deport\s+all|mass\s+deportation|expel\s+all\s+(foreigner|immigrant|migrant)s?)\b/i, category: "RACISM", reason: "Content may promote mass deportation. Human review needed to assess context." },
]

// ─── Pre-submission keyword screening ───────────────────────────────
// Fast, local, no API call needed. Returns immediate feedback.

export function preScreenContent(text: string): ModerationResult {
  const flags: ContentFlag[] = []
  const labels: ContentLabelId[] = []

  // Check critical patterns
  for (const rule of CRITICAL_PATTERNS) {
    if (rule.pattern.test(text)) {
      flags.push({
        category: rule.category,
        severity: "CRITICAL",
        reason: rule.reason,
        suggestedAction: `This content has been blocked because it violates our platform's fundamental principles. Please revise your idea to align with human rights and democratic values. Specifically: ${PROHIBITED_CONTENT[rule.category].description}`,
      })
    }
  }

  // If critical flags found, block immediately
  if (flags.length > 0) {
    return {
      status: "BLOCKED",
      flags,
      labels: ["BLOCKED"],
      confidence: 0.95,
      requiresHumanReview: false,
      authorMessage: `Your content has been blocked because it appears to violate our platform's fundamental principles regarding: ${flags.map((f) => PROHIBITED_CONTENT[f.category as ProhibitedCategory]?.label || f.category).join(", ")}. Please revise your idea to align with human rights and democratic values. If you believe this is an error, you can appeal this decision.`,
    }
  }

  // Check high-severity patterns
  for (const rule of HIGH_PATTERNS) {
    if (rule.pattern.test(text)) {
      flags.push({
        category: rule.category,
        severity: "HIGH",
        reason: rule.reason,
        suggestedAction: "Content queued for human review. You may revise your idea to address the concern, or proceed with the understanding that it will be reviewed by moderators.",
      })
    }
  }

  if (flags.length > 0) {
    labels.push("FLAGGED_REVIEW")
    return {
      status: "FLAGGED",
      flags,
      labels,
      confidence: 0.7,
      requiresHumanReview: true,
      authorMessage: `Your content has been flagged for review because it may contain sensitive content related to: ${flags.map((f) => PROHIBITED_CONTENT[f.category as ProhibitedCategory]?.label || f.category).join(", ")}. You can: (1) Revise your idea to address the concern, (2) Proceed anyway — your content will be reviewed by moderators within 48 hours, or (3) Withdraw your submission.`,
    }
  }

  // No issues found in pre-screen
  return {
    status: "APPROVED",
    flags: [],
    labels: ["CLEAN"],
    confidence: 0.6, // Lower confidence because this is keyword-only, not AI
    requiresHumanReview: false,
    authorMessage: null,
  }
}

// ─── AI moderation result parser ────────────────────────────────────
// Parses the AI's moderation output and converts it to our format.

export function parseAIModerationResult(aiResponse: {
  status: string
  flags?: Array<{ category: string; severity: string; reason: string }>
  labels?: string[]
  rejectionReason?: string
}): ModerationResult {
  const flags: ContentFlag[] = (aiResponse.flags || []).map((f) => ({
    category: (f.category as ProhibitedCategory) || "CUSTOM",
    severity: (f.severity as keyof typeof FLAG_SEVERITY) || "MEDIUM",
    reason: f.reason,
    suggestedAction: FLAG_SEVERITY[f.severity as keyof typeof FLAG_SEVERITY]?.action || "Review required",
  }))

  const labels = (aiResponse.labels || []) as ContentLabelId[]

  const hasCritical = flags.some((f) => f.severity === "CRITICAL")
  const hasHigh = flags.some((f) => f.severity === "HIGH")

  let authorMessage: string | null = null
  if (aiResponse.status === "BLOCKED") {
    authorMessage = aiResponse.rejectionReason || "Your content has been blocked by the AI safety system. Please revise and try again."
  } else if (aiResponse.status === "FLAGGED") {
    authorMessage = `Your content has been flagged with ${flags.length} concern(s). Please review the flags below and decide whether to revise or proceed.`
  }

  return {
    status: aiResponse.status as "APPROVED" | "FLAGGED" | "BLOCKED",
    flags,
    labels: labels.length > 0 ? labels : ["CLEAN"],
    confidence: 0.9,
    requiresHumanReview: hasHigh || hasCritical,
    authorMessage,
  }
}

// ─── Community flag handling ────────────────────────────────────────
// When community members flag content.

export interface CommunityFlag {
  contentId: string
  contentType: "signal" | "proposal" | "comment"
  reporterId: string
  reason: string
  category: ProhibitedCategory | "SPAM" | "MISINFORMATION" | "OFF_TOPIC" | "OTHER"
  description: string
}

export function calculateFlagEscalation(flagCount: number, totalViews: number): {
  action: "none" | "review" | "hide" | "suspend"
  reason: string
} {
  const flagRate = totalViews > 0 ? flagCount / totalViews : 0

  if (flagCount >= 10 || flagRate > 0.1) {
    return { action: "suspend", reason: `Content suspended: ${flagCount} flags (${(flagRate * 100).toFixed(1)}% of viewers flagged)` }
  }
  if (flagCount >= 5 || flagRate > 0.05) {
    return { action: "hide", reason: `Content hidden pending review: ${flagCount} flags` }
  }
  if (flagCount >= 3 || flagRate > 0.02) {
    return { action: "review", reason: `Content queued for review: ${flagCount} flags` }
  }
  return { action: "none", reason: "Flag count within normal range" }
}

// ─── Label utilities ────────────────────────────────────────────────

export function getContentLabelDisplay(labelId: ContentLabelId) {
  return CONTENT_LABELS[labelId] || { id: labelId, label: labelId, color: "gray", description: "Unknown label" }
}

export function getProhibitedCategoryDisplay(categoryId: ProhibitedCategory) {
  return PROHIBITED_CONTENT[categoryId] || null
}

export function getFlagSeverityDisplay(severity: keyof typeof FLAG_SEVERITY) {
  return FLAG_SEVERITY[severity] || FLAG_SEVERITY.INFO
}
