// ═══════════════════════════════════════════════════════════════════════
// DEMOCRACY PROJECT — Spanish Legal Codes
// Data extracted from BOE Biblioteca Jurídica Digital
// https://www.boe.es/biblioteca_juridica/
// ═══════════════════════════════════════════════════════════════════════

export interface SpanishCode {
  id: string
  title: string
  shortTitle?: string
  category: CodeCategory
  subcategory?: string
  boeUrl: string
  status: "actualizado" | "en_revision" | "historico"
  dateApproved?: string
  lastUpdate?: string
}

export type CodeCategory =
  | "constitucion"
  | "derecho_constitucional"
  | "derecho_discapacidad"
  | "derecho_administrativo"
  | "organizacion_administrativa"
  | "funcion_publica"
  | "seguridad_vial"
  | "seguridad_nacional"
  | "defensa"
  | "derecho_tributario"
  | "derecho_financiero"
  | "derecho_civil"
  | "derecho_penal"
  | "derecho_mercantil"
  | "sociedades_mercantiles"
  | "mercados_financieros"
  | "auditoria"
  | "plan_recuperacion"
  | "legislacion_social"
  | "derecho_procesal"
  | "educacion"
  | "sanidad"
  | "deporte"
  | "cultura"
  | "industria_energia"
  | "agricultura"
  | "comunidades_autonomas"
  | "derecho_urbanistico"
  | "vivienda"
  | "medio_ambiente"

export const CODE_CATEGORIES: Record<CodeCategory, { nameEs: string; nameEn: string }> = {
  constitucion: { nameEs: "Constitución Española", nameEn: "Spanish Constitution" },
  derecho_constitucional: { nameEs: "Derecho Constitucional", nameEn: "Constitutional Law" },
  derecho_discapacidad: { nameEs: "Derecho de la Discapacidad", nameEn: "Disability Law" },
  derecho_administrativo: { nameEs: "Derecho Administrativo", nameEn: "Administrative Law" },
  organizacion_administrativa: { nameEs: "Organización Administrativa", nameEn: "Administrative Organization" },
  funcion_publica: { nameEs: "Función Pública", nameEn: "Civil Service" },
  seguridad_vial: { nameEs: "Seguridad Vial", nameEn: "Road Safety" },
  seguridad_nacional: { nameEs: "Seguridad Nacional", nameEn: "National Security" },
  defensa: { nameEs: "Defensa", nameEn: "Defense" },
  derecho_tributario: { nameEs: "Derecho Tributario", nameEn: "Tax Law" },
  derecho_financiero: { nameEs: "Derecho Financiero", nameEn: "Financial Law" },
  derecho_civil: { nameEs: "Derecho Civil", nameEn: "Civil Law" },
  derecho_penal: { nameEs: "Derecho Penal", nameEn: "Criminal Law" },
  derecho_mercantil: { nameEs: "Derecho Mercantil", nameEn: "Commercial Law" },
  sociedades_mercantiles: { nameEs: "Sociedades Mercantiles", nameEn: "Commercial Companies" },
  mercados_financieros: { nameEs: "Mercados Financieros", nameEn: "Financial Markets" },
  auditoria: { nameEs: "Auditoría", nameEn: "Auditing" },
  plan_recuperacion: { nameEs: "Plan de Recuperación", nameEn: "Recovery Plan" },
  legislacion_social: { nameEs: "Legislación Social", nameEn: "Social Legislation" },
  derecho_procesal: { nameEs: "Derecho Procesal", nameEn: "Procedural Law" },
  educacion: { nameEs: "Educación", nameEn: "Education" },
  sanidad: { nameEs: "Sanidad", nameEn: "Healthcare" },
  deporte: { nameEs: "Deporte", nameEn: "Sports" },
  cultura: { nameEs: "Cultura", nameEn: "Culture" },
  industria_energia: { nameEs: "Industria y Energía", nameEn: "Industry & Energy" },
  agricultura: { nameEs: "Agricultura", nameEn: "Agriculture" },
  comunidades_autonomas: { nameEs: "Comunidades Autónomas", nameEn: "Autonomous Communities" },
  derecho_urbanistico: { nameEs: "Derecho Urbanístico", nameEn: "Urban Planning Law" },
  vivienda: { nameEs: "Vivienda", nameEn: "Housing" },
  medio_ambiente: { nameEs: "Medio Ambiente", nameEn: "Environment" },
}

