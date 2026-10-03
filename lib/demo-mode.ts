// Who gets to see the demo toolbar.
//
// The toolbar simulates identity tiers and empties the portal of data, which
// is exactly what you want when showing or testing the project — and exactly
// what an anonymous visitor to a real deployment must never see. A civic
// platform showing a red "god mode" strip to the public reads as a back door,
// even though the impersonation is purely cosmetic.
//
// So: always on in development, and in production only when the operator opts
// in explicitly with NEXT_PUBLIC_DEMO_TOOLBAR=1 (for a demo deployment).
//
// NEXT_PUBLIC_* is inlined at build time, so this resolves identically on the
// server and in the browser and cannot be flipped by a client at runtime.

export const DEMO_TOOLBAR_ENABLED =
  process.env.NODE_ENV === "development" || process.env.NEXT_PUBLIC_DEMO_TOOLBAR === "1"

/**
 * Whether the simulated identity may influence anything.
 *
 * Deliberately narrow: the preview role changes what the UI *renders*, never
 * what the server *permits*. Every API route derives identity from the signed
 * session cookie (lib/session.ts) and has no idea this exists. Previewing
 * "admin" does not grant a single server-side permission.
 */
export const PREVIEW_IS_COSMETIC_ONLY = true
