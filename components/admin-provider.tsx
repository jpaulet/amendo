"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"

export type ContentMode = "populated" | "empty"

export type ImpersonateRole =
  | "visitor"     // not logged in
  | "member"      // email verified
  | "citizen"     // 2FA verified
  | "verified"    // eID verified
  | "expert"      // professional credential
  | "admin"       // full admin

export interface AdminContextType {
  // Master toggle
  adminBarVisible: boolean
  setAdminBarVisible: (v: boolean) => void

  // Content mode: show fake data or empty portal
  contentMode: ContentMode
  setContentMode: (mode: ContentMode) => void

  // User impersonation
  impersonateRole: ImpersonateRole
  setImpersonateRole: (role: ImpersonateRole) => void

  // Panel expanded
  panelOpen: boolean
  setPanelOpen: (v: boolean) => void

  // Helper: is populated?
  isPopulated: boolean
}

const AdminContext = createContext<AdminContextType | undefined>(undefined)

export function AdminProvider({ children }: { children: ReactNode }) {
  const [adminBarVisible, setAdminBarVisible] = useState(true)
  const [contentMode, setContentMode] = useState<ContentMode>("populated")
  const [impersonateRole, setImpersonateRole] = useState<ImpersonateRole>("visitor")
  const [panelOpen, setPanelOpen] = useState(false)

  return (
    <AdminContext.Provider
      value={{
        adminBarVisible,
        setAdminBarVisible,
        contentMode,
        setContentMode,
        impersonateRole,
        setImpersonateRole,
        panelOpen,
        setPanelOpen,
        isPopulated: contentMode === "populated",
      }}
    >
      {children}
    </AdminContext.Provider>
  )
}

export function useAdmin() {
  const context = useContext(AdminContext)
  if (context === undefined) {
    throw new Error("useAdmin must be used within an AdminProvider")
  }
  return context
}
