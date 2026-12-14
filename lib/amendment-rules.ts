// ============================================================
// Amendment rules — pure logic for amendments ("PRs") to current law.
// No database access here, so it can be unit-tested and used client-side.
// ============================================================

// ─── Diff ───────────────────────────────────────────────────────────

export type DiffOp = { type: "same" | "add" | "del"; text: string }

/** Tokens are words plus the whitespace that follows them, so joining the
 *  tokens of a side reproduces its text exactly. */
function tokenize(s: string): string[] {
  return s.match(/\S+\s*|\s+/g) ?? []
}

/**
 * Word-level diff (LCS). Articles are short — a few hundred words — so the
 * O(n·m) table is fine. Adjacent ops of the same type are merged.
 */
export function diffWords(before: string, after: string): DiffOp[] {
  const a = tokenize(before), b = tokenize(after)
  const n = a.length, m = b.length
  const lcs: Uint16Array[] = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1))
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      lcs[i][j] = a[i].trim() === b[j].trim() ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1])

  const ops: DiffOp[] = []
  const push = (type: DiffOp["type"], text: string) => {
    const last = ops[ops.length - 1]
    if (last?.type === type) last.text += text
    else ops.push({ type, text })
  }
  let i = 0, j = 0
  while (i < n && j < m) {
    if (a[i].trim() === b[j].trim()) { push("same", b[j]); i++; j++ }
    else if (lcs[i + 1][j] >= lcs[i][j + 1]) push("del", a[i++])
    else push("add", b[j++])
  }
  while (i < n) push("del", a[i++])
  while (j < m) push("add", b[j++])
  return ops
}

export function diffStats(ops: DiffOp[]): { added: number; removed: number } {
  const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length
  return {
    added: ops.filter((o) => o.type === "add").reduce((n, o) => n + words(o.text), 0),
    removed: ops.filter((o) => o.type === "del").reduce((n, o) => n + words(o.text), 0),
  }
}

// ─── Voting rule ────────────────────────────────────────────────────

/** Days an amendment stays in voting once opened. */
export const VOTING_DAYS = 7

/** Minimum number of votes for a result to count. Override per deployment. */
export const DEFAULT_QUORUM = 10

/**
 * Share of favourable votes needed. Constitutional amendments mirror the
 * three-fifths majority of art. 167 CE; other laws need a simple majority.
 */
export function approvalThreshold(lawId: string): number {
  return lawId === "CE" ? 3 / 5 : 1 / 2
}

export type VoteOutcome =
  | { result: "APROBADA"; share: number }
  | { result: "RECHAZADA"; share: number; reason: "quorum" | "threshold" }

export function decideOutcome(
  upvotes: number,
  downvotes: number,
  lawId: string,
  quorum = DEFAULT_QUORUM,
): VoteOutcome {
  const total = upvotes + downvotes
  const share = total ? upvotes / total : 0
  if (total < quorum) return { result: "RECHAZADA", share, reason: "quorum" }
  // Strictly more than the threshold: a tie is not a majority.
  if (share > approvalThreshold(lawId)) return { result: "APROBADA", share }
  return { result: "RECHAZADA", share, reason: "threshold" }
}

export function votingDeadline(openedAt: Date): Date {
  return new Date(openedAt.getTime() + VOTING_DAYS * 24 * 60 * 60 * 1000)
}

// ─── Conflicts ──────────────────────────────────────────────────────

/** An amendment written against an older version of the article must be
 *  rebased onto the current text before it can be voted or merged. */
export function isInConflict(baseVersion: number, currentVersion: number): boolean {
  return baseVersion !== currentVersion
}

// ─── Status transitions ─────────────────────────────────────────────

export type AmendmentStatus = "ABIERTA" | "EN_VOTACION" | "APROBADA" | "RECHAZADA" | "RETIRADA"
export type AmendmentAction = "editar" | "abrir_votacion" | "retirar" | "rebase" | "cerrar_votacion"

/** Which actions are allowed from which status, and who may take them. */
export function canAct(
  action: AmendmentAction,
  status: AmendmentStatus,
  who: { isAuthor: boolean; isAdmin: boolean },
): boolean {
  switch (action) {
    case "editar":
    case "rebase":
      return status === "ABIERTA" && who.isAuthor
    case "abrir_votacion":
      return status === "ABIERTA" && who.isAuthor
    case "retirar":
      return (status === "ABIERTA" || status === "EN_VOTACION") && (who.isAuthor || who.isAdmin)
    case "cerrar_votacion":
      // Closing early is a moderation act; normally it closes on its deadline.
      return status === "EN_VOTACION" && who.isAdmin
  }
}

export const STATUS_LABEL_EN: Record<AmendmentStatus, string> = {
  ABIERTA: "Open for debate",
  EN_VOTACION: "Voting",
  APROBADA: "Approved",
  RECHAZADA: "Rejected",
  RETIRADA: "Withdrawn",
}

export const STATUS_LABEL: Record<AmendmentStatus, string> = {
  ABIERTA: "Abierta a debate",
  EN_VOTACION: "En votación",
  APROBADA: "Aprobada",
  RECHAZADA: "Rechazada",
  RETIRADA: "Retirada",
}
