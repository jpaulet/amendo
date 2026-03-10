// ═══════════════════════════════════════════════════════════════════════
// DEMOCRACY PROJECT — Regional / Foral Laws
// CC.AA.-specific legislation (Derecho Foral, autonomous community laws)
// ═══════════════════════════════════════════════════════════════════════

export interface RegionalLaw {
  id: string
  comunidadAutonomaId: string
  title: string
  shortTitle?: string
  type: "foral" | "autonomica" | "compilacion" | "estatuto_desarrollo"
  area: "civil" | "fiscal" | "administrativo" | "social" | "educacion" | "sanidad" | "vivienda" | "medio_ambiente" | "urbanismo" | "lengua" | "otro"
  description: string
  boeUrl?: string
  diarOficialUrl?: string // Diario oficial de la CC.AA.
  year: number
  isActive: boolean
}

export const REGIONAL_LAWS: RegionalLaw[] = [
  // ══════════════════════════════════════════
  // CATALUÑA — Derecho Civil Catalán
  // ══════════════════════════════════════════
  {
    id: "cat-codi-civil",
    comunidadAutonomaId: "cataluna",
    title: "Codi Civil de Catalunya",
    shortTitle: "CCCat",
    type: "foral",
    area: "civil",
    description: "Código civil propio de Cataluña. Contiene 6 libros: disposiciones generales, persona y familia, persona jurídica, sucesiones, derechos reales, obligaciones y contratos.",
    year: 2002,
    isActive: true,
  },
  {
    id: "cat-codi-consum",
    comunidadAutonomaId: "cataluna",
    title: "Codi de Consum de Catalunya",
    type: "autonomica",
    area: "civil",
    description: "Código de Consumo de Cataluña. Regula los derechos de los consumidores y usuarios en el ámbito catalán.",
    year: 2010,
    isActive: true,
  },
  {
    id: "cat-politica-linguistica",
    comunidadAutonomaId: "cataluna",
    title: "Llei de Política Lingüística",
    type: "autonomica",
    area: "lengua",
    description: "Regula el uso del catalán y el aranés como lenguas propias de Cataluña.",
    year: 1998,
    isActive: true,
  },
  {
    id: "cat-educacio",
    comunidadAutonomaId: "cataluna",
    title: "Llei d'Educació de Catalunya (LEC)",
    shortTitle: "LEC",
    type: "autonomica",
    area: "educacion",
    description: "Ley propia del sistema educativo de Cataluña.",
    year: 2009,
    isActive: true,
  },
  {
    id: "cat-urbanisme",
    comunidadAutonomaId: "cataluna",
    title: "Text refós de la Llei d'Urbanisme",
    type: "autonomica",
    area: "urbanismo",
    description: "Legislación urbanística de Cataluña.",
    year: 2010,
    isActive: true,
  },

  // ══════════════════════════════════════════
  // PAÍS VASCO — Derecho Civil Foral Vasco
  // ══════════════════════════════════════════
  {
    id: "pv-derecho-civil",
    comunidadAutonomaId: "pais_vasco",
    title: "Ley de Derecho Civil Vasco",
    type: "foral",
    area: "civil",
    description: "Ley 5/2015. Unifica el derecho civil foral de los tres territorios históricos (Álava, Gipuzkoa, Bizkaia). Regula vecindad civil, troncalidad, sucesiones, régimen matrimonial.",
    year: 2015,
    isActive: true,
  },
  {
    id: "pv-concierto-economico",
    comunidadAutonomaId: "pais_vasco",
    title: "Concierto Económico",
    type: "foral",
    area: "fiscal",
    description: "Sistema de financiación propio del País Vasco. Las Diputaciones Forales recaudan impuestos propios y transfieren un cupo al Estado.",
    year: 2002,
    isActive: true,
  },
  {
    id: "pv-normalizacion-euskera",
    comunidadAutonomaId: "pais_vasco",
    title: "Ley Básica de Normalización del Uso del Euskera",
    type: "autonomica",
    area: "lengua",
    description: "Ley 10/1982. Regula el uso del euskera como lengua oficial junto al castellano en el País Vasco.",
    year: 1982,
    isActive: true,
  },

  // ══════════════════════════════════════════
  // NAVARRA — Fuero Nuevo
  // ══════════════════════════════════════════
  {
    id: "nav-fuero-nuevo",
    comunidadAutonomaId: "navarra",
    title: "Fuero Nuevo de Navarra — Compilación del Derecho Civil Foral de Navarra",
    shortTitle: "Fuero Nuevo",
    type: "compilacion",
    area: "civil",
    description: "Compilación de 596 leyes del derecho civil foral navarro. Cubre persona, familia, sucesiones, derechos reales, obligaciones. Actualizado por Ley Foral 21/2019.",
    year: 1973,
    isActive: true,
  },
  {
    id: "nav-convenio-economico",
    comunidadAutonomaId: "navarra",
    title: "Convenio Económico entre el Estado y Navarra",
    type: "foral",
    area: "fiscal",
    description: "Sistema de financiación propio de Navarra. La Comunidad Foral recauda y gestiona sus propios tributos.",
    year: 1990,
    isActive: true,
  },
  {
    id: "nav-euskera",
    comunidadAutonomaId: "navarra",
    title: "Ley Foral del Vascuence",
    type: "autonomica",
    area: "lengua",
    description: "Ley Foral 18/1986. Regula el uso del euskera en Navarra, estableciendo zonas vascófona, mixta y no vascófona.",
    year: 1986,
    isActive: true,
  },

  // ══════════════════════════════════════════
  // ARAGÓN — Derecho Foral Aragonés
  // ══════════════════════════════════════════
  {
    id: "ara-codigo-foral",
    comunidadAutonomaId: "aragon",
    title: "Código del Derecho Foral de Aragón",
    type: "compilacion",
    area: "civil",
    description: "Decreto Legislativo 1/2011. Texto refundido del derecho civil foral aragonés: capacidad, persona, familia, sucesiones, derechos reales.",
    year: 2011,
    isActive: true,
  },
  {
    id: "ara-parejas-hecho",
    comunidadAutonomaId: "aragon",
    title: "Ley de Parejas Estables no Casadas",
    type: "autonomica",
    area: "civil",
    description: "Ley 6/1999. Pionera en España en regular las parejas de hecho.",
    year: 1999,
    isActive: true,
  },

  // ══════════════════════════════════════════
  // GALICIA — Derecho Civil Gallego
  // ══════════════════════════════════════════
  {
    id: "gal-derecho-civil",
    comunidadAutonomaId: "galicia",
    title: "Ley de Derecho Civil de Galicia",
    type: "foral",
    area: "civil",
    description: "Ley 2/2006. Regula instituciones propias: comunidad de montes vecinales, compañía familiar gallega, apartación, mejora, servidumbres.",
    year: 2006,
    isActive: true,
  },
  {
    id: "gal-normalizacion-linguistica",
    comunidadAutonomaId: "galicia",
    title: "Lei de Normalización Lingüística",
    type: "autonomica",
    area: "lengua",
    description: "Ley 3/1983. Regula el uso del gallego como lengua propia de Galicia.",
    year: 1983,
    isActive: true,
  },

  // ══════════════════════════════════════════
  // ILLES BALEARS — Derecho Civil Balear
  // ══════════════════════════════════════════
  {
    id: "bal-compilacion-civil",
    comunidadAutonomaId: "illes_balears",
    title: "Compilación del Derecho Civil de las Islas Baleares",
    type: "compilacion",
    area: "civil",
    description: "Decreto Legislativo 79/1990. Derecho civil propio diferenciado por islas: Mallorca, Menorca, Ibiza-Formentera. Regula régimen económico matrimonial, sucesiones, derechos reales.",
    year: 1990,
    isActive: true,
  },
  {
    id: "bal-normalitzacio-linguistica",
    comunidadAutonomaId: "illes_balears",
    title: "Llei de Normalització Lingüística",
    type: "autonomica",
    area: "lengua",
    description: "Ley 3/1986. Regula el uso del catalán como lengua propia de las Islas Baleares.",
    year: 1986,
    isActive: true,
  },

  // ══════════════════════════════════════════
  // COMUNITAT VALENCIANA — Derecho Civil Valenciano
  // ══════════════════════════════════════════
  {
    id: "val-regimen-economico",
    comunidadAutonomaId: "comunitat_valenciana",
    title: "Ley de Régimen Económico Matrimonial Valenciano",
    type: "foral",
    area: "civil",
    description: "Ley 10/2007. Recuperó parcialmente el derecho civil foral valenciano (anulada parcialmente por el TC en STC 82/2016).",
    year: 2007,
    isActive: false, // Partially struck down by TC
  },
  {
    id: "val-us-valencia",
    comunidadAutonomaId: "comunitat_valenciana",
    title: "Llei d'Ús i Ensenyament del Valencià",
    type: "autonomica",
    area: "lengua",
    description: "Ley 4/1983. Regula el uso del valenciano como lengua propia de la Comunitat Valenciana.",
    year: 1983,
    isActive: true,
  },
  {
    id: "val-vivienda",
    comunidadAutonomaId: "comunitat_valenciana",
    title: "Ley por la Función Social de la Vivienda",
    type: "autonomica",
    area: "vivienda",
    description: "Ley 2/2017. Regula la función social de la vivienda en la Comunitat Valenciana.",
    year: 2017,
    isActive: true,
  },

  // ══════════════════════════════════════════
  // ANDALUCÍA
  // ══════════════════════════════════════════
  {
    id: "and-vivienda",
    comunidadAutonomaId: "andalucia",
    title: "Ley del Derecho a la Vivienda",
    type: "autonomica",
    area: "vivienda",
    description: "Ley 1/2010. Regula el derecho a la vivienda en Andalucía.",
    year: 2010,
    isActive: true,
  },
  {
    id: "and-educacion",
    comunidadAutonomaId: "andalucia",
    title: "Ley de Educación de Andalucía (LEA)",
    shortTitle: "LEA",
    type: "autonomica",
    area: "educacion",
    description: "Ley 17/2007. Ley propia del sistema educativo andaluz.",
    year: 2007,
    isActive: true,
  },

  // ══════════════════════════════════════════
  // COMUNIDAD DE MADRID
  // ══════════════════════════════════════════
  {
    id: "mad-suelo",
    comunidadAutonomaId: "comunidad_de_madrid",
    title: "Ley del Suelo de la Comunidad de Madrid",
    type: "autonomica",
    area: "urbanismo",
    description: "Ley 9/2001. Legislación urbanística de la Comunidad de Madrid.",
    year: 2001,
    isActive: true,
  },
  {
    id: "mad-vivienda",
    comunidadAutonomaId: "comunidad_de_madrid",
    title: "Ley de Vivienda de la Comunidad de Madrid",
    type: "autonomica",
    area: "vivienda",
    description: "Regula las políticas de vivienda en la Comunidad de Madrid.",
    year: 2003,
    isActive: true,
  },

  // ══════════════════════════════════════════
  // ASTURIAS
  // ══════════════════════════════════════════
  {
    id: "ast-uso-bable",
    comunidadAutonomaId: "asturias",
    title: "Ley de Uso y Promoción del Bable/Asturiano",
    type: "autonomica",
    area: "lengua",
    description: "Ley 1/1998. Regula el uso y promoción del asturiano. No tiene estatus de lengua cooficial.",
    year: 1998,
    isActive: true,
  },

  // ══════════════════════════════════════════
  // CANARIAS
  // ══════════════════════════════════════════
  {
    id: "can-turismo",
    comunidadAutonomaId: "canarias",
    title: "Ley de Ordenación del Turismo de Canarias",
    type: "autonomica",
    area: "otro",
    description: "Ley 7/1995. Regula la actividad turística en las islas Canarias.",
    year: 1995,
    isActive: true,
  },
  {
    id: "can-territorio",
    comunidadAutonomaId: "canarias",
    title: "Ley de Ordenación del Territorio de Canarias",
    type: "autonomica",
    area: "urbanismo",
    description: "Ley de ordenación territorial y espacios naturales protegidos de Canarias.",
    year: 2017,
    isActive: true,
  },
]

// ─── Helpers ────────────────────────────────────────────────

export function getRegionalLawsByComunidad(comunidadId: string): RegionalLaw[] {
  return REGIONAL_LAWS.filter((law) => law.comunidadAutonomaId === comunidadId)
}

export function getRegionalLawsByArea(area: RegionalLaw["area"]): RegionalLaw[] {
  return REGIONAL_LAWS.filter((law) => law.area === area)
}

export function getForalLaws(): RegionalLaw[] {
  return REGIONAL_LAWS.filter((law) => law.type === "foral" || law.type === "compilacion")
}

export function getActiveLawsByComunidad(comunidadId: string): RegionalLaw[] {
  return REGIONAL_LAWS.filter((law) => law.comunidadAutonomaId === comunidadId && law.isActive)
}
