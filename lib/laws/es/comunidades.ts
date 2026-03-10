// ═══════════════════════════════════════════════════════════════════════
// DEMOCRACY PROJECT — Spanish Comunidades Autónomas
// All 17 autonomous communities + 2 autonomous cities
// ═══════════════════════════════════════════════════════════════════════

export interface ComunidadAutonoma {
  id: string
  name: string
  nameOfficial: string // Official name in co-official language if applicable
  code: string // ISO 3166-2:ES code
  capital: string
  coOfficialLanguages: string[] // Languages besides Castellano
  estatutoDeAutonomia: string // Name of the Statute of Autonomy
  estatutoYear: number
  lastReformYear?: number
  provincias: string[]
  hasOwnCivilLaw: boolean // Has its own civil law (Derecho Foral)
  specialFinancing: boolean // Concierto/Convenio económico
}

export const COMUNIDADES_AUTONOMAS: ComunidadAutonoma[] = [
  {
    id: "andalucia",
    name: "Andalucía",
    nameOfficial: "Andalucía",
    code: "ES-AN",
    capital: "Sevilla",
    coOfficialLanguages: [],
    estatutoDeAutonomia: "Estatuto de Autonomía de Andalucía",
    estatutoYear: 1981,
    lastReformYear: 2007,
    provincias: ["Almería", "Cádiz", "Córdoba", "Granada", "Huelva", "Jaén", "Málaga", "Sevilla"],
    hasOwnCivilLaw: false,
    specialFinancing: false,
  },
  {
    id: "aragon",
    name: "Aragón",
    nameOfficial: "Aragón",
    code: "ES-AR",
    capital: "Zaragoza",
    coOfficialLanguages: [],
    estatutoDeAutonomia: "Estatuto de Autonomía de Aragón",
    estatutoYear: 1982,
    lastReformYear: 2007,
    provincias: ["Huesca", "Teruel", "Zaragoza"],
    hasOwnCivilLaw: true, // Derecho foral aragonés
    specialFinancing: false,
  },
  {
    id: "asturias",
    name: "Asturias",
    nameOfficial: "Principado de Asturias / Principáu d'Asturies",
    code: "ES-AS",
    capital: "Oviedo",
    coOfficialLanguages: ["asturiano"],
    estatutoDeAutonomia: "Estatuto de Autonomía del Principado de Asturias",
    estatutoYear: 1981,
    lastReformYear: 1999,
    provincias: ["Asturias"],
    hasOwnCivilLaw: false,
    specialFinancing: false,
  },
  {
    id: "illes_balears",
    name: "Illes Balears",
    nameOfficial: "Illes Balears",
    code: "ES-IB",
    capital: "Palma",
    coOfficialLanguages: ["ca"], // Catalan
    estatutoDeAutonomia: "Estatut d'Autonomia de les Illes Balears",
    estatutoYear: 1983,
    lastReformYear: 2007,
    provincias: ["Illes Balears"],
    hasOwnCivilLaw: true, // Derecho civil balear
    specialFinancing: false,
  },
  {
    id: "canarias",
    name: "Canarias",
    nameOfficial: "Canarias",
    code: "ES-CN",
    capital: "Santa Cruz de Tenerife / Las Palmas de Gran Canaria",
    coOfficialLanguages: [],
    estatutoDeAutonomia: "Estatuto de Autonomía de Canarias",
    estatutoYear: 1982,
    lastReformYear: 2018,
    provincias: ["Las Palmas", "Santa Cruz de Tenerife"],
    hasOwnCivilLaw: false,
    specialFinancing: false,
  },
  {
    id: "cantabria",
    name: "Cantabria",
    nameOfficial: "Cantabria",
    code: "ES-CB",
    capital: "Santander",
    coOfficialLanguages: [],
    estatutoDeAutonomia: "Estatuto de Autonomía de Cantabria",
    estatutoYear: 1981,
    lastReformYear: 1998,
    provincias: ["Cantabria"],
    hasOwnCivilLaw: false,
    specialFinancing: false,
  },
  {
    id: "castilla_la_mancha",
    name: "Castilla-La Mancha",
    nameOfficial: "Castilla-La Mancha",
    code: "ES-CM",
    capital: "Toledo",
    coOfficialLanguages: [],
    estatutoDeAutonomia: "Estatuto de Autonomía de Castilla-La Mancha",
    estatutoYear: 1982,
    lastReformYear: 2014,
    provincias: ["Albacete", "Ciudad Real", "Cuenca", "Guadalajara", "Toledo"],
    hasOwnCivilLaw: false,
    specialFinancing: false,
  },
  {
    id: "castilla_y_leon",
    name: "Castilla y León",
    nameOfficial: "Castilla y León",
    code: "ES-CL",
    capital: "Valladolid",
    coOfficialLanguages: [],
    estatutoDeAutonomia: "Estatuto de Autonomía de Castilla y León",
    estatutoYear: 1983,
    lastReformYear: 2007,
    provincias: ["Ávila", "Burgos", "León", "Palencia", "Salamanca", "Segovia", "Soria", "Valladolid", "Zamora"],
    hasOwnCivilLaw: false,
    specialFinancing: false,
  },
  {
    id: "cataluna",
    name: "Cataluña",
    nameOfficial: "Catalunya",
    code: "ES-CT",
    capital: "Barcelona",
    coOfficialLanguages: ["ca", "oc"], // Catalan and Aranese (Occitan)
    estatutoDeAutonomia: "Estatut d'Autonomia de Catalunya",
    estatutoYear: 1979,
    lastReformYear: 2006,
    provincias: ["Barcelona", "Girona", "Lleida", "Tarragona"],
    hasOwnCivilLaw: true, // Codi Civil de Catalunya
    specialFinancing: false,
  },
  {
    id: "extremadura",
    name: "Extremadura",
    nameOfficial: "Extremadura",
    code: "ES-EX",
    capital: "Mérida",
    coOfficialLanguages: [],
    estatutoDeAutonomia: "Estatuto de Autonomía de Extremadura",
    estatutoYear: 1983,
    lastReformYear: 2011,
    provincias: ["Badajoz", "Cáceres"],
    hasOwnCivilLaw: false,
    specialFinancing: false,
  },
  {
    id: "galicia",
    name: "Galicia",
    nameOfficial: "Galicia / Galiza",
    code: "ES-GA",
    capital: "Santiago de Compostela",
    coOfficialLanguages: ["gl"], // Galician
    estatutoDeAutonomia: "Estatuto de Autonomía de Galicia",
    estatutoYear: 1981,
    lastReformYear: undefined,
    provincias: ["A Coruña", "Lugo", "Ourense", "Pontevedra"],
    hasOwnCivilLaw: true, // Derecho civil gallego
    specialFinancing: false,
  },
  {
    id: "comunidad_de_madrid",
    name: "Comunidad de Madrid",
    nameOfficial: "Comunidad de Madrid",
    code: "ES-MD",
    capital: "Madrid",
    coOfficialLanguages: [],
    estatutoDeAutonomia: "Estatuto de Autonomía de la Comunidad de Madrid",
    estatutoYear: 1983,
    lastReformYear: 1998,
    provincias: ["Madrid"],
    hasOwnCivilLaw: false,
    specialFinancing: false,
  },
  {
    id: "region_de_murcia",
    name: "Región de Murcia",
    nameOfficial: "Región de Murcia",
    code: "ES-MC",
    capital: "Murcia",
    coOfficialLanguages: [],
    estatutoDeAutonomia: "Estatuto de Autonomía de la Región de Murcia",
    estatutoYear: 1982,
    lastReformYear: 1998,
    provincias: ["Murcia"],
    hasOwnCivilLaw: false,
    specialFinancing: false,
  },
  {
    id: "navarra",
    name: "Navarra",
    nameOfficial: "Comunidad Foral de Navarra / Nafarroako Foru Komunitatea",
    code: "ES-NC",
    capital: "Pamplona",
    coOfficialLanguages: ["eu"], // Basque (in certain zones)
    estatutoDeAutonomia: "Ley Orgánica de Reintegración y Amejoramiento del Régimen Foral de Navarra (LORAFNA)",
    estatutoYear: 1982,
    lastReformYear: 2010,
    provincias: ["Navarra"],
    hasOwnCivilLaw: true, // Fuero Nuevo de Navarra / Compilación del Derecho Civil Foral de Navarra
    specialFinancing: true, // Convenio Económico
  },
  {
    id: "pais_vasco",
    name: "País Vasco",
    nameOfficial: "Euskadi / País Vasco",
    code: "ES-PV",
    capital: "Vitoria-Gasteiz",
    coOfficialLanguages: ["eu"], // Basque
    estatutoDeAutonomia: "Estatuto de Autonomía del País Vasco (Estatuto de Gernika)",
    estatutoYear: 1979,
    lastReformYear: undefined,
    provincias: ["Álava/Araba", "Gipuzkoa", "Bizkaia"],
    hasOwnCivilLaw: true, // Derecho civil foral vasco
    specialFinancing: true, // Concierto Económico
  },
  {
    id: "la_rioja",
    name: "La Rioja",
    nameOfficial: "La Rioja",
    code: "ES-RI",
    capital: "Logroño",
    coOfficialLanguages: [],
    estatutoDeAutonomia: "Estatuto de Autonomía de La Rioja",
    estatutoYear: 1982,
    lastReformYear: 1999,
    provincias: ["La Rioja"],
    hasOwnCivilLaw: false,
    specialFinancing: false,
  },
  {
    id: "comunitat_valenciana",
    name: "Comunitat Valenciana",
    nameOfficial: "Comunitat Valenciana",
    code: "ES-VC",
    capital: "Valencia",
    coOfficialLanguages: ["ca"], // Valencian (variant of Catalan)
    estatutoDeAutonomia: "Estatut d'Autonomia de la Comunitat Valenciana",
    estatutoYear: 1982,
    lastReformYear: 2006,
    provincias: ["Alicante/Alacant", "Castellón/Castelló", "Valencia/València"],
    hasOwnCivilLaw: true, // Derecho civil foral valenciano (limited)
    specialFinancing: false,
  },
]

// ─── Ciudades Autónomas ─────────────────────────────────────

export const CIUDADES_AUTONOMAS = [
  {
    id: "ceuta",
    name: "Ceuta",
    code: "ES-CE",
    estatutoDeAutonomia: "Estatuto de Autonomía de Ceuta",
    estatutoYear: 1995,
  },
  {
    id: "melilla",
    name: "Melilla",
    code: "ES-ML",
    estatutoDeAutonomia: "Estatuto de Autonomía de Melilla",
    estatutoYear: 1995,
  },
]

// ─── Helpers ────────────────────────────────────────────────

export function getComunidadById(id: string): ComunidadAutonoma | undefined {
  return COMUNIDADES_AUTONOMAS.find((ca) => ca.id === id)
}

export function getComunidadesByLanguage(lang: string): ComunidadAutonoma[] {
  return COMUNIDADES_AUTONOMAS.filter((ca) => ca.coOfficialLanguages.includes(lang))
}

export function getComunidadesWithForalLaw(): ComunidadAutonoma[] {
  return COMUNIDADES_AUTONOMAS.filter((ca) => ca.hasOwnCivilLaw)
}
