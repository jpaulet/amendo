"use client"

import { useAdmin } from "./admin-provider"
import type { ReactNode } from "react"

export function AdminLayoutWrapper({ children }: { children: ReactNode }) {
  const { adminBarVisible } = useAdmin()
  return (
    <main
      className="min-h-screen"
      style={{ paddingTop: adminBarVisible ? "calc(4rem + 20px)" : "4rem" }}
    >
      {children}
    </main>
  )
}
