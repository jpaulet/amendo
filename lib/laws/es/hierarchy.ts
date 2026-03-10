// ═══════════════════════════════════════════════════════════════════════
// DEMOCRACY PROJECT — Spanish Legal Hierarchy
// From international human rights down to municipal ordinances
// ═══════════════════════════════════════════════════════════════════════
//
// Spain's legal hierarchy (Jerarquía normativa):
// 1. Derechos Humanos (International Human Rights)
// 2. Derecho de la UE (EU Law — primacy since accession 1986)
// 3. Constitución Española 1978
// 4. Leyes Orgánicas (require absolute majority in Congress)
// 5. Leyes Ordinarias + Decretos-Ley + Decretos Legislativos
// 6. Estatutos de Autonomía (organic laws, but quasi-constitutional for CC.AA.)
// 7. Leyes Autonómicas
// 8. Reglamentos (national and regional)
// 9. Ordenanzas Municipales
// ═══════════════════════════════════════════════════════════════════════

export type LegalLevel =
  | "derechos_humanos"
  | "derecho_ue"
  | "constitucion"
  | "ley_organica"
  | "ley_ordinaria"
  | "estatuto_autonomia"
  | "ley_autonomica"
  | "reglamento"
  | "ordenanza_municipal"

export interface LegalSource {
  id: string
  level: LegalLevel
  name: string
  nameEs: string
  description: string
  year?: number
  url?: string // Official publication URL (BOE, etc.)
  appliesTo: "internacional" | "ue" | "nacional" | "autonomica" | "local"
  comunidadAutonoma?: string // If autonomica
  isActive: boolean
}

// ─── Full Legal Hierarchy ───────────────────────────────────

