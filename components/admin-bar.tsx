"use client"

// The demo toolbar.
//
// One compact strip for showing and testing the project without touching the
// database or logging in and out: data on/off, which identity the UI renders
// for, the three brand themes, light/dark, and the locale.
//
// It is gated at build time (lib/demo-mode.ts): always in development, in
// production only behind NEXT_PUBLIC_DEMO_TOOLBAR=1. An anonymous visitor to a
// real deployment never sees it.
//
// The identity switch is COSMETIC. It changes what this browser renders and
// nothing else — the server reads the signed session cookie and is unaware of
// it, so previewing "admin" opens no doors. The strip says so out loud, because
// a control that looks like privilege escalation should explain that it isn't.

import type { ReactNode } from "react"
import { useTheme } from "next-themes"
import Link from "next/link"
import { ChevronDown, ChevronUp, Database, Eye, Moon, Palette, RotateCcw, Sun, X } from "lucide-react"
import { useAdmin, type BrandTheme, type ImpersonateRole, type PreviewRole } from "./admin-provider"
import { useI18n } from "@/lib/i18n/provider"

const ROLES: { value: PreviewRole; label: string; color: string }[] = [
  { value: null, label: "Sesión real", color: "#9ca3af" },
  { value: "visitor", label: "Invitado", color: "#94a3b8" },
  { value: "member", label: "Miembro", color: "#4ade80" },
  { value: "citizen", label: "Ciudadano", color: "#38bdf8" },
  { value: "verified", label: "Verificado", color: "#a78bfa" },
  { value: "expert", label: "Experto", color: "#fbbf24" },
  { value: "admin", label: "Admin", color: "#f87171" },
]

const THEMES: { value: BrandTheme; label: string }[] = [
  { value: "civitas", label: "Civitas" },
  { value: "swiss", label: "Swiss" },
  { value: "brutalist", label: "Brutalist" },
]

export function AdminBar() {
  const {
    enabled,
    adminBarVisible,
    setAdminBarVisible,
    contentMode,
    setContentMode,
    previewRole,
    setPreviewRole,
    brandTheme,
    setBrandTheme,
    panelOpen,
    setPanelOpen,
    reset,
  } = useAdmin()

  const { theme, setTheme } = useTheme()
  const { locale, setLocale, locales, localeNames } = useI18n()

  // Not a runtime check a client can flip — the constant is inlined at build.
  if (!enabled) return null

  if (!adminBarVisible) {
    return (
      <button
        onClick={() => setAdminBarVisible(true)}
        className="fixed right-0 top-0 z-[9999] cursor-pointer rounded-bl bg-slate-800 px-1.5 py-0.5 text-[9px] text-white transition-colors hover:bg-slate-700"
        title="Mostrar barra de demo"
      >
        <Eye className="h-2.5 w-2.5" />
      </button>
    )
  }

  const activeRole = ROLES.find((r) => r.value === previewRole) ?? ROLES[0]

  return (
    <div className="fixed inset-x-0 top-0 z-[9999] font-mono text-[10px] text-white">
      <div className="flex h-5 items-center gap-3 bg-slate-900 px-2">
        <span className="hidden shrink-0 font-bold tracking-wide text-slate-400 sm:inline">DEMO</span>

        <Segmented
          icon={<Database className="h-2.5 w-2.5" />}
          options={[
            { value: "populated", label: "Con datos" },
            { value: "empty", label: "Sin datos" },
          ]}
          value={contentMode}
          onChange={(v) => setContentMode(v as "populated" | "empty")}
        />

        <span className="text-slate-700">|</span>

        <label className="flex items-center gap-1">
          <span
            className="inline-block h-1.5 w-1.5 rounded-full"
            style={{ background: activeRole.color }}
          />
          <select
            value={previewRole === null ? "__real__" : previewRole}
            onChange={(e) =>
              setPreviewRole(
                e.target.value === "__real__" ? null : (e.target.value as ImpersonateRole)
              )
            }
            className="cursor-pointer rounded bg-slate-800 px-1 py-px text-[10px] text-white outline-none hover:bg-slate-700"
            title="Sólo cambia lo que se dibuja. No concede permisos en el servidor."
          >
            {ROLES.map((r) => (
              <option key={String(r.value)} value={r.value === null ? "__real__" : r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </label>

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setPanelOpen(!panelOpen)}
            className="flex cursor-pointer items-center gap-0.5 transition-opacity hover:opacity-80"
            title={panelOpen ? "Contraer" : "Más opciones"}
          >
            <span className="hidden sm:inline">Más</span>
            {panelOpen ? <ChevronUp className="h-2.5 w-2.5" /> : <ChevronDown className="h-2.5 w-2.5" />}
          </button>
          <Link
            href="/admin"
            className="rounded bg-white/15 px-1.5 py-px font-semibold transition-colors hover:bg-white/25"
            title="Elecciones, censo y verificación (requiere ser admin de verdad)"
          >
            Consola
          </Link>
          <button
            onClick={() => setAdminBarVisible(false)}
            className="cursor-pointer transition-opacity hover:opacity-80"
            title="Ocultar"
          >
            <X className="h-2.5 w-2.5" />
          </button>
        </div>
      </div>

      {panelOpen && (
        <div className="border-t border-slate-700 bg-slate-800 px-2 py-2">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Segmented
              icon={<Palette className="h-2.5 w-2.5" />}
              options={THEMES.map((t) => ({ value: t.value, label: t.label }))}
              value={brandTheme}
              onChange={(v) => setBrandTheme(v as BrandTheme)}
            />

            <Segmented
              icon={theme === "dark" ? <Moon className="h-2.5 w-2.5" /> : <Sun className="h-2.5 w-2.5" />}
              options={[
                { value: "light", label: "Claro" },
                { value: "dark", label: "Oscuro" },
                { value: "system", label: "Sistema" },
              ]}
              value={theme ?? "system"}
              onChange={setTheme}
            />

            <Segmented
              options={locales.map((l) => ({ value: l, label: localeNames[l] }))}
              value={locale}
              onChange={(v) => setLocale(v as typeof locale)}
            />

            <button
              onClick={reset}
              className="flex cursor-pointer items-center gap-1 rounded bg-slate-700 px-1.5 py-px transition-colors hover:bg-slate-600"
              title="Volver a los valores por defecto"
            >
              <RotateCcw className="h-2.5 w-2.5" />
              Reiniciar
            </button>
          </div>

          <p className="mt-2 max-w-3xl leading-relaxed text-slate-400">
            La identidad simulada sólo afecta a lo que se dibuja en este navegador. El servidor lee
            la cookie de sesión firmada y no ve nada de esto, así que previsualizar «Admin» no
            concede ningún permiso real — <code className="text-slate-300">/admin</code> y las rutas
            de administración siguen respondiendo 401.
          </p>
        </div>
      )}
    </div>
  )
}

function Segmented({
  icon,
  options,
  value,
  onChange,
}: {
  icon?: ReactNode
  options: { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="flex items-center gap-1">
      {icon && <span className="text-slate-500">{icon}</span>}
      <div className="flex overflow-hidden rounded border border-slate-700">
        {options.map((o) => (
          <button
            key={o.value}
            onClick={() => onChange(o.value)}
            className={`cursor-pointer px-1.5 py-px transition-colors ${
              value === o.value
                ? "bg-slate-100 font-semibold text-slate-900"
                : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}
