import type { ProposalCategory } from "@prisma/client"

export const categories = [
  {
    id: "civil-rights",
    name: "Derechos Civiles y Libertades",
    nameEn: "Civil Rights & Liberties",
    icon: "shield",
    emoji: "\u2696\uFE0F",
    description: "Derechos fundamentales, igualdad y libertades personales",
    descriptionEn: "Fundamental rights, equality and personal freedoms",
    color: "bg-blue-500",
    proposals: 47,
    trending: true,
  },
  {
    id: "economic-policy",
    name: "Política Económica",
    nameEn: "Economic Policy",
    icon: "coins",
    emoji: "\uD83D\uDCB0",
    description: "Fiscalidad, bienestar social, renta básica y reformas económicas",
    descriptionEn: "Taxation, welfare, basic income and economic reform",
    color: "bg-green-500",
    proposals: 32,
    trending: true,
  },
  {
    id: "digital-rights",
    name: "Derechos Digitales",
    nameEn: "Digital Rights",
    icon: "lock",
    emoji: "\uD83D\uDD12",
    description: "Protección de datos, libertad en internet y soberanía digital",
    descriptionEn: "Data protection, internet freedom and digital sovereignty",
    color: "bg-purple-500",
    proposals: 28,
    trending: true,
  },
  {
    id: "environment",
    name: "Medio Ambiente",
    nameEn: "Environment",
    icon: "leaf",
    emoji: "\uD83C\uDF31",
    description: "Acción climática, sostenibilidad y derechos ambientales",
    descriptionEn: "Climate action, sustainability and environmental rights",
    color: "bg-emerald-500",
    proposals: 41,
    trending: false,
  },
  {
    id: "healthcare",
    name: "Sanidad",
    nameEn: "Healthcare",
    icon: "heart-pulse",
    emoji: "\uD83C\uDFE5",
    description: "Sanidad universal, salud mental y políticas de salud pública",
    descriptionEn: "Universal healthcare, mental health and public health policy",
    color: "bg-red-500",
    proposals: 23,
    trending: false,
  },
  {
    id: "education",
    name: "Educación",
    nameEn: "Education",
    icon: "book-open",
    emoji: "\uD83D\uDCDA",
    description: "Acceso educativo, libertad académica y financiación de la investigación",
    descriptionEn: "Access to education, academic freedom and research funding",
    color: "bg-orange-500",
    proposals: 19,
    trending: false,
  },
  {
    id: "governance",
    name: "Gobernanza",
    nameEn: "Governance",
    icon: "landmark",
    emoji: "\uD83C\uDFDB\uFE0F",
    description: "Sistemas electorales, transparencia y rendición de cuentas",
    descriptionEn: "Electoral systems, transparency and accountability",
    color: "bg-indigo-500",
    proposals: 35,
    trending: false,
  },
  {
    id: "justice",
    name: "Justicia",
    nameEn: "Justice",
    icon: "scale",
    emoji: "\u2696\uFE0F",
    description: "Reformas judiciales, procedimientos legales y acceso a la justicia",
    descriptionEn: "Judicial reform, legal procedure and access to justice",
    color: "bg-gray-500",
    proposals: 16,
    trending: false,
  },
  {
    id: "labor-rights",
    name: "Derechos Laborales",
    nameEn: "Labour Rights",
    icon: "hard-hat",
    emoji: "\uD83D\uDC77",
    description: "Condiciones laborales, sindicatos y protección del empleo",
    descriptionEn: "Working conditions, unions and job protection",
    color: "bg-yellow-500",
    proposals: 21,
    trending: false,
  },
  {
    id: "immigration",
    name: "Inmigración y Ciudadanía",
    nameEn: "Immigration & Citizenship",
    icon: "globe",
    emoji: "\uD83C\uDF0D",
    description: "Política migratoria, derechos de ciudadanía e integración",
    descriptionEn: "Migration policy, citizenship rights and integration",
    color: "bg-teal-500",
    proposals: 14,
    trending: false,
  },
]

export const getCategoryById = (id: string) => categories.find((cat) => cat.id === id)
export const getTrendingCategories = () => categories.filter((cat) => cat.trending)

// ─── Category identifiers ────────────────────────────────────────────
//
// Three names exist for the same concept and they must not be confused:
//
//   id    "economic-policy"      — URLs and API query strings
//   enum  ECONOMIC_POLICY        — the ProposalCategory column in Postgres
//   name  "Política Económica"   — what a citizen reads
//
// The mapping between id and enum is mechanical, so derive it rather than
// maintaining a second table that can drift.

const toEnumName = (id: string) => id.replace(/-/g, "_").toUpperCase()

const ID_TO_ENUM = new Map<string, ProposalCategory>(
  categories.map((c) => [c.id, toEnumName(c.id) as ProposalCategory])
)
const ENUM_TO_ID = new Map<string, string>(
  categories.map((c) => [toEnumName(c.id), c.id])
)
const NAME_TO_ENUM = new Map<string, ProposalCategory>(
  categories.map((c) => [c.name.toLowerCase(), toEnumName(c.id) as ProposalCategory])
)

/**
 * Resolve any of the three forms to the database enum.
 *
 * The proposal form posts the Spanish display name while the category pages
 * link by id, so both have to be accepted at the API boundary. Returns null
 * for anything unrecognised — callers reject rather than guessing, because
 * guessing files a proposal under the wrong policy area.
 */
export function toCategoryEnum(value: string | null | undefined): ProposalCategory | null {
  if (!value) return null
  const raw = value.trim()
  return (
    ID_TO_ENUM.get(raw.toLowerCase()) ??
    NAME_TO_ENUM.get(raw.toLowerCase()) ??
    ID_TO_ENUM.get(raw.toLowerCase().replace(/_/g, "-")) ??
    null
  )
}

/** The URL/query id for a database enum value. */
export function toCategoryId(value: string): string {
  return ENUM_TO_ID.get(value) ?? value.toLowerCase().replace(/_/g, "-")
}

/**
 * The citizen-facing display name for a database enum value.
 *
 * The proposals list filters client-side by comparing against this string, so
 * responses keep carrying it even though the column holds the enum.
 */
export function toCategoryName(value: string): string {
  const id = toCategoryId(value)
  return categories.find((c) => c.id === id)?.name ?? value
}

// ─── Display language ───────────────────────────────────────────────
// Category names are stored and posted in Spanish (see toCategoryEnum); only
// the label a visitor reads changes with the locale.

const EXTRA_EN: Record<string, string> = {
  "Vivienda y Urbanismo": "Housing & Urban Planning",
  "Vivienda": "Housing",
}
const NAME_TO_EN = new Map<string, string>([
  ...categories.map((c) => [c.name, c.nameEn] as [string, string]),
  ...Object.entries(EXTRA_EN),
])

/** The label to show for a (Spanish) category name in the given locale. */
export function categoryLabel(name: string, locale: string): string {
  return locale === "en" ? NAME_TO_EN.get(name) ?? name : name
}