export const LEGAL_HIERARCHY: Record<LegalLevel, {
  order: number
  nameEs: string
  nameEn: string
  description: string
  scope: string
  examples: string[]
}> = {
  derechos_humanos: {
    order: 0,
    nameEs: "Derechos Humanos Internacionales",
    nameEn: "International Human Rights",
    description: "Tratados y convenios internacionales ratificados por España. Art. 10.2 CE: los derechos fundamentales se interpretan conforme a la DUDH y tratados internacionales.",
    scope: "Universal — marco interpretativo obligatorio",
    examples: [
      "Declaración Universal de Derechos Humanos (DUDH, 1948)",
      "Pacto Internacional de Derechos Civiles y Políticos (PIDCP, 1966)",
      "Pacto Internacional de Derechos Económicos, Sociales y Culturales (PIDESC, 1966)",
      "Convenio Europeo de Derechos Humanos (CEDH, 1950)",
      "Carta de los Derechos Fundamentales de la UE (2000/2007)",
      "Convención sobre los Derechos del Niño (1989)",
      "Convención sobre la Eliminación de Todas las Formas de Discriminación contra la Mujer (CEDAW, 1979)",
    ],
  },
  derecho_ue: {
    order: 1,
    nameEs: "Derecho de la Unión Europea",
    nameEn: "European Union Law",
    description: "Reglamentos, Directivas y Decisiones de la UE. Primacía sobre el derecho interno según doctrina del TJUE (Costa v. ENEL, 1964). España es Estado miembro desde 1986.",
    scope: "Todo el territorio nacional",
    examples: [
      "Tratado de la Unión Europea (TUE)",
      "Tratado de Funcionamiento de la Unión Europea (TFUE)",
      "Reglamento General de Protección de Datos (RGPD, 2016/679)",
      "Directiva de Servicios Digitales (DSA)",
      "Directiva de Mercados Digitales (DMA)",
    ],
  },
  constitucion: {
    order: 2,
    nameEs: "Constitución Española de 1978",
    nameEn: "Spanish Constitution of 1978",
    description: "Norma suprema del ordenamiento jurídico español. Aprobada en referéndum el 6 de diciembre de 1978. Define derechos fundamentales, organización territorial, instituciones del Estado.",
    scope: "Todo el territorio nacional",
    examples: [
      "Título Preliminar — Principios generales (Arts. 1-9)",
      "Título I — Derechos y Deberes Fundamentales (Arts. 10-55)",
      "Título II — La Corona (Arts. 56-65)",
      "Título III — Cortes Generales (Arts. 66-96)",
      "Título VIII — Organización Territorial del Estado (Arts. 137-158)",
      "Título X — Reforma Constitucional (Arts. 166-169)",
    ],
  },
  ley_organica: {
    order: 3,
    nameEs: "Leyes Orgánicas",
    nameEn: "Organic Laws",
    description: "Requieren mayoría absoluta del Congreso para su aprobación, modificación o derogación (Art. 81 CE). Regulan derechos fundamentales, estatutos de autonomía, régimen electoral, etc.",
    scope: "Nacional, salvo las que aprueban Estatutos de Autonomía",
    examples: [
      "LO 2/1979 — Tribunal Constitucional",
      "LO 6/1985 — Poder Judicial (LOPJ)",
      "LO 5/1985 — Régimen Electoral General (LOREG)",
      "LO 3/2018 — Protección de Datos (LOPDGDD)",
      "LO 1/2004 — Violencia de Género",
      "LO 2/2006 — Educación (LOE)",
      "LO 3/2007 — Igualdad efectiva de mujeres y hombres",
    ],
  },
  ley_ordinaria: {
    order: 4,
    nameEs: "Leyes Ordinarias, Decretos-Ley y Decretos Legislativos",
    nameEn: "Ordinary Laws, Decree-Laws, and Legislative Decrees",
    description: "Leyes aprobadas por mayoría simple. Incluye Reales Decretos-Ley (urgencia, Art. 86 CE) y Decretos Legislativos (delegación, Art. 82-85 CE).",
    scope: "Nacional",
    examples: [
      "Código Civil (Real Decreto de 24 de julio de 1889)",
      "Código Penal (LO 10/1995)",
      "Ley de Enjuiciamiento Civil (Ley 1/2000)",
      "Ley General Tributaria (Ley 58/2003)",
      "Estatuto de los Trabajadores (RD Legislativo 2/2015)",
      "Ley de Procedimiento Administrativo (Ley 39/2015)",
    ],
  },
  estatuto_autonomia: {
    order: 5,
    nameEs: "Estatutos de Autonomía",
    nameEn: "Statutes of Autonomy",
    description: "Norma institucional básica de cada Comunidad Autónoma. Son Leyes Orgánicas del Estado, pero funcionan como cuasi-constituciones para las CC.AA. Definen competencias, instituciones, derechos.",
    scope: "Territorio de la Comunidad Autónoma",
    examples: [
      "Estatut d'Autonomia de Catalunya (LO 6/2006)",
      "Estatuto de Autonomía del País Vasco — Estatuto de Gernika (LO 3/1979)",
      "Estatuto de Autonomía de Andalucía (LO 2/2007)",
      "Estatuto de Autonomía de la Comunitat Valenciana (LO 1/2006)",
      "LORAFNA — Navarra (LO 13/1982)",
    ],
  },
  ley_autonomica: {
    order: 6,
    nameEs: "Leyes Autonómicas",
    nameEn: "Autonomous Community Laws",
    description: "Leyes aprobadas por los parlamentos autonómicos en materias de su competencia. Incluye las competencias exclusivas, compartidas y de desarrollo legislativo.",
    scope: "Territorio de la Comunidad Autónoma",
    examples: [
      "Codi Civil de Catalunya (Ley 29/2002)",
      "Ley Foral de Navarra (Compilación del Derecho Civil Foral, 1973/actualizada)",
      "Ley de Derecho Civil Vasco (Ley 5/2015)",
      "Ley de Derecho Civil de Galicia (Ley 2/2006)",
      "Ley de Parejas de Hecho de Aragón (Ley 6/1999)",
    ],
  },
  reglamento: {
    order: 7,
    nameEs: "Reglamentos",
    nameEn: "Regulations",
    description: "Normas subordinadas a la ley, dictadas por el gobierno (nacional o autonómico). Incluye Reales Decretos, Órdenes Ministeriales y Resoluciones.",
    scope: "Nacional o autonómico según origen",
    examples: [
      "Real Decreto (norma reglamentaria del Consejo de Ministros)",
      "Orden Ministerial",
      "Resolución",
      "Decretos del Consejo de Gobierno autonómico",
    ],
  },
  ordenanza_municipal: {
    order: 8,
    nameEs: "Ordenanzas Municipales",
    nameEn: "Municipal Ordinances",
    description: "Normas dictadas por los Ayuntamientos en ejercicio de la autonomía local (Art. 140 CE). Regulan materias como urbanismo, tráfico, medio ambiente, actividades, etc.",
    scope: "Término municipal",
    examples: [
      "Ordenanzas de urbanismo y edificación",
      "Ordenanzas de tráfico y movilidad",
      "Ordenanzas fiscales (tasas e impuestos municipales)",
      "Ordenanzas de medio ambiente y ruido",
      "Ordenanzas de actividades y espectáculos",
    ],
  },
}

// ─── Helper: Get applicable legal levels for a jurisdiction scope ───

export function getApplicableLevels(scope: "local" | "regional" | "autonomica" | "nacional"): LegalLevel[] {
  const base: LegalLevel[] = ["derechos_humanos", "derecho_ue", "constitucion"]

  switch (scope) {
    case "nacional":
      return [...base, "ley_organica", "ley_ordinaria"]
    case "autonomica":
      return [...base, "ley_organica", "estatuto_autonomia", "ley_autonomica"]
    case "regional":
      return [...base, "ley_organica", "estatuto_autonomia", "ley_autonomica", "reglamento"]
    case "local":
      return [...base, "ley_organica", "estatuto_autonomia", "ley_autonomica", "reglamento", "ordenanza_municipal"]
  }
}