// ─── Spanish Legal Codes from BOE Biblioteca Jurídica Digital ─────────

export const SPANISH_CODES: SpanishCode[] = [
  // ── Constitución Española ──
  {
    id: "ce-1978",
    title: "Constitución Española",
    shortTitle: "CE",
    category: "constitucion",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=151_Constitucion_Espanola",
    status: "actualizado",
    dateApproved: "1978-12-06",
  },

  // ── Derecho Constitucional ──
  {
    id: "dc-tribunal-constitucional",
    title: "Tribunal Constitucional",
    category: "derecho_constitucional",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=094_Tribunal_Constitucional",
    status: "actualizado",
  },
  {
    id: "dc-defensor-pueblo",
    title: "Defensor del Pueblo",
    category: "derecho_constitucional",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=095_Defensor_del_Pueblo",
    status: "actualizado",
  },
  {
    id: "dc-corona",
    title: "La Corona",
    category: "derecho_constitucional",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=096_La_Corona",
    status: "actualizado",
  },
  {
    id: "dc-cortes-generales",
    title: "Cortes Generales",
    category: "derecho_constitucional",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=097_Cortes_Generales",
    status: "actualizado",
  },
  {
    id: "dc-consejo-estado",
    title: "Consejo de Estado",
    category: "derecho_constitucional",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=098_Consejo_de_Estado",
    status: "actualizado",
  },
  {
    id: "dc-tribunal-cuentas",
    title: "Tribunal de Cuentas",
    category: "derecho_constitucional",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=099_Tribunal_de_Cuentas",
    status: "actualizado",
  },
  {
    id: "dc-regimen-electoral",
    title: "Régimen Electoral",
    category: "derecho_constitucional",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=100_Regimen_Electoral",
    status: "actualizado",
  },
  {
    id: "dc-partidos-politicos",
    title: "Partidos Políticos",
    category: "derecho_constitucional",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=101_Partidos_Politicos",
    status: "actualizado",
  },
  {
    id: "dc-derechos-fundamentales",
    title: "Derechos Fundamentales y Libertades Públicas",
    category: "derecho_constitucional",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=102_Derechos_Fundamentales_y_Libertades_Publicas",
    status: "actualizado",
  },
  {
    id: "dc-proteccion-datos",
    title: "Protección de Datos de Carácter Personal",
    category: "derecho_constitucional",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=055_Proteccion_de_Datos_de_Caracter_Personal",
    status: "actualizado",
  },
  {
    id: "dc-derecho-asilo",
    title: "Derecho de Asilo y Protección Subsidiaria",
    category: "derecho_constitucional",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=103_Derecho_de_Asilo",
    status: "actualizado",
  },
  {
    id: "dc-extranjeria",
    title: "Extranjería e Inmigración",
    category: "derecho_constitucional",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=104_Extranjeria_e_Inmigracion",
    status: "actualizado",
  },
  {
    id: "dc-nacionalidad",
    title: "Nacionalidad y Estado Civil",
    category: "derecho_constitucional",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=105_Nacionalidad_y_Estado_Civil",
    status: "actualizado",
  },
  {
    id: "dc-igualdad",
    title: "Igualdad efectiva de mujeres y hombres",
    category: "derecho_constitucional",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=106_Igualdad",
    status: "actualizado",
  },

  // ── Derecho de la Discapacidad ──
  {
    id: "disc-general",
    title: "Derecho de la Discapacidad",
    category: "derecho_discapacidad",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=125_Derecho_de_la_Discapacidad",
    status: "actualizado",
  },

  // ── Derecho Administrativo ──
  {
    id: "da-regimen-juridico",
    title: "Régimen Jurídico del Sector Público",
    category: "derecho_administrativo",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=042_Regimen_Juridico_del_Sector_Publico",
    status: "actualizado",
  },
  {
    id: "da-procedimiento",
    title: "Procedimiento Administrativo Común",
    category: "derecho_administrativo",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=043_Procedimiento_Administrativo",
    status: "actualizado",
  },
  {
    id: "da-contratacion",
    title: "Contratación del Sector Público",
    category: "derecho_administrativo",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=031_Contratacion_del_Sector_Publico",
    status: "actualizado",
  },
  {
    id: "da-expropiacion",
    title: "Expropiación Forzosa",
    category: "derecho_administrativo",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=044_Expropiacion_Forzosa",
    status: "actualizado",
  },
  {
    id: "da-patrimonio-aapp",
    title: "Patrimonio de las Administraciones Públicas",
    category: "derecho_administrativo",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=045_Patrimonio_AAPP",
    status: "actualizado",
  },
  {
    id: "da-subvenciones",
    title: "Subvenciones",
    category: "derecho_administrativo",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=046_Subvenciones",
    status: "actualizado",
  },
  {
    id: "da-responsabilidad-patrimonial",
    title: "Responsabilidad Patrimonial",
    category: "derecho_administrativo",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=047_Responsabilidad_Patrimonial",
    status: "actualizado",
  },
  {
    id: "da-regimen-local",
    title: "Régimen Local",
    category: "derecho_administrativo",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=048_Regimen_Local",
    status: "actualizado",
  },
  {
    id: "da-transparencia",
    title: "Transparencia, Acceso a la Información Pública y Buen Gobierno",
    category: "derecho_administrativo",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=049_Transparencia",
    status: "actualizado",
  },
  {
    id: "da-telecomunicaciones",
    title: "Telecomunicaciones y Servicios Audiovisuales",
    category: "derecho_administrativo",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=050_Telecomunicaciones",
    status: "actualizado",
  },
  {
    id: "da-proteccion-consumidores",
    title: "Protección de Consumidores y Usuarios",
    category: "derecho_administrativo",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=051_Proteccion_Consumidores",
    status: "actualizado",
  },

  // ── Organización Administrativa ──
  {
    id: "oa-gobierno",
    title: "Gobierno y Administración del Estado",
    category: "organizacion_administrativa",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=040_Gobierno_y_Administracion",
    status: "actualizado",
  },
  {
    id: "oa-administracion-electronica",
    title: "Administración Electrónica",
    category: "organizacion_administrativa",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=029_Administracion_Electronica",
    status: "actualizado",
  },

  // ── Función Pública ──
  {
    id: "fp-empleo-publico",
    title: "Empleo Público",
    category: "funcion_publica",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=032_Empleo_Publico",
    status: "actualizado",
  },
  {
    id: "fp-clases-pasivas",
    title: "Clases Pasivas del Estado",
    category: "funcion_publica",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=033_Clases_Pasivas",
    status: "actualizado",
  },

  // ── Seguridad Vial ──
  {
    id: "sv-trafico",
    title: "Tráfico y Seguridad Vial",
    category: "seguridad_vial",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=018_Trafico_y_Seguridad_Vial",
    status: "actualizado",
  },

  // ── Seguridad Nacional ──
  {
    id: "sn-seguridad-nacional",
    title: "Seguridad Nacional",
    category: "seguridad_nacional",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=145_Seguridad_Nacional",
    status: "actualizado",
  },
  {
    id: "sn-seguridad-ciudadana",
    title: "Seguridad Ciudadana y Fuerzas y Cuerpos de Seguridad",
    category: "seguridad_nacional",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=019_Seguridad_Ciudadana",
    status: "actualizado",
  },
  {
    id: "sn-seguridad-privada",
    title: "Seguridad Privada",
    category: "seguridad_nacional",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=020_Seguridad_Privada",
    status: "actualizado",
  },
  {
    id: "sn-proteccion-civil",
    title: "Protección Civil",
    category: "seguridad_nacional",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=021_Proteccion_Civil",
    status: "actualizado",
  },

  // ── Defensa ──
  {
    id: "def-militar",
    title: "Legislación Militar",
    category: "defensa",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=022_Legislacion_Militar",
    status: "actualizado",
  },

  // ── Derecho Tributario ──
  {
    id: "dt-sistema-tributario",
    title: "Sistema Tributario Español",
    category: "derecho_tributario",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=034_Sistema_Tributario",
    status: "actualizado",
  },
  {
    id: "dt-irpf",
    title: "Impuesto sobre la Renta de las Personas Físicas (IRPF)",
    shortTitle: "IRPF",
    category: "derecho_tributario",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=063_IRPF",
    status: "actualizado",
  },
  {
    id: "dt-impuesto-sociedades",
    title: "Impuesto sobre Sociedades",
    category: "derecho_tributario",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=064_Impuesto_sobre_Sociedades",
    status: "actualizado",
  },
  {
    id: "dt-iva",
    title: "Impuesto sobre el Valor Añadido (IVA)",
    shortTitle: "IVA",
    category: "derecho_tributario",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=065_IVA",
    status: "actualizado",
  },
  {
    id: "dt-haciendas-locales",
    title: "Haciendas Locales",
    category: "derecho_tributario",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=066_Haciendas_Locales",
    status: "actualizado",
  },
  {
    id: "dt-catastro",
    title: "Catastro Inmobiliario",
    category: "derecho_tributario",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=067_Catastro",
    status: "actualizado",
  },
  {
    id: "dt-impuestos-especiales",
    title: "Impuestos Especiales",
    category: "derecho_tributario",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=068_Impuestos_Especiales",
    status: "actualizado",
  },

  // ── Derecho Financiero ──
  {
    id: "df-presupuestario",
    title: "Derecho Presupuestario",
    category: "derecho_financiero",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=035_Derecho_Presupuestario",
    status: "actualizado",
  },
  {
    id: "df-estabilidad-presupuestaria",
    title: "Estabilidad Presupuestaria y Sostenibilidad Financiera",
    category: "derecho_financiero",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=036_Estabilidad_Presupuestaria",
    status: "actualizado",
  },
  {
    id: "df-banco-espana",
    title: "Banco de España",
    category: "derecho_financiero",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=037_Banco_de_Espana",
    status: "actualizado",
  },
  {
    id: "df-deuda-publica",
    title: "Deuda Pública",
    category: "derecho_financiero",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=038_Deuda_Publica",
    status: "actualizado",
  },

  // ── Derecho Civil ──
  {
    id: "civil-codigo",
    title: "Código Civil",
    shortTitle: "CC",
    category: "derecho_civil",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=034_Codigo_Civil",
    status: "actualizado",
    dateApproved: "1889-07-24",
  },
  {
    id: "civil-propiedad-horizontal",
    title: "Propiedad Horizontal",
    category: "derecho_civil",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=070_Propiedad_Horizontal",
    status: "actualizado",
  },
  {
    id: "civil-arrendamientos-urbanos",
    title: "Arrendamientos Urbanos",
    category: "derecho_civil",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=071_Arrendamientos_Urbanos",
    status: "actualizado",
  },
  {
    id: "civil-registro-propiedad",
    title: "Legislación Hipotecaria y del Registro de la Propiedad",
    category: "derecho_civil",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=072_Legislacion_Hipotecaria",
    status: "actualizado",
  },
  {
    id: "civil-propiedad-intelectual",
    title: "Propiedad Intelectual",
    category: "derecho_civil",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=073_Propiedad_Intelectual",
    status: "actualizado",
  },
  {
    id: "civil-registro-civil",
    title: "Registro Civil",
    category: "derecho_civil",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=074_Registro_Civil",
    status: "actualizado",
  },
  {
    id: "civil-notariado",
    title: "Notariado",
    category: "derecho_civil",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=075_Notariado",
    status: "actualizado",
  },

  // ── Derecho Penal ──
  {
    id: "penal-codigo",
    title: "Código Penal y legislación complementaria",
    shortTitle: "CP",
    category: "derecho_penal",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=038_Codigo_Penal",
    status: "actualizado",
    dateApproved: "1995-11-23",
  },
  {
    id: "penal-penitenciario",
    title: "Legislación Penitenciaria",
    category: "derecho_penal",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=039_Legislacion_Penitenciaria",
    status: "actualizado",
  },
  {
    id: "penal-menores",
    title: "Responsabilidad Penal de los Menores",
    category: "derecho_penal",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=124_Penal_Menores",
    status: "actualizado",
  },
  {
    id: "penal-violencia-genero",
    title: "Violencia de Género y Doméstica",
    category: "derecho_penal",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=200_Violencia_de_Genero",
    status: "actualizado",
  },

  // ── Derecho Mercantil ──
  {
    id: "mercantil-codigo",
    title: "Código de Comercio y legislación complementaria",
    shortTitle: "CCom",
    category: "derecho_mercantil",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=036_Codigo_de_Comercio",
    status: "actualizado",
  },
  {
    id: "mercantil-propiedad-industrial",
    title: "Propiedad Industrial",
    category: "derecho_mercantil",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=078_Propiedad_Industrial",
    status: "actualizado",
  },
  {
    id: "mercantil-competencia",
    title: "Defensa de la Competencia",
    category: "derecho_mercantil",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=079_Defensa_Competencia",
    status: "actualizado",
  },
  {
    id: "mercantil-seguros",
    title: "Seguros Privados",
    category: "derecho_mercantil",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=080_Seguros_Privados",
    status: "actualizado",
  },
  {
    id: "mercantil-concursal",
    title: "Legislación Concursal",
    category: "derecho_mercantil",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=081_Legislacion_Concursal",
    status: "actualizado",
  },

  // ── Sociedades Mercantiles ──
  {
    id: "sm-capital",
    title: "Sociedades de Capital",
    category: "sociedades_mercantiles",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=082_Sociedades_de_Capital",
    status: "actualizado",
  },
  {
    id: "sm-cooperativas",
    title: "Cooperativas",
    category: "sociedades_mercantiles",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=083_Cooperativas",
    status: "actualizado",
  },

  // ── Mercados Financieros ──
  {
    id: "mf-valores",
    title: "Mercado de Valores",
    category: "mercados_financieros",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=084_Mercado_de_Valores",
    status: "actualizado",
  },
  {
    id: "mf-entidades-credito",
    title: "Entidades de Crédito y Servicios Bancarios",
    category: "mercados_financieros",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=085_Entidades_de_Credito",
    status: "actualizado",
  },
  {
    id: "mf-prevencion-blanqueo",
    title: "Prevención del Blanqueo de Capitales",
    category: "mercados_financieros",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=086_Prevencion_Blanqueo",
    status: "actualizado",
  },

  // ── Auditoría ──
  {
    id: "aud-cuentas",
    title: "Auditoría de Cuentas",
    category: "auditoria",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=087_Auditoria_de_Cuentas",
    status: "actualizado",
  },

  // ── Plan de Recuperación ──
  {
    id: "pr-recuperacion",
    title: "Plan de Recuperación, Transformación y Resiliencia",
    category: "plan_recuperacion",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=300_Plan_de_Recuperacion",
    status: "actualizado",
  },

  // ── Legislación Social ──
  {
    id: "ls-estatuto-trabajadores",
    title: "Estatuto de los Trabajadores",
    shortTitle: "ET",
    category: "legislacion_social",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=052_Estatuto_de_los_Trabajadores",
    status: "actualizado",
  },
  {
    id: "ls-seguridad-social",
    title: "Seguridad Social",
    category: "legislacion_social",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=053_Seguridad_Social",
    status: "actualizado",
  },
  {
    id: "ls-prevencion-riesgos",
    title: "Prevención de Riesgos Laborales",
    category: "legislacion_social",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=054_Prevencion_Riesgos_Laborales",
    status: "actualizado",
  },
  {
    id: "ls-empleo",
    title: "Empleo",
    category: "legislacion_social",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=088_Empleo",
    status: "actualizado",
  },
  {
    id: "ls-extranjeros",
    title: "Trabajo de Extranjeros",
    category: "legislacion_social",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=089_Trabajo_Extranjeros",
    status: "actualizado",
  },
  {
    id: "ls-servicios-sociales",
    title: "Servicios Sociales",
    category: "legislacion_social",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=090_Servicios_Sociales",
    status: "actualizado",
  },
  {
    id: "ls-autonomos",
    title: "Trabajo Autónomo",
    category: "legislacion_social",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=091_Trabajo_Autonomo",
    status: "actualizado",
  },

  // ── Derecho Procesal ──
  {
    id: "dp-poder-judicial",
    title: "Poder Judicial",
    shortTitle: "LOPJ",
    category: "derecho_procesal",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=056_Poder_Judicial",
    status: "actualizado",
  },
  {
    id: "dp-lec",
    title: "Ley de Enjuiciamiento Civil",
    shortTitle: "LEC",
    category: "derecho_procesal",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=040_LEC",
    status: "actualizado",
  },
  {
    id: "dp-lecrim",
    title: "Ley de Enjuiciamiento Criminal",
    shortTitle: "LECrim",
    category: "derecho_procesal",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=041_LECrim",
    status: "actualizado",
  },
  {
    id: "dp-contencioso",
    title: "Jurisdicción Contencioso-Administrativa",
    category: "derecho_procesal",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=057_Contencioso_Administrativo",
    status: "actualizado",
  },
  {
    id: "dp-social",
    title: "Jurisdicción Social",
    category: "derecho_procesal",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=058_Jurisdiccion_Social",
    status: "actualizado",
  },
  {
    id: "dp-arbitraje",
    title: "Arbitraje",
    category: "derecho_procesal",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=059_Arbitraje",
    status: "actualizado",
  },
  {
    id: "dp-asistencia-juridica",
    title: "Asistencia Jurídica Gratuita",
    category: "derecho_procesal",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=060_Asistencia_Juridica_Gratuita",
    status: "actualizado",
  },

  // ── Educación ──
  {
    id: "edu-general",
    title: "Legislación Educativa",
    category: "educacion",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=014_Legislacion_Educativa",
    status: "actualizado",
  },
  {
    id: "edu-universitaria",
    title: "Universidades",
    category: "educacion",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=015_Universidades",
    status: "actualizado",
  },

  // ── Sanidad ──
  {
    id: "san-general",
    title: "Sanidad",
    category: "sanidad",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=016_Sanidad",
    status: "actualizado",
  },
  {
    id: "san-farmacia",
    title: "Farmacia",
    category: "sanidad",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=017_Farmacia",
    status: "actualizado",
  },

  // ── Deporte ──
  {
    id: "dep-deporte",
    title: "Deporte",
    category: "deporte",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=108_Deporte",
    status: "actualizado",
  },

  // ── Cultura ──
  {
    id: "cul-patrimonio",
    title: "Patrimonio Cultural",
    category: "cultura",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=109_Patrimonio_Cultural",
    status: "actualizado",
  },
  {
    id: "cul-espectaculos",
    title: "Espectáculos y Actividades Recreativas",
    category: "cultura",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=110_Espectaculos",
    status: "actualizado",
  },

  // ── Industria y Energía ──
  {
    id: "ie-energia",
    title: "Legislación Energética",
    category: "industria_energia",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=023_Energia",
    status: "actualizado",
  },
  {
    id: "ie-mineria",
    title: "Minería",
    category: "industria_energia",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=024_Mineria",
    status: "actualizado",
  },
  {
    id: "ie-industria",
    title: "Industria",
    category: "industria_energia",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=025_Industria",
    status: "actualizado",
  },
  {
    id: "ie-comercio",
    title: "Comercio Interior",
    category: "industria_energia",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=026_Comercio_Interior",
    status: "actualizado",
  },
  {
    id: "ie-transportes",
    title: "Transportes",
    category: "industria_energia",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=027_Transportes",
    status: "actualizado",
  },
  {
    id: "ie-puertos",
    title: "Puertos del Estado",
    category: "industria_energia",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=028_Puertos_del_Estado",
    status: "actualizado",
  },

  // ── Agricultura ──
  {
    id: "agr-general",
    title: "Agricultura",
    category: "agricultura",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=010_Agricultura",
    status: "actualizado",
  },
  {
    id: "agr-pesca",
    title: "Pesca",
    category: "agricultura",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=011_Pesca",
    status: "actualizado",
  },
  {
    id: "agr-aguas",
    title: "Aguas",
    category: "agricultura",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=012_Aguas",
    status: "actualizado",
  },
  {
    id: "agr-montes",
    title: "Montes",
    category: "agricultura",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=013_Montes",
    status: "actualizado",
  },

  // ── Comunidades Autónomas (Estatutos) ──
  {
    id: "ccaa-andalucia",
    title: "Estatuto de Autonomía de Andalucía",
    category: "comunidades_autonomas",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=110_EA_Andalucia",
    status: "actualizado",
  },
  {
    id: "ccaa-aragon",
    title: "Estatuto de Autonomía de Aragón",
    category: "comunidades_autonomas",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=111_EA_Aragon",
    status: "actualizado",
  },
  {
    id: "ccaa-asturias",
    title: "Estatuto de Autonomía de Asturias",
    category: "comunidades_autonomas",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=112_EA_Asturias",
    status: "actualizado",
  },
  {
    id: "ccaa-baleares",
    title: "Estatut d'Autonomia de les Illes Balears",
    category: "comunidades_autonomas",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=113_EA_Baleares",
    status: "actualizado",
  },
  {
    id: "ccaa-canarias",
    title: "Estatuto de Autonomía de Canarias",
    category: "comunidades_autonomas",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=114_EA_Canarias",
    status: "actualizado",
  },
  {
    id: "ccaa-cantabria",
    title: "Estatuto de Autonomía de Cantabria",
    category: "comunidades_autonomas",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=115_EA_Cantabria",
    status: "actualizado",
  },
  {
    id: "ccaa-castilla-mancha",
    title: "Estatuto de Autonomía de Castilla-La Mancha",
    category: "comunidades_autonomas",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=116_EA_Castilla_La_Mancha",
    status: "actualizado",
  },
  {
    id: "ccaa-castilla-leon",
    title: "Estatuto de Autonomía de Castilla y León",
    category: "comunidades_autonomas",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=117_EA_Castilla_y_Leon",
    status: "actualizado",
  },
  {
    id: "ccaa-cataluna",
    title: "Estatut d'Autonomia de Catalunya",
    category: "comunidades_autonomas",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=118_EA_Catalunya",
    status: "actualizado",
  },
  {
    id: "ccaa-extremadura",
    title: "Estatuto de Autonomía de Extremadura",
    category: "comunidades_autonomas",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=119_EA_Extremadura",
    status: "actualizado",
  },
  {
    id: "ccaa-galicia",
    title: "Estatuto de Autonomía de Galicia",
    category: "comunidades_autonomas",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=120_EA_Galicia",
    status: "actualizado",
  },
  {
    id: "ccaa-madrid",
    title: "Estatuto de Autonomía de la Comunidad de Madrid",
    category: "comunidades_autonomas",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=121_EA_Madrid",
    status: "actualizado",
  },
  {
    id: "ccaa-murcia",
    title: "Estatuto de Autonomía de la Región de Murcia",
    category: "comunidades_autonomas",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=122_EA_Murcia",
    status: "actualizado",
  },
  {
    id: "ccaa-navarra",
    title: "LORAFNA — Amejoramiento del Fuero de Navarra",
    category: "comunidades_autonomas",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=123_LORAFNA_Navarra",
    status: "actualizado",
  },
  {
    id: "ccaa-pais-vasco",
    title: "Estatuto de Autonomía del País Vasco (Estatuto de Gernika)",
    category: "comunidades_autonomas",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=124_EA_Pais_Vasco",
    status: "actualizado",
  },
  {
    id: "ccaa-rioja",
    title: "Estatuto de Autonomía de La Rioja",
    category: "comunidades_autonomas",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=125_EA_La_Rioja",
    status: "actualizado",
  },
  {
    id: "ccaa-valencia",
    title: "Estatut d'Autonomia de la Comunitat Valenciana",
    category: "comunidades_autonomas",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=126_EA_Comunitat_Valenciana",
    status: "actualizado",
  },
  {
    id: "ccaa-ceuta",
    title: "Estatuto de Autonomía de Ceuta",
    category: "comunidades_autonomas",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=127_EA_Ceuta",
    status: "actualizado",
  },
  {
    id: "ccaa-melilla",
    title: "Estatuto de Autonomía de Melilla",
    category: "comunidades_autonomas",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=128_EA_Melilla",
    status: "actualizado",
  },

  // ── Derecho Urbanístico ──
  {
    id: "urb-suelo",
    title: "Suelo y Rehabilitación Urbana",
    category: "derecho_urbanistico",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=130_Suelo_y_Rehabilitacion",
    status: "actualizado",
  },
  {
    id: "urb-ordenacion-territorio",
    title: "Ordenación del Territorio",
    category: "derecho_urbanistico",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=131_Ordenacion_Territorio",
    status: "actualizado",
  },

  // ── Vivienda ──
  {
    id: "viv-vivienda",
    title: "Vivienda",
    category: "vivienda",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=132_Vivienda",
    status: "actualizado",
  },

  // ── Medio Ambiente ──
  {
    id: "ma-general",
    title: "Medio Ambiente",
    category: "medio_ambiente",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=001_Medio_Ambiente",
    status: "actualizado",
  },
  {
    id: "ma-costas",
    title: "Costas",
    category: "medio_ambiente",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=002_Costas",
    status: "actualizado",
  },
  {
    id: "ma-residuos",
    title: "Residuos y Suelos Contaminados",
    category: "medio_ambiente",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=003_Residuos",
    status: "actualizado",
  },
  {
    id: "ma-cambio-climatico",
    title: "Cambio Climático y Transición Energética",
    category: "medio_ambiente",
    boeUrl: "https://www.boe.es/biblioteca_juridica/codigos/codigo.php?id=004_Cambio_Climatico",
    status: "actualizado",
  },
]

// ─── Helpers ────────────────────────────────────────────────

export function getCodesByCategory(category: CodeCategory): SpanishCode[] {
  return SPANISH_CODES.filter((c) => c.category === category)
}

export function getCodeById(id: string): SpanishCode | undefined {
  return SPANISH_CODES.find((c) => c.id === id)
}

export function searchCodes(query: string): SpanishCode[] {
  const q = query.toLowerCase()
  return SPANISH_CODES.filter(
    (c) => c.title.toLowerCase().includes(q) || c.shortTitle?.toLowerCase().includes(q) || c.category.includes(q)
  )
}

export function getAllCategories(): { category: CodeCategory; nameEs: string; count: number }[] {
  const counts = new Map<CodeCategory, number>()
  for (const code of SPANISH_CODES) {
    counts.set(code.category, (counts.get(code.category) || 0) + 1)
  }
  return Array.from(counts.entries()).map(([category, count]) => ({
    category,
    nameEs: CODE_CATEGORIES[category].nameEs,
    count,
  }))
}
