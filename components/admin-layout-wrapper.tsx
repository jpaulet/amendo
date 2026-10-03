"use client"

import { useAdmin } from "./admin-provider"
import type { ReactNode } from "react"

export function AdminLayoutWrapper({ children }: { children: ReactNode }) {
  const { enabled, adminBarVisible } = useAdmin()
  // The strip only occupies space when it is both enabled at build time and
  // not hidden by the operator.
  const showing = enabled && adminBarVisible
  return (
    <main
      className="min-h-screen"
      style={{ paddingTop: showing ? "calc(4rem + 20px)" : "4rem" }}
    >
      {children}
    </main>
  )
}
