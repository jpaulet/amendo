"use client"

// State behind the demo toolbar.
//
// Four independent switches, so the project can be shown and tested in any
// combination without touching the database or logging in and out:
//
//   contentMode    populated | empty     — with data, or the real empty state
//   previewRole    visitor … admin       — what the UI renders for
//   brandTheme     civitas | swiss | brutalist
//   (locale and light/dark live in their own providers; the toolbar drives them)
//
// IMPORTANT: `previewRole` is cosmetic. It changes what components render and
// nothing else. Server routes read identity from the signed session cookie and
// are completely unaware of this provider, so previewing "admin" grants no
// permission anywhere. See lib/demo-mode.ts.
//
// Choices persist in localStorage so a reload does not reset the scenario you
// were half-way through testing.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import { DEMO_TOOLBAR_ENABLED } from "@/lib/demo-mode"

export type ContentMode = "populated" | "empty"

export type ImpersonateRole =
  | "visitor" // not logged in
  | "member" // email verified
  | "citizen" // 2FA verified
  | "verified" // eID verified
  | "expert" // professional credential
  | "admin" // full admin

export type BrandTheme = "civitas" | "swiss" | "brutalist"

/** `null` means "don't override" — follow the real session. */
export type PreviewRole = ImpersonateRole | null

export interface AdminContextType {
  /** Whether the toolbar may be shown at all (build-time gate). */
  enabled: boolean

  adminBarVisible: boolean
  setAdminBarVisible: (v: boolean) => void

  contentMode: ContentMode
  setContentMode: (mode: ContentMode) => void

  /**
   * Simulated identity, or null to follow the real session.
   *
   * Previously this defaulted to "visitor" and could only take effect for a
   * user who was already an admin — which made it useless for the thing it
   * was for, namely checking what a signed-out visitor sees.
   */
  previewRole: PreviewRole
  setPreviewRole: (role: PreviewRole) => void

  brandTheme: BrandTheme
  setBrandTheme: (theme: BrandTheme) => void

  panelOpen: boolean
  setPanelOpen: (v: boolean) => void

  /** Convenience: is the portal showing data? */
  isPopulated: boolean

  /** Reset every switch to its default. */
  reset: () => void

  // ─── Deprecated aliases, kept so existing call sites keep working ───
  /** @deprecated use `previewRole`; this coerces null to "visitor". */
  impersonateRole: ImpersonateRole
  /** @deprecated use `setPreviewRole`. */
  setImpersonateRole: (role: ImpersonateRole) => void
}

const AdminContext = createContext<AdminContextType | undefined>(undefined)

const STORAGE_KEY = "democracy:demo-toolbar"

interface Persisted {
  contentMode: ContentMode
  previewRole: PreviewRole
  brandTheme: BrandTheme
  adminBarVisible: boolean
}

const DEFAULTS: Persisted = {
  contentMode: "populated",
  previewRole: null,
  brandTheme: "civitas",
  adminBarVisible: true,
}

function readPersisted(): Persisted {
  if (typeof window === "undefined") return DEFAULTS
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULTS
    return { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Persisted>) }
  } catch {
    // Private mode, blocked storage, corrupt value — defaults are fine.
    return DEFAULTS
  }
}

export function AdminProvider({ children }: { children: ReactNode }) {
  // Start from DEFAULTS on both server and first client render, then adopt the
  // stored values in an effect. Reading localStorage during render would make
  // the server and client markup disagree and blow up hydration.
  const [state, setState] = useState<Persisted>(DEFAULTS)
  const [panelOpen, setPanelOpen] = useState(false)

  useEffect(() => {
    if (DEMO_TOOLBAR_ENABLED) setState(readPersisted())
  }, [])

  // Brand theme rides on <html data-theme>, alongside next-themes' own light /
  // dark class. Applied here rather than in the toolbar so it survives hiding
  // the bar, and so it is a no-op wherever the toolbar is disabled.
  useEffect(() => {
    if (!DEMO_TOOLBAR_ENABLED) return
    document.documentElement.setAttribute("data-theme", state.brandTheme)
  }, [state.brandTheme])

  const persist = useCallback((next: Persisted) => {
    setState(next)
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Not being able to remember the choice is not worth breaking the page.
    }
  }, [])

  const value: AdminContextType = {
    enabled: DEMO_TOOLBAR_ENABLED,

    adminBarVisible: state.adminBarVisible,
    setAdminBarVisible: (v) => persist({ ...state, adminBarVisible: v }),

    contentMode: state.contentMode,
    setContentMode: (contentMode) => persist({ ...state, contentMode }),

    previewRole: state.previewRole,
    setPreviewRole: (previewRole) => persist({ ...state, previewRole }),

    brandTheme: state.brandTheme,
    setBrandTheme: (brandTheme) => persist({ ...state, brandTheme }),

    panelOpen,
    setPanelOpen,

    isPopulated: state.contentMode === "populated",

    reset: () => persist(DEFAULTS),

    impersonateRole: state.previewRole ?? "visitor",
    setImpersonateRole: (role) => persist({ ...state, previewRole: role }),
  }

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
}

export function useAdmin() {
  const context = useContext(AdminContext)
  if (context === undefined) {
    throw new Error("useAdmin must be used within an AdminProvider")
  }
  return context
}
