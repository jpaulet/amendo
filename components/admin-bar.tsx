"use client"

import { useAdmin, type ContentMode, type ImpersonateRole } from "./admin-provider"
import { ChevronDown, ChevronUp, Eye, EyeOff, Database, User, Settings, X } from "lucide-react"

const roleLabels: Record<ImpersonateRole, { label: string; color: string }> = {
  visitor:  { label: "Visitor (not logged)", color: "#888" },
  member:   { label: "Member (email)",       color: "#4a9" },
  citizen:  { label: "Citizen (2FA)",        color: "#49a" },
  verified: { label: "Verified (eID)",       color: "#a4f" },
  expert:   { label: "Expert (credential)",  color: "#fa4" },
  admin:    { label: "Admin (god mode)",     color: "#f44" },
}

const roles: ImpersonateRole[] = ["visitor", "member", "citizen", "verified", "expert", "admin"]

export function AdminBar() {
  const {
    adminBarVisible,
    setAdminBarVisible,
    contentMode,
    setContentMode,
    impersonateRole,
    setImpersonateRole,
    panelOpen,
    setPanelOpen,
  } = useAdmin()

  if (!adminBarVisible) {
    return (
      <button
        onClick={() => setAdminBarVisible(true)}
        className="fixed top-0 right-0 z-[9999] bg-red-600 text-white text-[9px] px-1.5 py-0.5 rounded-bl cursor-pointer hover:bg-red-500 transition-colors"
        title="Show admin bar"
      >
        <Settings className="h-2.5 w-2.5" />
      </button>
    )
  }

  const currentRole = roleLabels[impersonateRole]

  return (
    <>
      {/* The 20px fixed bar */}
      <div
        className="fixed top-0 left-0 right-0 z-[9999] flex items-center justify-between px-3 select-none"
        style={{
          height: "20px",
          background: "linear-gradient(90deg, #b91c1c 0%, #991b1b 50%, #7f1d1d 100%)",
          color: "white",
          fontSize: "10px",
          fontFamily: "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, monospace",
          letterSpacing: "0.02em",
        }}
      >
        {/* Left: mode + role */}
        <div className="flex items-center gap-3">
          {/* Content mode toggle */}
          <button
            onClick={() => setContentMode(contentMode === "populated" ? "empty" : "populated")}
            className="flex items-center gap-1 hover:opacity-80 transition-opacity cursor-pointer"
            title={contentMode === "populated" ? "Switch to empty portal" : "Switch to populated portal"}
          >
            {contentMode === "populated" ? (
              <Database className="h-2.5 w-2.5" />
            ) : (
              <EyeOff className="h-2.5 w-2.5" />
            )}
            <span className="uppercase font-bold tracking-wider">
              {contentMode === "populated" ? "Demo data" : "Empty"}
            </span>
          </button>

          <span className="opacity-30">|</span>

          {/* Role selector */}
          <div className="flex items-center gap-1">
            <User className="h-2.5 w-2.5" />
            <select
              value={impersonateRole}
              onChange={(e) => setImpersonateRole(e.target.value as ImpersonateRole)}
              className="bg-transparent border-none outline-none text-white cursor-pointer appearance-none font-bold uppercase tracking-wider"
              style={{
                fontSize: "10px",
                WebkitAppearance: "none",
                paddingRight: "12px",
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                backgroundRepeat: "no-repeat",
                backgroundPosition: "right center",
              }}
            >
              {roles.map((role) => (
                <option key={role} value={role} style={{ color: "#000", background: "#fff" }}>
                  {roleLabels[role].label}
                </option>
              ))}
            </select>
            <span
              className="inline-block w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: currentRole.color }}
            />
          </div>
        </div>

        {/* Center: label */}
        <div className="absolute left-1/2 -translate-x-1/2 opacity-50 font-bold uppercase tracking-widest hidden sm:block">
          Admin Mode
        </div>

        {/* Right: expand / hide */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPanelOpen(!panelOpen)}
            className="flex items-center gap-0.5 hover:opacity-80 transition-opacity cursor-pointer"
            title={panelOpen ? "Collapse panel" : "Expand panel"}
          >
            <span className="hidden sm:inline">More</span>
            {panelOpen ? <ChevronUp className="h-2.5 w-2.5" /> : <ChevronDown className="h-2.5 w-2.5" />}
          </button>
          <button
            onClick={() => setAdminBarVisible(false)}
            className="hover:opacity-80 transition-opacity cursor-pointer"
            title="Hide admin bar"
          >
            <X className="h-2.5 w-2.5" />
          </button>
        </div>
      </div>

      {/* Expanded panel */}
      {panelOpen && (
        <div
          className="fixed left-0 right-0 z-[9998] border-b border-red-800/50 shadow-lg"
          style={{
            top: "20px",
            background: "linear-gradient(180deg, #1c1917 0%, #0c0a09 100%)",
            color: "#e7e5e4",
            fontFamily: "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, monospace",
            fontSize: "11px",
          }}
        >
          <div className="container mx-auto px-4 py-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

              {/* Content Mode */}
              <div>
                <div className="text-[9px] uppercase tracking-widest text-red-400 font-bold mb-1.5">Content Mode</div>
                <div className="flex gap-1">
                  {(["populated", "empty"] as ContentMode[]).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setContentMode(mode)}
                      className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-all ${
                        contentMode === mode
                          ? "bg-red-600 text-white"
                          : "bg-stone-800 text-stone-400 hover:bg-stone-700"
                      }`}
                    >
                      {mode === "populated" ? "Demo Data" : "Empty Portal"}
                    </button>
                  ))}
                </div>
                <p className="text-[9px] text-stone-500 mt-1">
                  {contentMode === "populated"
                    ? "Showing fake proposals, votes, comments"
                    : "Empty state — first visitor experience"}
                </p>
              </div>

              {/* User Impersonation */}
              <div>
                <div className="text-[9px] uppercase tracking-widest text-red-400 font-bold mb-1.5">Impersonate User</div>
                <div className="flex flex-wrap gap-1">
                  {roles.map((role) => (
                    <button
                      key={role}
                      onClick={() => setImpersonateRole(role)}
                      className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer transition-all ${
                        impersonateRole === role
                          ? "text-white"
                          : "bg-stone-800 text-stone-400 hover:bg-stone-700"
                      }`}
                      style={
                        impersonateRole === role
                          ? { backgroundColor: roleLabels[role].color }
                          : undefined
                      }
                    >
                      {role}
                    </button>
                  ))}
                </div>
                <p className="text-[9px] text-stone-500 mt-1">
                  Currently: {currentRole.label}
                </p>
              </div>

              {/* Quick Info */}
              <div>
                <div className="text-[9px] uppercase tracking-widest text-red-400 font-bold mb-1.5">Current State</div>
                <div className="space-y-0.5 text-[10px]">
                  <div className="flex justify-between">
                    <span className="text-stone-500">Content:</span>
                    <span className="font-bold">{contentMode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">User:</span>
                    <span className="font-bold" style={{ color: currentRole.color }}>{impersonateRole}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-stone-500">Logged in:</span>
                    <span className="font-bold">{impersonateRole === "visitor" ? "No" : "Yes"}</span>
                  </div>
                </div>
              </div>

              {/* Shortcuts */}
              <div>
                <div className="text-[9px] uppercase tracking-widest text-red-400 font-bold mb-1.5">Quick Scenarios</div>
                <div className="flex flex-col gap-1">
                  <button
                    onClick={() => { setContentMode("empty"); setImpersonateRole("visitor") }}
                    className="px-2 py-1 rounded bg-stone-800 text-stone-300 text-[10px] font-bold cursor-pointer hover:bg-stone-700 text-left transition-all"
                  >
                    First-time visitor (empty)
                  </button>
                  <button
                    onClick={() => { setContentMode("populated"); setImpersonateRole("visitor") }}
                    className="px-2 py-1 rounded bg-stone-800 text-stone-300 text-[10px] font-bold cursor-pointer hover:bg-stone-700 text-left transition-all"
                  >
                    Returning visitor (populated)
                  </button>
                  <button
                    onClick={() => { setContentMode("populated"); setImpersonateRole("member") }}
                    className="px-2 py-1 rounded bg-stone-800 text-stone-300 text-[10px] font-bold cursor-pointer hover:bg-stone-700 text-left transition-all"
                  >
                    Logged-in member
                  </button>
                  <button
                    onClick={() => { setContentMode("populated"); setImpersonateRole("admin") }}
                    className="px-2 py-1 rounded bg-stone-800 text-stone-300 text-[10px] font-bold cursor-pointer hover:bg-stone-700 text-left transition-all"
                  >
                    Admin (full access)
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </>
  )
}
