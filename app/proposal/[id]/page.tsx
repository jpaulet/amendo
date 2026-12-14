"use client"

import { ProposalBallotView } from "@/components/proposal-ballot-view"
import type { ProposalBallot } from "@/lib/proposal-ballot"
import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { useAuthGate } from "@/components/auth-gate"
import {
  ThumbsUp, ThumbsDown, MessageCircle, Share2, Clock, Eye,
  ArrowLeft, Shield, FileText, ChevronRight, Loader2,
  Target, TrendingUp, Scale, AlertTriangle, Lightbulb,
  GitBranch, GitMerge, GitPullRequest, CheckCircle2, XCircle,
  Tag, Users, BarChart3, Sparkles, Info, Plus, Minus,
  Download, BookOpen, Globe, Building2, Landmark, Coins,
  ChevronDown, ChevronUp, ExternalLink, GraduationCap,
  Vote, Gavel, CalendarDays, Hash, MapPin, Workflow,
  CircleDot, ShieldCheck, FlaskConical, Megaphone, Briefcase,
} from "lucide-react"
import { useAdmin } from "@/components/admin-provider"
import { BindingBallot } from "@/components/binding-ballot"
import { useI18n } from "@/lib/i18n/provider"
import { categoryLabel } from "@/lib/categories"

// ═══════════════════════════════════════════════════════════════════
// TYPES — Legislative Operating System
// ═══════════════════════════════════════════════════════════════════

interface Comment {
  id: string
  author: string
  text: string
  time: string
  upvotes: number
  aiSuggestion?: AISuggestion | null
}

interface AISuggestion {
  status: "pending" | "accepted" | "rejected"
  targetSection: string
  diff: { type: "add" | "remove" | "context"; text: string }[]
  summary: string
  acceptedBy?: string
  acceptedAt?: string
}

type MaturityStage = "idea" | "borrador" | "estructurada" | "revisada" | "lista"

interface LegalChange {
  law: string
  article: string
  action: "modificar" | "añadir" | "derogar"
  currentText?: string
  proposedText?: string
  justification: string
}

interface EconomicImpact {
  estimatedCost: string
  estimatedSavings: string
  requiredBudget: string
  fundingSources: string[]
  fiscalImpact: string
}

interface AdminImpact {
  responsibleBodies: { name: string; role: string }[]
  processChanges: string[]
  newSystems: string[]
  humanResources: string
}

interface SocialImpact {
  beneficiaries: { group: string; count: string; description: string }[]
  possibleHarmed: { group: string; description: string; mitigation: string }[]
  successIndicators: { indicator: string; target: string; method: string }[]
}

interface LegalImpact {
  affectedLaws: { law: string; articles: string; type: string }[]
  constitutionalConflicts: { article: string; risk: string; severity: "alta" | "media" | "baja" }[]
  euCompatibility: { status: "compatible" | "requiere_adaptacion" | "conflicto"; details: string }
  constitutionalCompatibility: number
}

interface ImplementationPhase {
  name: string
  description: string
  timeline: string
  responsible: string
  milestones: string[]
  status: "pendiente" | "en_curso" | "completada"
}

interface Benchmark {
  country: string
  program: string
  year: number
  results: string
  source: string
}

interface Reference {
  type: "paper" | "report" | "data" | "news"
  title: string
  author: string
  year: number
  url?: string
}

interface DemocraticLegitimacy {
  totalSupports: number
  totalContributors: number
  geographicDiversity: { ccaa: string; supports: number }[]
  expertReviews: { expert: string; credential: string; assessment: string; date: string }[]
  deliberationScore: number
}

interface ProposalMeta {
  maturity: MaturityStage
  executiveSummary: string
  problem: string
  currentLegalContext: string
  objectives: { objective: string; measurable: string }[]
  legalChanges: LegalChange[]
  economicImpact: EconomicImpact
  adminImpact: AdminImpact
  socialImpact: SocialImpact
  legalImpact: LegalImpact
  implementationPlan: ImplementationPhase[]
  kpis: { metric: string; target: string; current?: string; frequency: string }[]
  benchmarks: Benchmark[]
  references: Reference[]
  democraticLegitimacy: DemocraticLegitimacy
  labels: string[]
  qualityScore: number
  qualityBreakdown: { dimension: string; score: number }[]
  supportGroups: string[]
  contributors: { name: string; type: "autor" | "revisor" | "experto" | "enmienda" | "comentario"; date: string }[]
  exportFormats: string[]
  votingQuestion: string
}

interface ProposalData {
  id: string
  title: string
  description: string
  category: string
  upvotes: number
  downvotes: number
  author: string
  createdAt: string
  status: string
  views: number
  comments: number
  timeLeft?: string
  legalText: string
  country: string
  meta: ProposalMeta
  /**
   * True when `meta` is the built-in demo dossier rather than analysis of THIS
   * proposal. No API produces `meta` yet, so a real proposal still borrows it —
   * and unlabelled, hardcoded legislative analysis reads as if it were real.
   */
  metaIsDemo?: boolean
  ballot?: ProposalBallot | null
}

// ═══════════════════════════════════════════════════════════════════
// FALLBACK DATA — Full legislative dossier example
// ═══════════════════════════════════════════════════════════════════

const fallbackMeta: ProposalMeta = {
  maturity: "revisada",
  executiveSummary: "Propuesta para establecer una Renta Básica Universal (RBU) como derecho constitucional, garantizando a todo ciudadano y residente legal mayor de 18 años un ingreso mínimo incondicional equivalente al umbral de pobreza. Coste estimado: 20.000-25.000M€/año (≈1,7% PIB). Financiación mediante reformas fiscales progresivas. Evidencia internacional favorable (Finlandia, Kenia, Canadá). Apoyo ciudadano: 28.453 votos a favor (84,2%).",
  problem: "España tiene una tasa de pobreza severa del 12,4% (INE, 2025). El sistema actual de prestaciones es fragmentado: IMV, subsidios autonómicos, prestaciones por desempleo, pensiones no contributivas — cada uno con requisitos diferentes, creando lagunas de cobertura. El 23% de las personas en situación de pobreza no acceden a ninguna prestación por complejidad administrativa. La digitalización y automatización están generando transiciones laborales que el sistema actual no puede absorber.",
  currentLegalContext: "Marco constitucional: Art. 41 CE (régimen público de Seguridad Social), Art. 50 CE (pensiones), Art. 148.1.20ª CE (competencia autonómica en asistencia social). Legislación vigente: Ley 19/2021 del Ingreso Mínimo Vital, RD Legislativo 8/2015 (LGSS), Ley 58/2003 (LGT). Normativa UE: Pilar Europeo de Derechos Sociales (Principio 14), Recomendación del Consejo 2023/C 41/01 sobre renta mínima adecuada.",
  objectives: [
    { objective: "Erradicar la pobreza severa en España", measurable: "Reducir tasa de pobreza severa del 12,4% al 5% en 5 años" },
    { objective: "Simplificar el sistema de protección social", measurable: "Integrar 7 prestaciones actuales en un único sistema universal" },
    { objective: "Garantizar cobertura universal", measurable: "100% de la población adulta cubierta (vs. 34% actual del IMV)" },
    { objective: "Reducir la brecha administrativa", measurable: "Tasa de no-acceso del 23% al < 3%" },
  ],
  legalChanges: [
    {
      law: "Constitución Española",
      article: "Art. 41",
      action: "modificar",
      currentText: "Los poderes públicos mantendrán un régimen público de Seguridad Social para todos los ciudadanos, que garantice la asistencia y prestaciones sociales suficientes ante situaciones de necesidad, especialmente en caso de desempleo.",
      proposedText: "Los poderes públicos mantendrán un régimen público de Seguridad Social para todos los ciudadanos y residentes legales, que garantice la asistencia y prestaciones sociales suficientes ante situaciones de necesidad. Se garantiza el derecho a una renta básica universal incondicional como prestación fundamental del sistema.",
      justification: "Elevar la RBU a rango constitucional garantiza su permanencia independientemente de cambios de gobierno y establece un derecho subjetivo exigible ante los tribunales.",
    },
    {
      law: "Ley 19/2021 (Ingreso Mínimo Vital)",
      article: "Disposición derogatoria",
      action: "derogar",
      currentText: "Regulación del Ingreso Mínimo Vital como prestación no contributiva de la Seguridad Social.",
      proposedText: "Derogación íntegra con régimen transitorio de 24 meses para la migración de beneficiarios al sistema de RBU.",
      justification: "El IMV queda subsumido en la RBU. El régimen transitorio garantiza que ningún beneficiario actual pierda cobertura.",
    },
    {
      law: "Ley General Tributaria (Ley 58/2003)",
      article: "Art. 169.2",
      action: "modificar",
      currentText: "Bienes inembargables según la LEC.",
      proposedText: "Se declara inembargable la cuantía correspondiente a la Renta Básica Universal en su totalidad.",
      justification: "La inembargabilidad absoluta es necesaria para cumplir la función de mínimo vital constitucional.",
    },
    {
      law: "Estatuto de los Trabajadores (RDLeg 2/2015)",
      article: "Art. 26 bis (nuevo)",
      action: "añadir",
      currentText: undefined,
      proposedText: "La percepción de la Renta Básica Universal será compatible con cualquier relación laboral y no computará como rendimiento del trabajo a efectos de la determinación del salario mínimo interprofesional.",
      justification: "Evitar desincentivos al empleo y garantizar la compatibilidad RBU-trabajo es clave para la viabilidad económica del programa.",
    },
  ],
  economicImpact: {
    estimatedCost: "20.000-25.000 millones de euros anuales",
    estimatedSavings: "8.500 millones de euros anuales (eliminación del IMV, simplificación administrativa, reducción de fraude)",
    requiredBudget: "Coste neto: 11.500-16.500 millones de euros anuales (0,9%-1,3% del PIB)",
    fundingSources: [
      "Reforma del IRPF: tipo marginal máximo del 47% al 52% para rentas > 300.000€ (+3.200M€)",
      "Impuesto sobre grandes fortunas: ampliación base (> 3M€) (+2.800M€)",
      "Impuesto sobre transacciones financieras: ampliación al 0,3% (+1.500M€)",
      "Tasa digital reforzada (+900M€)",
      "Ahorro por simplificación administrativa y eliminación duplicidades (+2.100M€)",
      "Reasignación del presupuesto actual del IMV y prestaciones integradas (+5.000M€)",
    ],
    fiscalImpact: "Impacto fiscal neto estimado: incremento de recaudación de 8.400M€ por reformas tributarias, más 8.500M€ de ahorro por simplificación. El efecto multiplicador del consumo adicional generado por la RBU se estima en 1,2x, generando un retorno fiscal indirecto de 3.000-4.000M€ adicionales vía IVA e IRPF.",
  },
  adminImpact: {
    responsibleBodies: [
      { name: "Ministerio de Inclusión, Seguridad Social y Migraciones", role: "Diseño, coordinación y supervisión del programa" },
      { name: "INSS (Instituto Nacional de la Seguridad Social)", role: "Gestión operativa de la prestación" },
      { name: "AEAT (Agencia Tributaria)", role: "Verificación de rentas y control fiscal" },
      { name: "CC.AA. (Servicios Sociales)", role: "Coordinación con prestaciones autonómicas complementarias" },
      { name: "SEPE", role: "Transición de beneficiarios de prestaciones por desempleo" },
    ],
    processChanges: [
      "Creación de un registro único de beneficiarios de la RBU integrado con la Seguridad Social",
      "Automatización del cálculo y abono mensual mediante cruce de datos AEAT-INSS",
      "Eliminación de los procedimientos de solicitud y renovación del IMV",
      "Nuevo sistema de auditoría continua basado en datos fiscales en tiempo real",
    ],
    newSystems: [
      "Plataforma digital RBU.es para consulta ciudadana y gestión",
      "API de interoperabilidad INSS-AEAT-CC.AA.",
      "Dashboard público de seguimiento con datos abiertos",
      "Sistema de alerta temprana para exclusión financiera",
    ],
    humanResources: "Reasignación de 1.200 funcionarios del INSS actualmente dedicados al IMV. Formación específica de 3 meses. No se prevé necesidad de nuevas contrataciones netas gracias a la simplificación administrativa.",
  },
  socialImpact: {
    beneficiaries: [
      { group: "Personas en pobreza severa", count: "4,5 millones", description: "Ingreso garantizado por encima del umbral de pobreza" },
      { group: "Trabajadores precarios", count: "2,8 millones", description: "Red de seguridad ante la intermitencia laboral" },
      { group: "Jóvenes 18-30 años", count: "3,2 millones", description: "Autonomía económica y capacidad de emancipación" },
      { group: "Familias monoparentales", count: "1,9 millones", description: "Estabilidad económica con complemento por menores a cargo" },
    ],
    possibleHarmed: [
      { group: "Contribuyentes de rentas altas (> 300.000€)", description: "Incremento de la presión fiscal en 5 puntos", mitigation: "El incremento se limita a rentas marginales, no afecta al patrimonio ni a la tributación de los primeros 300.000€" },
      { group: "Entidades gestoras de prestaciones autonómicas", description: "Pérdida de competencias en gestión de rentas mínimas", mitigation: "Reconversión hacia servicios complementarios de inclusión social activa" },
    ],
    successIndicators: [
      { indicator: "Tasa de pobreza severa", target: "< 5% en 2031", method: "Encuesta de Condiciones de Vida (INE) — anual" },
      { indicator: "Tasa de cobertura", target: "100% población elegible", method: "Registro de beneficiarios INSS — mensual" },
      { indicator: "Tiempo de alta", target: "< 48 horas desde elegibilidad", method: "Sistema automatizado INSS — continuo" },
      { indicator: "Impacto en empleo", target: "Variación < 2% en tasa de actividad", method: "EPA (INE) — trimestral" },
    ],
  },
  legalImpact: {
    affectedLaws: [
      { law: "Constitución Española", articles: "Art. 41", type: "Reforma constitucional (Art. 167 CE)" },
      { law: "Ley 19/2021 (IMV)", articles: "Íntegra", type: "Derogación con régimen transitorio" },
      { law: "Ley 58/2003 (LGT)", articles: "Art. 169", type: "Modificación puntual" },
      { law: "RDLeg 2/2015 (ET)", articles: "Art. 26 bis", type: "Adición" },
      { law: "RDLeg 8/2015 (LGSS)", articles: "Arts. 274-280", type: "Adaptación" },
      { law: "Ley 39/2006 (Dependencia)", articles: "Disposición adicional", type: "Compatibilidad" },
    ],
    constitutionalConflicts: [
      { article: "Art. 149.1.17ª CE", risk: "La RBU como prestación de la Seguridad Social es competencia exclusiva del Estado, pero las CC.AA. tienen competencia en asistencia social (148.1.20ª). Posible conflicto competencial.", severity: "media" },
      { article: "Art. 31.1 CE", risk: "La financiación mediante incremento fiscal podría cuestionarse bajo el principio de capacidad económica si afecta al mínimo personal y familiar.", severity: "baja" },
      { article: "Art. 167-168 CE", risk: "La reforma del Art. 41 requiere procedimiento del Art. 167 CE (mayoría de 3/5 en cada Cámara). Si se entiende que afecta al Título I, Capítulo II, Sección 1ª, requeriría Art. 168 (procedimiento agravado).", severity: "alta" },
    ],
    euCompatibility: {
      status: "compatible",
      details: "Alineada con el Pilar Europeo de Derechos Sociales (Principio 14: Renta mínima), la Recomendación del Consejo 2023/C 41/01 sobre renta mínima adecuada, y la Estrategia Europa 2030. La Comisión Europea ha expresado apoyo a esquemas de renta mínima garantizada como instrumento de cohesión social.",
    },
    constitutionalCompatibility: 0.72,
  },
  implementationPlan: [
    {
      name: "Fase 0 — Aprobación legislativa",
      description: "Tramitación parlamentaria de la reforma constitucional (Art. 41 CE) y del paquete legislativo asociado (derogación IMV, modificaciones LGT y ET).",
      timeline: "0-12 meses",
      responsible: "Cortes Generales",
      milestones: [
        "Presentación del proyecto de ley (mes 1)",
        "Dictamen del Consejo de Estado (mes 3)",
        "Debate y votación en Congreso — mayoría 3/5 (mes 6-8)",
        "Debate y votación en Senado (mes 9-10)",
        "Publicación en BOE (mes 12)",
      ],
      status: "pendiente",
    },
    {
      name: "Fase 1 — Desarrollo reglamentario",
      description: "Elaboración del Real Decreto que regula los aspectos operativos de la RBU: cuantías, periodicidad, automatización del cálculo, interoperabilidad de sistemas.",
      timeline: "6-18 meses",
      responsible: "Ministerio de Inclusión + INSS + AEAT",
      milestones: [
        "Borrador del RD (mes 6)",
        "Consulta pública y trámite de audiencia (mes 8-10)",
        "Informe del Consejo Económico y Social (mes 12)",
        "Aprobación en Consejo de Ministros (mes 15)",
        "Desarrollo de sistemas informáticos (mes 12-18)",
      ],
      status: "pendiente",
    },
    {
      name: "Fase 2 — Piloto territorial",
      description: "Programa piloto en 3 CC.AA. (Andalucía, Cataluña, Comunitat Valenciana) con 50.000 beneficiarios. Evaluación de impacto y ajuste de parámetros.",
      timeline: "12-24 meses",
      responsible: "INSS + CC.AA. seleccionadas",
      milestones: [
        "Selección de CC.AA. y firma de convenios (mes 12)",
        "Alta automática de beneficiarios piloto (mes 14)",
        "Primer informe de evaluación intermedia (mes 18)",
        "Informe final del piloto con recomendaciones (mes 24)",
      ],
      status: "pendiente",
    },
    {
      name: "Fase 3 — Despliegue nacional",
      description: "Extensión progresiva a todo el territorio: primero personas en pobreza severa, después toda la población elegible.",
      timeline: "24-36 meses",
      responsible: "INSS + AEAT",
      milestones: [
        "Activación para personas en pobreza severa (mes 24)",
        "Extensión a trabajadores precarios (mes 28)",
        "Cobertura universal (mes 36)",
        "Migración completa de beneficiarios del IMV (mes 36)",
      ],
      status: "pendiente",
    },
    {
      name: "Fase 4 — Evaluación y consolidación",
      description: "Evaluación independiente de impacto económico, social y administrativo. Ajuste de cuantías y parámetros. Informe al Parlamento.",
      timeline: "36-48 meses",
      responsible: "AIReF + Ministerio + Comité independiente",
      milestones: [
        "Evaluación independiente de AIReF (mes 36)",
        "Informe al Parlamento (mes 40)",
        "Ajuste legislativo si procede (mes 42-48)",
        "Consolidación del sistema (mes 48)",
      ],
      status: "pendiente",
    },
  ],
  kpis: [
    { metric: "Tasa de pobreza severa", target: "< 5%", current: "12,4%", frequency: "Anual (INE)" },
    { metric: "Cobertura poblacional", target: "100%", current: "34% (IMV)", frequency: "Mensual" },
    { metric: "Coste neto / PIB", target: "< 1,3%", current: "N/A", frequency: "Anual (PGE)" },
    { metric: "Tiempo medio de alta", target: "< 48h", current: "3-6 meses (IMV)", frequency: "Continuo" },
    { metric: "Índice de Gini", target: "Reducción de 2 puntos", current: "33,0", frequency: "Anual (Eurostat)" },
    { metric: "Tasa de actividad", target: "Variación < 2%", current: "58,6%", frequency: "Trimestral (EPA)" },
  ],
  benchmarks: [
    { country: "Finlandia", program: "Basic Income Experiment (2017-2018)", year: 2018, results: "Mejora significativa en bienestar y salud mental. Sin efecto negativo en empleo. Los participantes trabajaron el mismo número de días que el grupo de control.", source: "Kela (Finnish Social Insurance Institution)" },
    { country: "Kenia", program: "GiveDirectly UBI Trial", year: 2020, results: "Incremento del 30% en ingresos netos, aumento de emprendimiento en un 20%, mejora en nutrición y escolarización infantil.", source: "MIT/Princeton — Banerjee et al. (2019)" },
    { country: "Canadá", program: "Ontario Basic Income Pilot (2017-2019)", year: 2019, results: "Mejora en salud física y mental, reducción de visitas a urgencias en un 25%, aumento de la estabilidad laboral.", source: "Hamilton Community Foundation" },
    { country: "España", program: "Ingreso Mínimo Vital (2020-presente)", year: 2020, results: "Cobertura real del 34% de la población objetivo. Barreras administrativas significativas. Tiempo medio de resolución: 3-6 meses.", source: "AIReF — Evaluación del IMV (2023)" },
  ],
  references: [
    { type: "paper", title: "Universal Basic Income: A Dynamic Assessment", author: "Hoynes, H. & Rothstein, J.", year: 2019, url: "https://doi.org/10.1257/jep.33.2.145" },
    { type: "paper", title: "Effects of a Universal Basic Income during the pandemic", author: "Johnson, M. & Roberto, E.", year: 2022, url: "https://doi.org/10.1016/j.jpubeco.2022.104664" },
    { type: "report", title: "Evaluación del Ingreso Mínimo Vital", author: "AIReF", year: 2023, url: "https://www.airef.es/es/evaluacion-imv/" },
    { type: "report", title: "Pilar Europeo de Derechos Sociales — Plan de Acción", author: "Comisión Europea", year: 2021, url: "https://ec.europa.eu/social/main.jsp?catId=1607" },
    { type: "data", title: "Encuesta de Condiciones de Vida 2024", author: "INE", year: 2024, url: "https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736176807" },
    { type: "data", title: "EU-SILC: Income and Living Conditions", author: "Eurostat", year: 2024 },
  ],
  democraticLegitimacy: {
    totalSupports: 28453,
    totalContributors: 342,
    geographicDiversity: [
      { ccaa: "Andalucía", supports: 5234 },
      { ccaa: "Cataluña", supports: 4892 },
      { ccaa: "Madrid", supports: 4567 },
      { ccaa: "C. Valenciana", supports: 3201 },
      { ccaa: "País Vasco", supports: 2145 },
      { ccaa: "Galicia", supports: 1876 },
      { ccaa: "Otras CC.AA.", supports: 6538 },
    ],
    expertReviews: [
      { expert: "Prof. Sara de la Rica", credential: "Catedrática de Economía, UPV/EHU — Directora ISEAK", assessment: "La propuesta es económicamente viable con las reformas fiscales propuestas. Recomiendo reforzar el mecanismo de compatibilidad con empleo para evitar trampas de pobreza.", date: "20 Feb 2026" },
      { expert: "Dr. Borja Barragué", credential: "Profesor de Filosofía del Derecho, UAM — Especialista en RBU", assessment: "Jurídicamente sólida. La vía del Art. 167 CE es la adecuada. Sugiero añadir una disposición transitoria más detallada para la coexistencia temporal con el IMV.", date: "25 Feb 2026" },
    ],
    deliberationScore: 82,
  },
  labels: ["Política social", "Fiscalidad", "Estado del bienestar", "Redistribución", "Seguridad Social", "Derechos sociales"],
  qualityScore: 78,
  qualityBreakdown: [
    { dimension: "Viabilidad jurídica", score: 72 },
    { dimension: "Análisis económico", score: 85 },
    { dimension: "Evidencia", score: 88 },
    { dimension: "Plan de implementación", score: 75 },
    { dimension: "Apoyo ciudadano", score: 84 },
    { dimension: "Redacción legal", score: 65 },
  ],
  supportGroups: ["Cáritas", "Oxfam Intermón", "UGT", "CCOO", "Red Europea contra la Pobreza", "EAPN España", "Economistas sin Fronteras", "Plataforma por la RBU"],
  contributors: [
    { name: "Laura García", type: "autor", date: "15 Feb 2026" },
    { name: "Prof. Sara de la Rica", type: "experto", date: "20 Feb 2026" },
    { name: "Carlos Ruiz", type: "enmienda", date: "22 Feb 2026" },
    { name: "Dr. Borja Barragué", type: "experto", date: "25 Feb 2026" },
    { name: "María López", type: "enmienda", date: "08 Mar 2026" },
    { name: "Ana Torres", type: "comentario", date: "09 Mar 2026" },
  ],
  exportFormats: ["Borrador de ley", "Enmienda parlamentaria", "Proposición no de ley", "Iniciativa Legislativa Popular", "Dossier político (PDF)", "Datos abiertos (JSON)"],
  votingQuestion: "¿Debe establecerse una Renta Básica Universal incondicional como derecho constitucional para todos los ciudadanos y residentes legales de España?",
}

const fallbackProposal: ProposalData = {
  id: "1",
  title: "Enmienda de Renta Básica Universal",
  description: "Establecer un derecho constitucional a la renta básica para todos los ciudadanos, garantizando la seguridad económica y la dignidad de todas las personas independientemente de su situación laboral.",
  category: "Política Económica",
  upvotes: 1247, downvotes: 89, author: "Laura García",
  createdAt: "2026-02-15", status: "trending", views: 12847, comments: 156,
  timeLeft: "23 días restantes",
  legalText: `SECCIÓN 1. Todo ciudadano y residente legal tendrá derecho a recibir una renta básica suficiente para cubrir las necesidades fundamentales, incluyendo alimentación, vivienda, sanidad y educación.

SECCIÓN 2. El órgano legislativo establecerá y financiará un programa de Renta Básica Universal en el plazo de dos años desde la ratificación, fijando el nivel de renta básica en no menos del umbral nacional de pobreza.

SECCIÓN 3. La renta básica será incondicional, no retirable y no afectará a la elegibilidad para otros programas sociales durante un período de transición de cinco años. Durante el período de transición, los beneficiarios actuales del Ingreso Mínimo Vital percibirán la cuantía mayor entre la RBU y su prestación vigente.

SECCIÓN 4. Esta enmienda se aplicará mediante la legislación apropiada y se financiará a través de una fiscalidad progresiva según determine el órgano legislativo.`,
  country: "ES",
  meta: fallbackMeta,
}

const fallbackComments: Comment[] = [
  {
    id: "1", author: "María López",
    text: "Esto es exactamente lo que necesitamos. Sin embargo, creo que la Sección 1 debería especificar que también cubre a residentes legales, no solo ciudadanos.",
    time: "hace 2 horas", upvotes: 23,
    aiSuggestion: {
      status: "accepted", targetSection: "SECCIÓN 1",
      summary: "Ampliar cobertura a residentes legales además de ciudadanos",
      diff: [
        { type: "remove", text: "SECCIÓN 1. Todo ciudadano tendrá derecho a recibir una renta básica suficiente..." },
        { type: "add", text: "SECCIÓN 1. Todo ciudadano y residente legal tendrá derecho a recibir una renta básica suficiente..." },
      ],
      acceptedBy: "Laura García", acceptedAt: "hace 1 hora",
    },
  },
  {
    id: "2", author: "Carlos Ruiz",
    text: "La Sección 3 necesita más detalle sobre los mecanismos del período de transición. ¿Qué pasa con las personas que ya cobran el IMV?",
    time: "hace 5 horas", upvotes: 15,
    aiSuggestion: {
      status: "pending", targetSection: "SECCIÓN 3",
      summary: "Detallar mecanismo de transición para beneficiarios actuales del IMV",
      diff: [
        { type: "context", text: "SECCIÓN 3. La renta básica será incondicional, no retirable y no afectará a la elegibilidad para otros programas sociales durante un período de transición de cinco años." },
        { type: "add", text: "Durante el período de transición, los beneficiarios actuales del Ingreso Mínimo Vital (Ley 19/2021) percibirán la cuantía mayor entre la RBU y su prestación vigente, procediendo a la integración gradual de ambos sistemas." },
      ],
    },
  },
  { id: "3", author: "Ana Torres", text: "¿Cómo interactuaría esto con las prestaciones por desempleo existentes?", time: "hace 1 día", upvotes: 8, aiSuggestion: null },
]

// ═══════════════════════════════════════════════════════════════════
// ENGLISH DEMO DOSSIER — same figures, translated for the `en` locale.
// Official names of Spanish bodies and laws keep their Spanish acronym.
// ═══════════════════════════════════════════════════════════════════

const fallbackMetaEn: ProposalMeta = {
  ...fallbackMeta,
  executiveSummary: "A proposal to make a Universal Basic Income (UBI) a constitutional right, guaranteeing every citizen and legal resident over 18 an unconditional minimum income equal to the poverty line. Estimated cost: €20–25 bn a year (≈1.7% of GDP), funded through progressive tax reform. International evidence is favourable (Finland, Kenya, Canada). Citizen support: 28,453 votes in favour (84.2%).",
  problem: "Spain's severe poverty rate is 12.4% (INE, 2025). Today's benefits are fragmented — the Minimum Living Income (IMV), regional subsidies, unemployment benefits, non-contributory pensions — each with different requirements, leaving gaps in coverage. 23% of people in poverty receive no benefit at all because of administrative complexity. Digitalisation and automation are creating job transitions the current system cannot absorb.",
  currentLegalContext: "Constitutional framework: Art. 41 SC (public Social Security system), Art. 50 SC (pensions), Art. 148.1.20 SC (regional powers over social assistance). Laws in force: Law 19/2021 on the Minimum Living Income, Royal Legislative Decree 8/2015 (General Social Security Law), Law 58/2003 (General Tax Law). EU: European Pillar of Social Rights (Principle 14), Council Recommendation 2023/C 41/01 on adequate minimum income.",
  objectives: [
    { objective: "Eradicate severe poverty in Spain", measurable: "Cut the severe poverty rate from 12.4% to 5% within 5 years" },
    { objective: "Simplify the social protection system", measurable: "Merge 7 current benefits into a single universal scheme" },
    { objective: "Guarantee universal coverage", measurable: "100% of the adult population covered (vs. 34% under today's IMV)" },
    { objective: "Close the administrative gap", measurable: "Non-take-up rate from 23% to < 3%" },
  ],
  legalChanges: [
    {
      law: "Spanish Constitution", article: "Art. 41", action: "modificar",
      currentText: "The public authorities shall maintain a public Social Security system for all citizens, guaranteeing adequate social assistance and benefits in situations of hardship, especially in case of unemployment.",
      proposedText: "The public authorities shall maintain a public Social Security system for all citizens and legal residents, guaranteeing adequate social assistance and benefits in situations of hardship. The right to an unconditional universal basic income is guaranteed as a core benefit of the system.",
      justification: "Raising UBI to constitutional rank protects it from changes of government and creates an individual right enforceable in court.",
    },
    {
      law: "Law 19/2021 (Minimum Living Income)", article: "Repealing provision", action: "derogar",
      currentText: "Regulates the Minimum Living Income as a non-contributory Social Security benefit.",
      proposedText: "Full repeal, with a 24-month transition to move beneficiaries to the UBI scheme.",
      justification: "The IMV is absorbed into UBI. The transition ensures no current beneficiary loses cover.",
    },
    {
      law: "General Tax Law (Law 58/2003)", article: "Art. 169.2", action: "modificar",
      currentText: "Assets exempt from seizure under the Civil Procedure Act.",
      proposedText: "The full Universal Basic Income amount is declared exempt from seizure.",
      justification: "Full protection from seizure is needed for UBI to work as a constitutional subsistence minimum.",
    },
    {
      law: "Workers' Statute (RDLeg 2/2015)", article: "Art. 26 bis (new)", action: "añadir",
      proposedText: "Receipt of the Universal Basic Income shall be compatible with any employment and shall not count as earned income when setting the statutory minimum wage.",
      justification: "Avoiding work disincentives and keeping UBI compatible with a job is key to the programme's economic viability.",
    },
  ],
  economicImpact: {
    estimatedCost: "€20–25 bn a year",
    estimatedSavings: "€8.5 bn a year (IMV replaced, simpler administration, less fraud)",
    requiredBudget: "Net cost: €11.5–16.5 bn a year (0.9–1.3% of GDP)",
    fundingSources: [
      "Income tax reform: top marginal rate from 47% to 52% on income > €300,000 (+€3.2 bn)",
      "Wealth tax: broader base (> €3 m) (+€2.8 bn)",
      "Financial transaction tax raised to 0.3% (+€1.5 bn)",
      "Stronger digital services tax (+€0.9 bn)",
      "Savings from simpler administration and removing duplication (+€2.1 bn)",
      "Reallocating today's IMV budget and merged benefits (+€5.0 bn)",
    ],
    fiscalImpact: "Estimated net fiscal impact: €8.4 bn more revenue from tax reform, plus €8.5 bn saved through simplification. The consumption multiplier of UBI is estimated at 1.2x, returning a further €3–4 bn indirectly through VAT and income tax.",
  },
  adminImpact: {
    responsibleBodies: [
      { name: "Ministry of Inclusion, Social Security and Migration", role: "Design, coordination and oversight of the programme" },
      { name: "INSS (National Social Security Institute)", role: "Day-to-day management of the benefit" },
      { name: "AEAT (Tax Agency)", role: "Income checks and tax control" },
      { name: "Regional governments (Social Services)", role: "Coordination with complementary regional benefits" },
      { name: "SEPE (Public Employment Service)", role: "Moving unemployment-benefit recipients across" },
    ],
    processChanges: [
      "A single UBI beneficiary register integrated with Social Security",
      "Automatic monthly calculation and payment by matching Tax Agency and INSS data",
      "No more IMV application and renewal procedures",
      "Continuous auditing based on real-time tax data",
    ],
    newSystems: [
      "RBU.es digital platform for citizens to check and manage their income",
      "INSS–Tax Agency–regional interoperability API",
      "Public monitoring dashboard with open data",
      "Early-warning system for financial exclusion",
    ],
    humanResources: "1,200 INSS civil servants now working on the IMV are reassigned, with 3 months of training. No net new hiring is expected thanks to simpler administration.",
  },
  socialImpact: {
    beneficiaries: [
      { group: "People in severe poverty", count: "4.5 million", description: "Guaranteed income above the poverty line" },
      { group: "Precarious workers", count: "2.8 million", description: "A safety net between jobs" },
      { group: "Young people aged 18–30", count: "3.2 million", description: "Economic independence and the means to leave home" },
      { group: "Single-parent families", count: "1.9 million", description: "Economic stability with a supplement for dependent children" },
    ],
    possibleHarmed: [
      { group: "High earners (> €300,000)", description: "Tax burden up by 5 points", mitigation: "The increase applies only to marginal income above €300,000, not to wealth or the first €300,000" },
      { group: "Regional minimum-income agencies", description: "Lose their role in managing minimum incomes", mitigation: "Refocused on complementary active social-inclusion services" },
    ],
    successIndicators: [
      { indicator: "Severe poverty rate", target: "< 5% by 2031", method: "Living Conditions Survey (INE) — yearly" },
      { indicator: "Coverage rate", target: "100% of eligible people", method: "INSS beneficiary register — monthly" },
      { indicator: "Time to enrol", target: "< 48 hours from eligibility", method: "Automated INSS system — continuous" },
      { indicator: "Employment impact", target: "Activity rate change < 2%", method: "Labour Force Survey (INE) — quarterly" },
    ],
  },
  legalImpact: {
    affectedLaws: [
      { law: "Spanish Constitution", articles: "Art. 41", type: "Constitutional reform (Art. 167 SC)" },
      { law: "Law 19/2021 (IMV)", articles: "Whole law", type: "Repeal with transition" },
      { law: "Law 58/2003 (General Tax Law)", articles: "Art. 169", type: "Targeted amendment" },
      { law: "RDLeg 2/2015 (Workers' Statute)", articles: "Art. 26 bis", type: "Addition" },
      { law: "RDLeg 8/2015 (Social Security Law)", articles: "Arts. 274–280", type: "Adaptation" },
      { law: "Law 39/2006 (Long-term care)", articles: "Additional provision", type: "Compatibility" },
    ],
    constitutionalConflicts: [
      { article: "Art. 149.1.17 SC", risk: "As a Social Security benefit, UBI is an exclusive State power, but the regions hold powers over social assistance (148.1.20). A conflict of powers is possible.", severity: "media" },
      { article: "Art. 31.1 SC", risk: "Funding through higher taxes could be challenged under the ability-to-pay principle if it affects the personal and family minimum.", severity: "baja" },
      { article: "Art. 167–168 SC", risk: "Reforming Art. 41 follows Art. 167 (3/5 majority in each chamber). If it is held to affect Title I, Chapter II, Section 1, the stricter Art. 168 procedure would apply.", severity: "alta" },
    ],
    euCompatibility: {
      status: "compatible",
      details: "Aligned with the European Pillar of Social Rights (Principle 14: minimum income), Council Recommendation 2023/C 41/01 on adequate minimum income, and the Europe 2030 strategy. The European Commission supports guaranteed minimum-income schemes as a tool for social cohesion.",
    },
    constitutionalCompatibility: 0.72,
  },
  implementationPlan: [
    { name: "Phase 0 — Legislative approval", description: "Parliamentary passage of the constitutional reform (Art. 41) and the related package (IMV repeal, tax-law and Workers' Statute changes).", timeline: "0–12 months", responsible: "Cortes Generales (Parliament)", milestones: ["Bill tabled (month 1)", "Council of State opinion (month 3)", "Debate and vote in Congress — 3/5 majority (months 6–8)", "Debate and vote in the Senate (months 9–10)", "Published in the Official Gazette (month 12)"], status: "pendiente" },
    { name: "Phase 1 — Implementing regulations", description: "Royal Decree setting UBI's operational rules: amounts, frequency, automatic calculation and system interoperability.", timeline: "6–18 months", responsible: "Ministry of Inclusion + INSS + Tax Agency", milestones: ["Draft decree (month 6)", "Public consultation (months 8–10)", "Economic and Social Council report (month 12)", "Approved by the Council of Ministers (month 15)", "IT systems built (months 12–18)"], status: "pendiente" },
    { name: "Phase 2 — Regional pilot", description: "Pilot in 3 regions (Andalusia, Catalonia, Valencia) with 50,000 beneficiaries. Impact evaluation and parameter tuning.", timeline: "12–24 months", responsible: "INSS + selected regions", milestones: ["Regions chosen and agreements signed (month 12)", "Pilot beneficiaries enrolled automatically (month 14)", "Interim evaluation report (month 18)", "Final pilot report with recommendations (month 24)"], status: "pendiente" },
    { name: "Phase 3 — National roll-out", description: "Gradual extension nationwide: people in severe poverty first, then the whole eligible population.", timeline: "24–36 months", responsible: "INSS + Tax Agency", milestones: ["Live for people in severe poverty (month 24)", "Extended to precarious workers (month 28)", "Universal coverage (month 36)", "All IMV beneficiaries migrated (month 36)"], status: "pendiente" },
    { name: "Phase 4 — Evaluation and consolidation", description: "Independent evaluation of economic, social and administrative impact. Amounts and parameters adjusted. Report to Parliament.", timeline: "36–48 months", responsible: "AIReF + Ministry + independent committee", milestones: ["Independent AIReF evaluation (month 36)", "Report to Parliament (month 40)", "Legislative adjustments if needed (months 42–48)", "System consolidated (month 48)"], status: "pendiente" },
  ],
  kpis: [
    { metric: "Severe poverty rate", target: "< 5%", current: "12.4%", frequency: "Yearly (INE)" },
    { metric: "Population coverage", target: "100%", current: "34% (IMV)", frequency: "Monthly" },
    { metric: "Net cost / GDP", target: "< 1.3%", current: "N/A", frequency: "Yearly (budget)" },
    { metric: "Average time to enrol", target: "< 48h", current: "3–6 months (IMV)", frequency: "Continuous" },
    { metric: "Gini index", target: "2-point reduction", current: "33.0", frequency: "Yearly (Eurostat)" },
    { metric: "Activity rate", target: "Change < 2%", current: "58.6%", frequency: "Quarterly (LFS)" },
  ],
  benchmarks: [
    { country: "Finland", program: "Basic Income Experiment (2017-2018)", year: 2018, results: "Significant gains in well-being and mental health. No negative effect on employment: participants worked as many days as the control group.", source: "Kela (Finnish Social Insurance Institution)" },
    { country: "Kenya", program: "GiveDirectly UBI Trial", year: 2020, results: "Net income up 30%, entrepreneurship up 20%, better nutrition and school attendance.", source: "MIT/Princeton — Banerjee et al. (2019)" },
    { country: "Canada", program: "Ontario Basic Income Pilot (2017-2019)", year: 2019, results: "Better physical and mental health, 25% fewer emergency visits, more stable employment.", source: "Hamilton Community Foundation" },
    { country: "Spain", program: "Minimum Living Income (2020–present)", year: 2020, results: "Reaches only 34% of the target population. Significant administrative barriers. Average decision time: 3–6 months.", source: "AIReF — IMV evaluation (2023)" },
  ],
  references: fallbackMeta.references.map((r) =>
    r.title === "Evaluación del Ingreso Mínimo Vital" ? { ...r, title: "Evaluation of the Minimum Living Income" }
    : r.title === "Pilar Europeo de Derechos Sociales — Plan de Acción" ? { ...r, title: "European Pillar of Social Rights — Action Plan", author: "European Commission" }
    : r.title === "Encuesta de Condiciones de Vida 2024" ? { ...r, title: "Living Conditions Survey 2024" }
    : r),
  democraticLegitimacy: {
    ...fallbackMeta.democraticLegitimacy,
    geographicDiversity: fallbackMeta.democraticLegitimacy.geographicDiversity.map((g) => ({
      ...g,
      ccaa: ({ "Andalucía": "Andalusia", "Cataluña": "Catalonia", "C. Valenciana": "Valencia", "País Vasco": "Basque C.", "Otras CC.AA.": "Other regions" } as Record<string, string>)[g.ccaa] ?? g.ccaa,
    })),
    expertReviews: [
      { expert: "Prof. Sara de la Rica", credential: "Professor of Economics, UPV/EHU — Director, ISEAK", assessment: "Economically viable with the proposed tax reforms. I recommend strengthening compatibility with employment to avoid poverty traps.", date: "20 Feb 2026" },
      { expert: "Dr. Borja Barragué", credential: "Lecturer in Philosophy of Law, UAM — UBI specialist", assessment: "Legally sound. Art. 167 is the right route. I suggest a more detailed transitional provision for the period of coexistence with the IMV.", date: "25 Feb 2026" },
    ],
  },
  labels: ["Social policy", "Taxation", "Welfare state", "Redistribution", "Social Security", "Social rights"],
  qualityBreakdown: [
    { dimension: "Legal feasibility", score: 72 },
    { dimension: "Economic analysis", score: 85 },
    { dimension: "Evidence", score: 88 },
    { dimension: "Implementation plan", score: 75 },
    { dimension: "Citizen support", score: 84 },
    { dimension: "Legal drafting", score: 65 },
  ],
  supportGroups: ["Cáritas", "Oxfam Intermón", "UGT", "CCOO", "European Anti-Poverty Network", "EAPN Spain", "Economists Without Borders", "Platform for UBI"],
  exportFormats: ["Draft bill", "Parliamentary amendment", "Non-legislative motion", "Citizens' Legislative Initiative", "Policy dossier (PDF)", "Open data (JSON)"],
  votingQuestion: "Should an unconditional Universal Basic Income be established as a constitutional right for all citizens and legal residents of Spain?",
}

const fallbackProposalEn: ProposalData = {
  ...fallbackProposal,
  title: "Universal Basic Income Amendment",
  description: "Establish a constitutional right to a basic income for every citizen, guaranteeing economic security and dignity for everyone regardless of their employment status.",
  timeLeft: "23 days left",
  legalText: `SECTION 1. Every citizen and legal resident shall have the right to receive a basic income sufficient to cover essential needs, including food, housing, healthcare and education.

SECTION 2. The legislature shall establish and fund a Universal Basic Income programme within two years of ratification, setting the basic income at no less than the national poverty line.

SECTION 3. The basic income shall be unconditional and non-withdrawable, and shall not affect eligibility for other social programmes during a five-year transition period. During the transition, current recipients of the Minimum Living Income shall receive whichever is higher: UBI or their current benefit.

SECTION 4. This amendment shall be implemented through appropriate legislation and funded through progressive taxation as determined by the legislature.`,
  meta: fallbackMetaEn,
}

const fallbackCommentsEn: Comment[] = [
  {
    id: "1", author: "María López",
    text: "This is exactly what we need. But I think Section 1 should say it also covers legal residents, not just citizens.",
    time: "2 hours ago", upvotes: 23,
    aiSuggestion: {
      status: "accepted", targetSection: "SECTION 1",
      summary: "Extend coverage to legal residents as well as citizens",
      diff: [
        { type: "remove", text: "SECTION 1. Every citizen shall have the right to receive a basic income sufficient..." },
        { type: "add", text: "SECTION 1. Every citizen and legal resident shall have the right to receive a basic income sufficient..." },
      ],
      acceptedBy: "Laura García", acceptedAt: "1 hour ago",
    },
  },
  {
    id: "2", author: "Carlos Ruiz",
    text: "Section 3 needs more detail on how the transition works. What happens to people already receiving the IMV?",
    time: "5 hours ago", upvotes: 15,
    aiSuggestion: {
      status: "pending", targetSection: "SECTION 3",
      summary: "Spell out the transition for current IMV recipients",
      diff: [
        { type: "context", text: "SECTION 3. The basic income shall be unconditional and non-withdrawable, and shall not affect eligibility for other social programmes during a five-year transition period." },
        { type: "add", text: "During the transition, current recipients of the Minimum Living Income (Law 19/2021) shall receive whichever is higher, UBI or their current benefit, while both systems are gradually merged." },
      ],
    },
  },
  { id: "3", author: "Ana Torres", text: "How would this interact with existing unemployment benefits?", time: "1 day ago", upvotes: 8, aiSuggestion: null },
]

const emptyMeta: ProposalMeta = { maturity: "idea", executiveSummary: "", problem: "", currentLegalContext: "", objectives: [], legalChanges: [], economicImpact: { estimatedCost: "", estimatedSavings: "", requiredBudget: "", fundingSources: [], fiscalImpact: "" }, adminImpact: { responsibleBodies: [], processChanges: [], newSystems: [], humanResources: "" }, socialImpact: { beneficiaries: [], possibleHarmed: [], successIndicators: [] }, legalImpact: { affectedLaws: [], constitutionalConflicts: [], euCompatibility: { status: "compatible", details: "" }, constitutionalCompatibility: 0 }, implementationPlan: [], kpis: [], benchmarks: [], references: [], democraticLegitimacy: { totalSupports: 0, totalContributors: 0, geographicDiversity: [], expertReviews: [], deliberationScore: 0 }, labels: [], qualityScore: 0, qualityBreakdown: [], supportGroups: [], contributors: [], exportFormats: [], votingQuestion: "" }

const emptyProposal: ProposalData = { id: "0", title: "Propuesta no encontrada", description: "", category: "", upvotes: 0, downvotes: 0, author: "", createdAt: "", status: "draft", views: 0, comments: 0, legalText: "", country: "", meta: emptyMeta }

// ═══════════════════════════════════════════════════════════════════
// UI COMPONENTS
// ═══════════════════════════════════════════════════════════════════

function MiniDiff({ diff }: { diff: AISuggestion["diff"] }) {
  return (
    <div className="font-mono text-xs leading-relaxed rounded-lg overflow-hidden border border-border bg-gray-950">
      <div className="p-2.5 space-y-0">
        {diff.map((line, i) => (
          <div key={i} className={`px-2.5 py-0.5 rounded-sm ${line.type === "add" ? "bg-green-950/60 text-green-300 border-l-2 border-green-500" : line.type === "remove" ? "bg-red-950/60 text-red-300 border-l-2 border-red-500 line-through decoration-red-500/40" : "text-gray-400 border-l-2 border-gray-700"}`}>
            <span className="select-none mr-1.5 opacity-60">{line.type === "add" ? "+" : line.type === "remove" ? "−" : " "}</span>
            {line.text}
          </div>
        ))}
      </div>
    </div>
  )
}

function LegalDiff({ change }: { change: LegalChange }) {
  const { tx } = useI18n()
  const actionEn: Record<LegalChange["action"], string> = { modificar: "amend", añadir: "add", derogar: "repeal" }
  return (
    <div className="font-mono text-xs leading-relaxed rounded-lg overflow-hidden border border-border bg-gray-950">
      <div className="px-3 py-1.5 bg-gray-900 border-b border-gray-800 text-gray-400 flex items-center gap-2">
        <GitBranch className="h-3 w-3" />
        <span>{change.law} — {change.article}</span>
        <Badge className={`text-[9px] py-0 ml-auto ${change.action === "añadir" ? "bg-green-900/50 text-green-400" : change.action === "derogar" ? "bg-red-900/50 text-red-400" : "bg-blue-900/50 text-blue-400"}`}>{tx(change.action, actionEn[change.action])}</Badge>
      </div>
      <div className="p-2.5 space-y-0">
        {change.currentText && (
          <div className="px-2.5 py-0.5 bg-red-950/60 text-red-300 border-l-2 border-red-500 line-through decoration-red-500/40">
            <span className="select-none mr-1.5 opacity-60">−</span>{change.currentText}
          </div>
        )}
        {change.proposedText && (
          <div className="px-2.5 py-0.5 bg-green-950/60 text-green-300 border-l-2 border-green-500">
            <span className="select-none mr-1.5 opacity-60">+</span>{change.proposedText}
          </div>
        )}
      </div>
      <div className="px-3 py-1.5 bg-gray-900 border-t border-gray-800 text-gray-500 text-[10px]">
        {tx("Justificación", "Rationale")}: {change.justification}
      </div>
    </div>
  )
}

function QualityRing({ score }: { score: number }) {
  const r = 28, c = 2 * Math.PI * r, o = c - (score / 100) * c
  const color = score >= 70 ? "text-green-500" : score >= 40 ? "text-amber-500" : "text-red-500"
  return (
    <div className="relative w-16 h-16">
      <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={r} fill="none" stroke="currentColor" strokeWidth="4" className="text-muted/30" />
        <circle cx="32" cy="32" r={r} fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray={c} strokeDashoffset={o} strokeLinecap="round" className={color} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center"><span className="font-heading font-bold text-sm">{score}</span></div>
    </div>
  )
}

const MATURITY_STAGES: { key: MaturityStage; label: string; labelEn: string; icon: typeof CircleDot }[] = [
  { key: "idea", label: "Idea", labelEn: "Idea", icon: Lightbulb },
  { key: "borrador", label: "Borrador", labelEn: "Draft", icon: FileText },
  { key: "estructurada", label: "Estructurada", labelEn: "Structured", icon: Workflow },
  { key: "revisada", label: "Revisada", labelEn: "Reviewed", icon: ShieldCheck },
  { key: "lista", label: "Lista", labelEn: "Ready", icon: Gavel },
]

function MaturityBar({ current }: { current: MaturityStage }) {
  const { tx } = useI18n()
  const idx = MATURITY_STAGES.findIndex((s) => s.key === current)
  return (
    <div className="flex items-center gap-0">
      {MATURITY_STAGES.map((stage, i) => {
        const Icon = stage.icon
        const done = i <= idx
        return (
          <div key={stage.key} className="flex items-center">
            <div className={`flex flex-col items-center gap-1 ${done ? "text-primary" : "text-muted-foreground/40"}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${done ? "bg-primary/10 border-primary" : "border-muted"}`}>
                <Icon className="h-3.5 w-3.5" />
              </div>
              <span className="text-[9px] font-mono leading-none">{tx(stage.label, stage.labelEn)}</span>
            </div>
            {i < MATURITY_STAGES.length - 1 && (
              <div className={`w-6 h-0.5 mt-[-12px] ${i < idx ? "bg-primary" : "bg-muted"}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════

export default function ProposalDetailPage({ params }: { params: { id: string } }) {
  const { id } = params
  const { isPopulated } = useAdmin()
  const { locale, tx } = useI18n()
  const en = locale === "en"
  const demoProposal = en ? fallbackProposalEn : fallbackProposal
  const [proposal, setProposal] = useState<ProposalData>(isPopulated ? demoProposal : emptyProposal)
  const [commentsList, setCommentsList] = useState<Comment[]>(isPopulated ? (en ? fallbackCommentsEn : fallbackComments) : [])
  const [userVote, setUserVote] = useState<"up" | "down" | null>(null)
  const [loading, setLoading] = useState(true)
  const [newComment, setNewComment] = useState("")
  const [submittingComment, setSubmittingComment] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [linkCopied, setLinkCopied] = useState(false)
  const [analyzingComment, setAnalyzingComment] = useState(false)
  const { requireAuth, AuthDialog } = useAuthGate()

  useEffect(() => {
    async function fetchProposal() {
      try {
        const res = await fetch(`/api/proposals/${id}`)
        if (res.ok) {
          const data = await res.json()
          if (data.proposal) {
            // `meta` (the legislative dossier) has no API behind it yet, so a
            // real proposal still borrows the demo one. Flag that, rather than
            // letting hardcoded analysis read as this proposal's own.
            setProposal({ ...demoProposal, ...data.proposal, metaIsDemo: !data.proposal.meta })
          }
          if (data.comments) setCommentsList(data.comments)
          if (data.myVote) setUserVote(data.myVote === "UP" ? "up" : "down")
        }
      } catch { /* fallback */ }
      finally { setLoading(false) }
    }
    fetchProposal()
  }, [id])

  const handleVote = async (direction: "up" | "down") => {
    if (!requireAuth("vote")) return
    const previous = userVote
    const nv = userVote === direction ? null : direction
    setUserVote(nv)

    // Posting the same direction again retracts the vote, which is what the
    // API does too — so a null `nv` still has to be sent.
    try {
      const res = await fetch("/api/votes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // UP / DOWN, matching the route's schema. This used to send
        // SUPPORT / OPPOSE, which failed validation on every single vote.
        body: JSON.stringify({ proposalId: id, voteType: direction === "up" ? "UP" : "DOWN" }),
      })
      if (!res.ok) throw new Error(await res.text())
      const data = await res.json()
      if (typeof data.upvotes === "number") {
        setProposal((p) => ({ ...p, upvotes: data.upvotes, downvotes: data.downvotes }))
      }
    } catch {
      // Put the button back where it was rather than showing a vote that the
      // server never recorded.
      setUserVote(previous)
    }
  }

  const handlePostComment = async () => {
    if (!requireAuth("comment")) return
    if (!newComment.trim()) return
    setSubmittingComment(true)
    setAnalyzingComment(true)
    const text = newComment, cid = String(Date.now())
    setCommentsList((prev) => [...prev, { id: cid, author: tx("Tú", "You"), text, time: tx("Ahora mismo", "Just now"), upvotes: 0, aiSuggestion: null }])
    setNewComment("")
    setSubmittingComment(false)
    setTimeout(() => {
      if (/debería|necesita|falta|añadir|cambiar|modificar|incluir|eliminar|propongo|sugiero/i.test(text)) {
        setCommentsList((prev) => prev.map((c) => c.id === cid ? { ...c, aiSuggestion: { status: "pending" as const, targetSection: "SECCIÓN 1", summary: "Sugerencia generada por IA basada en tu comentario", diff: [{ type: "context" as const, text: "SECCIÓN 1. Todo ciudadano y residente legal tendrá derecho..." }, { type: "add" as const, text: `[Modificación sugerida por ${text.slice(0, 60)}...]` }] } } : c))
      }
      setAnalyzingComment(false)
    }, 2500)
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proposalId: id, text }),
      })
      if (!res.ok) throw new Error(await res.text())
      // Replace the optimistic row with the persisted one, so the comment
      // survives a refresh instead of living only in React state.
      const saved = await res.json()
      setCommentsList((prev) =>
        prev.map((c) => (c.id === cid ? { ...c, id: saved.id, author: saved.author, time: saved.time } : c))
      )
    } catch {
      // Drop the optimistic row: showing a comment that was never stored is
      // worse than showing none.
      setCommentsList((prev) => prev.filter((c) => c.id !== cid))
      setNewComment(text)
    }
  }

  const handleAcceptSuggestion = (cid: string) => setCommentsList((p) => p.map((c) => c.id === cid && c.aiSuggestion ? { ...c, aiSuggestion: { ...c.aiSuggestion, status: "accepted" as const, acceptedBy: tx("Tú", "You"), acceptedAt: tx("Ahora", "Now") } } : c))
  const handleRejectSuggestion = (cid: string) => setCommentsList((p) => p.map((c) => c.id === cid && c.aiSuggestion ? { ...c, aiSuggestion: { ...c.aiSuggestion, status: "rejected" as const } } : c))
  const handleCopyLink = () => { navigator.clipboard.writeText(window.location.href); setLinkCopied(true); setTimeout(() => setLinkCopied(false), 2000) }

  const netVotes = proposal.upvotes - proposal.downvotes
  const totalVotes = proposal.upvotes + proposal.downvotes
  const upPct = totalVotes > 0 ? (proposal.upvotes / totalVotes) * 100 : 0
  const meta = proposal.meta

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 text-primary animate-spin" /></div>

  return (
    <div className="min-h-screen py-8">
      <AuthDialog />
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
          <Link href="/proposals" className="hover:text-primary flex items-center gap-1"><ArrowLeft className="h-3.5 w-3.5" /> {tx("Propuestas", "Proposals")}</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="truncate">{proposal.title}</span>
        </div>

        {/* ═══ HEADER BAR ═══ */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <Badge variant="secondary">{categoryLabel(proposal.category, locale)}</Badge>
            {proposal.status === "trending" && <Badge className="bg-orange-500 text-white text-xs">{tx("Tendencia", "Trending")}</Badge>}
            {proposal.timeLeft && <Badge variant="outline" className="text-xs text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-700"><Clock className="h-3 w-3 mr-1" />{proposal.timeLeft}</Badge>}
          </div>
          <h1 className="font-heading text-2xl md:text-3xl font-bold mb-2">{proposal.title}</h1>

          {/* Maturity + Meta row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mt-4">
            <MaturityBar current={meta.maturity} />
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5"><Avatar className="h-5 w-5"><AvatarFallback className="text-[9px] bg-primary/10 text-primary">{(proposal.author||"A").charAt(0)}</AvatarFallback></Avatar><span className="text-xs">{proposal.author}</span></div>
              <div className="flex items-center gap-1 text-xs"><Eye className="h-3 w-3" />{proposal.views.toLocaleString()}</div>
              <div className="flex items-center gap-1 text-xs"><MessageCircle className="h-3 w-3" />{commentsList.length}</div>
              <div className="flex items-center gap-1 text-xs"><GitPullRequest className="h-3 w-3" />{commentsList.filter(c=>c.aiSuggestion).length} PRs</div>
              <div className="flex items-center gap-1 text-xs"><Users className="h-3 w-3" />{meta.contributors.length}</div>
            </div>
          </div>
        </div>

        {/* ═══ TWO-COLUMN LAYOUT ═══ */}
        <div className="grid lg:grid-cols-[1fr_360px] gap-6">

          {/* ──── LEFT: Full dossier ──── */}
          <div className="space-y-6 min-w-0">

            {/* Voting Panel */}
            <Card className="border-primary/20">
              <CardContent className="p-5">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center bg-muted/50 rounded-full p-1 gap-1">
                      <Button variant="ghost" size="sm" onClick={() => handleVote("up")} className={`h-10 px-4 rounded-full text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 ${userVote==="up"?"!bg-green-600 !text-white hover:!bg-green-700":""}`}><ThumbsUp className="h-4 w-4 mr-2" /> {tx("Apoyar", "Support")} ({proposal.upvotes})</Button>
                      <Button variant="ghost" size="sm" onClick={() => handleVote("down")} className={`h-10 px-4 rounded-full text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 ${userVote==="down"?"!bg-red-600 !text-white hover:!bg-red-700":""}`}><ThumbsDown className="h-4 w-4 mr-2" /> {tx("Rechazar", "Oppose")} ({proposal.downvotes})</Button>
                    </div>
                    <div className="text-center"><div className="text-2xl font-heading font-bold text-primary">+{netVotes}</div><div className="text-[10px] text-muted-foreground">{tx("votos netos", "net votes")}</div></div>
                  </div>
                  <div className="relative flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => setShareOpen(!shareOpen)}><Share2 className="h-4 w-4 mr-1" /> {tx("Compartir", "Share")}</Button>
                    {shareOpen && (
                      <div className="absolute top-full right-0 mt-2 bg-background border border-border rounded-lg shadow-lg z-50 py-2 min-w-[200px]">
                        {[
                          { label: "Twitter / X", action: () => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(proposal.title)}&url=${encodeURIComponent(window.location.href)}`, "_blank") },
                          { label: "WhatsApp", action: () => window.open(`https://wa.me/?text=${encodeURIComponent(proposal.title+' '+window.location.href)}`, "_blank") },
                          { label: "Telegram", action: () => window.open(`https://t.me/share/url?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(proposal.title)}`, "_blank") },
                          { label: linkCopied ? tx("Enlace copiado", "Link copied") : tx("Copiar enlace", "Copy link"), action: handleCopyLink },
                        ].map((i) => <button key={i.label} className="w-full text-left px-4 py-2 text-sm hover:bg-muted transition-colors cursor-pointer" onClick={() => { i.action(); setShareOpen(false) }}>{i.label}</button>)}
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-3 space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground"><span>{tx("Aprobación", "Approval")}</span><span>{upPct.toFixed(1)}%</span></div>
                  <div className="w-full bg-muted rounded-full h-2"><div className="bg-gradient-to-r from-brand-green to-emerald-400 h-2 rounded-full transition-all" style={{ width: `${upPct}%` }} /></div>
                  <div className="flex justify-between text-[10px] text-muted-foreground"><span className="flex items-center gap-1"><Shield className="h-3 w-3" /> {tx("Verificado", "Verified")}</span><span>{totalVotes.toLocaleString(en ? "en-US" : "es-ES")} {tx("votos", "votes")}</span></div>
                </div>
              </CardContent>
            </Card>

            {/* Votación format generated when the proposal was written */}
            {proposal.ballot && <ProposalBallotView ballot={proposal.ballot} category={proposal.category} />}

            {/* ══ TABBED DOSSIER ══ */}
            {proposal.metaIsDemo && (
              <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3">
                <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-500" />
                <p className="text-xs leading-relaxed text-amber-900 dark:text-amber-200">
                  {en ? (
                    <><strong>Demo content.</strong> The legislative analysis below (impact, legal changes, indicators, expert reviews) is an illustrative example and does not belong to this proposal. The votes, comments and binding ballot are real.</>
                  ) : (
                    <><strong>Contenido de demostración.</strong> El análisis legislativo que aparece a continuación (impacto, cambios legales, indicadores, revisiones de expertos) es un ejemplo ilustrativo y no corresponde a esta propuesta. Los votos, comentarios y la votación vinculante sí son reales.</>
                  )}
                </p>
              </div>
            )}

            <Tabs defaultValue="resumen" className="w-full">
              <TabsList className="w-full justify-start overflow-x-auto flex-nowrap h-auto p-1 bg-muted/50">
                {[
                  { v: "resumen", l: tx("Resumen", "Summary"), i: FileText },
                  { v: "legal", l: tx("Texto legal", "Legal text"), i: Scale },
                  { v: "impacto", l: tx("Impacto", "Impact"), i: TrendingUp },
                  { v: "implementacion", l: tx("Implementación", "Implementation"), i: Workflow },
                  { v: "evidencia", l: tx("Evidencia", "Evidence"), i: FlaskConical },
                  { v: "debate", l: `Debate (${commentsList.length})`, i: MessageCircle },
                ].map((t) => (
                  <TabsTrigger key={t.v} value={t.v} className="text-xs gap-1.5 whitespace-nowrap data-[state=active]:bg-background">
                    <t.i className="h-3.5 w-3.5" />{t.l}
                  </TabsTrigger>
                ))}
              </TabsList>

              {/* ── TAB: Resumen ejecutivo ── */}
              <TabsContent value="resumen" className="space-y-6 mt-4">
                <Card>
                  <CardContent className="p-5">
                    <h3 className="font-heading font-semibold text-base mb-3 flex items-center gap-2"><FileText className="h-4 w-4 text-primary" /> {tx("Resumen ejecutivo", "Executive summary")}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{meta.executiveSummary}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5">
                    <h3 className="font-heading font-semibold text-base mb-3 flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-amber-500" /> {tx("Problema", "Problem")}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{meta.problem}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5">
                    <h3 className="font-heading font-semibold text-base mb-3 flex items-center gap-2"><Target className="h-4 w-4 text-primary" /> {tx("Objetivos medibles", "Measurable objectives")}</h3>
                    <div className="space-y-3">
                      {meta.objectives.map((obj, i) => (
                        <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                          <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5"><span className="text-[10px] font-mono font-bold text-primary">{i+1}</span></div>
                          <div><p className="text-sm font-medium">{obj.objective}</p><p className="text-xs text-muted-foreground mt-0.5">{tx("Meta", "Target")}: {obj.measurable}</p></div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5">
                    <h3 className="font-heading font-semibold text-base mb-3 flex items-center gap-2"><BookOpen className="h-4 w-4 text-primary" /> {tx("Contexto legal actual", "Current legal context")}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{meta.currentLegalContext}</p>
                  </CardContent>
                </Card>
                {/* Voting Question */}
                <Card className="border-2 border-orange-200 dark:border-orange-800/30 bg-orange-50/50 dark:bg-orange-900/10">
                  <CardContent className="p-5 flex items-start gap-3">
                    <Vote className="h-5 w-5 text-orange-600 dark:text-orange-400 flex-shrink-0 mt-0.5" />
                    <div><h4 className="font-heading font-semibold text-sm mb-1">{tx("Pregunta de votación", "Ballot question")}</h4><p className="text-sm italic text-muted-foreground">&ldquo;{meta.votingQuestion}&rdquo;</p></div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* ── TAB: Texto legal + diffs ── */}
              <TabsContent value="legal" className="space-y-6 mt-4">
                <Card>
                  <CardHeader className="pb-3"><CardTitle className="font-heading flex items-center gap-2 text-base"><FileText className="h-5 w-5 text-primary" /> {tx("Texto legal consolidado", "Consolidated legal text")}</CardTitle></CardHeader>
                  <CardContent>
                    <div className="bg-muted/50 p-5 rounded-lg font-mono text-sm whitespace-pre-line border-l-4 border-primary leading-relaxed">{proposal.legalText}</div>
                    <div className="flex items-center gap-2 mt-3"><Info className="h-3.5 w-3.5 text-muted-foreground" /><p className="text-xs text-muted-foreground">{tx("Versión consolidada con enmiendas aceptadas · Generado por IA · Marco jurídico español", "Consolidated with accepted amendments · AI-generated · Spanish legal framework")}</p></div>
                  </CardContent>
                </Card>
                <div>
                  <h3 className="font-heading font-semibold text-base mb-4 flex items-center gap-2"><GitBranch className="h-5 w-5 text-primary" /> {tx("Cambios legislativos propuestos", "Proposed legislative changes")} ({meta.legalChanges.length})</h3>
                  <div className="space-y-4">
                    {meta.legalChanges.map((change, i) => <LegalDiff key={i} change={change} />)}
                  </div>
                </div>
                {/* Legal impact */}
                <Card>
                  <CardContent className="p-5">
                    <h3 className="font-heading font-semibold text-base mb-3 flex items-center gap-2"><Scale className="h-4 w-4 text-primary" /> {tx("Impacto legal", "Legal impact")}</h3>
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">{tx("Leyes afectadas", "Affected laws")}</p>
                        <div className="space-y-1.5">{meta.legalImpact.affectedLaws.map((l, i) => (
                          <div key={i} className="flex items-center justify-between text-xs p-2 rounded bg-muted/30"><span className="font-medium">{l.law} — {l.articles}</span><Badge variant="outline" className="text-[10px]">{l.type}</Badge></div>
                        ))}</div>
                      </div>
                      <Separator />
                      <div>
                        <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">{tx("Conflictos constitucionales", "Constitutional conflicts")}</p>
                        <div className="space-y-2">{meta.legalImpact.constitutionalConflicts.map((c, i) => (
                          <div key={i} className="p-2.5 rounded-lg border border-border/50 bg-muted/20">
                            <div className="flex items-center gap-2 mb-1"><Badge variant="outline" className={`text-[10px] py-0 ${c.severity==="alta"?"border-red-300 text-red-600":c.severity==="media"?"border-amber-300 text-amber-600":"border-gray-300 text-gray-600"}`}>{en ? ({ alta: "high", media: "medium", baja: "low" } as const)[c.severity] : c.severity}</Badge><span className="text-[10px] font-mono text-muted-foreground">{c.article}</span></div>
                            <p className="text-xs text-muted-foreground">{c.risk}</p>
                          </div>
                        ))}</div>
                      </div>
                      <Separator />
                      <div>
                        <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">{tx("Compatibilidad UE", "EU compatibility")}</p>
                        <div className="flex items-center gap-2 mb-1"><Badge className={`text-[10px] ${meta.legalImpact.euCompatibility.status==="compatible"?"bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400":"bg-amber-100 text-amber-700"}`}><Globe className="h-3 w-3 mr-1" />{meta.legalImpact.euCompatibility.status.replace("_", " ")}</Badge></div>
                        <p className="text-xs text-muted-foreground">{meta.legalImpact.euCompatibility.details}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* ── TAB: Impacto ── */}
              <TabsContent value="impacto" className="space-y-6 mt-4">
                {/* Economic */}
                <Card>
                  <CardContent className="p-5">
                    <h3 className="font-heading font-semibold text-base mb-4 flex items-center gap-2"><Coins className="h-4 w-4 text-primary" /> {tx("Impacto económico", "Economic impact")}</h3>
                    <div className="grid md:grid-cols-3 gap-4 mb-4">
                      {[
                        { label: tx("Coste estimado", "Estimated cost"), value: meta.economicImpact.estimatedCost, color: "text-red-600" },
                        { label: tx("Ahorro estimado", "Estimated savings"), value: meta.economicImpact.estimatedSavings, color: "text-green-600" },
                        { label: tx("Presupuesto neto", "Net budget"), value: meta.economicImpact.requiredBudget, color: "text-primary" },
                      ].map((s) => (
                        <div key={s.label} className="p-3 rounded-lg bg-muted/30 border border-border/50">
                          <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">{s.label}</p>
                          <p className={`text-sm font-semibold mt-1 ${s.color}`}>{s.value}</p>
                        </div>
                      ))}
                    </div>
                    <div className="mb-4">
                      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">{tx("Fuentes de financiación", "Funding sources")}</p>
                      <ul className="space-y-1.5">{meta.economicImpact.fundingSources.map((f, i) => <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground"><ChevronRight className="h-3 w-3 text-primary flex-shrink-0 mt-0.5" />{f}</li>)}</ul>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/20 border border-border/50"><p className="text-xs text-muted-foreground leading-relaxed"><span className="font-medium text-foreground">{tx("Impacto fiscal:", "Fiscal impact:")}</span> {meta.economicImpact.fiscalImpact}</p></div>
                  </CardContent>
                </Card>
                {/* Administrative */}
                <Card>
                  <CardContent className="p-5">
                    <h3 className="font-heading font-semibold text-base mb-4 flex items-center gap-2"><Building2 className="h-4 w-4 text-primary" /> {tx("Impacto administrativo", "Administrative impact")}</h3>
                    <div className="mb-4">
                      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">{tx("Organismos responsables", "Responsible bodies")}</p>
                      <div className="space-y-1.5">{meta.adminImpact.responsibleBodies.map((b, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs p-2 rounded bg-muted/30"><Landmark className="h-3 w-3 text-primary flex-shrink-0 mt-0.5" /><div><span className="font-medium">{b.name}</span><span className="text-muted-foreground"> — {b.role}</span></div></div>
                      ))}</div>
                    </div>
                    <div className="mb-4">
                      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">{tx("Cambios en procesos", "Process changes")}</p>
                      <ul className="space-y-1">{meta.adminImpact.processChanges.map((p, i) => <li key={i} className="text-xs text-muted-foreground flex items-start gap-2"><ChevronRight className="h-3 w-3 text-primary flex-shrink-0 mt-0.5" />{p}</li>)}</ul>
                    </div>
                    <div className="mb-4">
                      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">{tx("Nuevos sistemas", "New systems")}</p>
                      <ul className="space-y-1">{meta.adminImpact.newSystems.map((s, i) => <li key={i} className="text-xs text-muted-foreground flex items-start gap-2"><Plus className="h-3 w-3 text-green-500 flex-shrink-0 mt-0.5" />{s}</li>)}</ul>
                    </div>
                    <div className="p-3 rounded-lg bg-muted/20 border border-border/50"><p className="text-xs text-muted-foreground"><span className="font-medium text-foreground">{tx("Recursos humanos:", "Staffing:")}</span> {meta.adminImpact.humanResources}</p></div>
                  </CardContent>
                </Card>
                {/* Social */}
                <Card>
                  <CardContent className="p-5">
                    <h3 className="font-heading font-semibold text-base mb-4 flex items-center gap-2"><Users className="h-4 w-4 text-primary" /> {tx("Impacto social", "Social impact")}</h3>
                    <div className="mb-4">
                      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">{tx("Beneficiarios", "Beneficiaries")}</p>
                      <div className="space-y-2">{meta.socialImpact.beneficiaries.map((b, i) => (
                        <div key={i} className="p-3 rounded-lg bg-green-50/50 dark:bg-green-900/10 border border-green-200/50 dark:border-green-800/20"><div className="flex items-center justify-between mb-1"><span className="text-xs font-medium">{b.group}</span><Badge variant="outline" className="text-[10px] font-mono">{b.count}</Badge></div><p className="text-xs text-muted-foreground">{b.description}</p></div>
                      ))}</div>
                    </div>
                    <div className="mb-4">
                      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">{tx("Posibles perjudicados", "Who may lose out")}</p>
                      <div className="space-y-2">{meta.socialImpact.possibleHarmed.map((h, i) => (
                        <div key={i} className="p-3 rounded-lg bg-red-50/50 dark:bg-red-900/10 border border-red-200/50 dark:border-red-800/20"><p className="text-xs font-medium mb-1">{h.group}</p><p className="text-xs text-muted-foreground">{h.description}</p><p className="text-xs text-green-700 dark:text-green-400 mt-1">{tx("Mitigación", "Mitigation")}: {h.mitigation}</p></div>
                      ))}</div>
                    </div>
                    <div>
                      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2">{tx("Indicadores de éxito", "Success indicators")}</p>
                      <div className="space-y-1.5">{meta.socialImpact.successIndicators.map((s, i) => (
                        <div key={i} className="flex items-center justify-between text-xs p-2 rounded bg-muted/30"><span>{s.indicator}</span><div className="flex items-center gap-2"><Badge variant="outline" className="text-[10px] font-mono">{s.target}</Badge><span className="text-[10px] text-muted-foreground">{s.method}</span></div></div>
                      ))}</div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* ── TAB: Implementación ── */}
              <TabsContent value="implementacion" className="space-y-6 mt-4">
                <Card>
                  <CardContent className="p-5">
                    <h3 className="font-heading font-semibold text-base mb-4 flex items-center gap-2"><Workflow className="h-4 w-4 text-primary" /> {tx("Plan de implementación", "Implementation plan")}</h3>
                    <div className="space-y-6">
                      {meta.implementationPlan.map((phase, i) => (
                        <div key={i} className="relative pl-8 pb-6 border-l-2 border-border last:border-transparent last:pb-0">
                          <div className="absolute left-[-9px] top-0 w-4 h-4 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center"><span className="text-[8px] font-mono font-bold text-primary">{i}</span></div>
                          <div className="flex items-start justify-between gap-3 mb-2">
                            <div><h4 className="text-sm font-semibold">{phase.name}</h4><p className="text-xs text-muted-foreground mt-0.5">{phase.description}</p></div>
                            <div className="flex flex-col items-end gap-1 shrink-0"><Badge variant="outline" className="text-[10px] font-mono">{phase.timeline}</Badge><Badge variant="outline" className="text-[10px]"><MapPin className="h-3 w-3 mr-1" />{phase.responsible}</Badge></div>
                          </div>
                          <ul className="space-y-1 mt-2">{phase.milestones.map((m, j) => <li key={j} className="flex items-start gap-2 text-xs text-muted-foreground"><CheckCircle2 className="h-3 w-3 text-muted-foreground/50 flex-shrink-0 mt-0.5" />{m}</li>)}</ul>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5">
                    <h3 className="font-heading font-semibold text-base mb-3 flex items-center gap-2"><BarChart3 className="h-4 w-4 text-primary" /> {tx("KPIs de seguimiento", "Tracking KPIs")}</h3>
                    <div className="space-y-2.5">{meta.kpis.map((kpi, i) => (
                      <div key={i} className="p-3 rounded-lg bg-muted/30 border border-border/50">
                        <div className="flex items-center justify-between mb-1"><span className="text-xs font-medium">{kpi.metric}</span><Badge variant="outline" className="text-[10px] font-mono font-semibold">{kpi.target}</Badge></div>
                        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                          {kpi.current && <span>{tx("Actual", "Current")}: <span className="font-mono">{kpi.current}</span></span>}
                          <span>{tx("Frecuencia", "Frequency")}: {kpi.frequency}</span>
                        </div>
                      </div>
                    ))}</div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* ── TAB: Evidencia ── */}
              <TabsContent value="evidencia" className="space-y-6 mt-4">
                <Card>
                  <CardContent className="p-5">
                    <h3 className="font-heading font-semibold text-base mb-4 flex items-center gap-2"><Globe className="h-4 w-4 text-primary" /> {tx("Benchmark internacional", "International benchmarks")}</h3>
                    <div className="space-y-3">{meta.benchmarks.map((b, i) => (
                      <div key={i} className="p-4 rounded-xl border border-border bg-muted/20">
                        <div className="flex items-center gap-2 mb-2"><Badge variant="outline" className="text-[10px] font-mono">{b.country}</Badge><span className="text-xs font-medium">{b.program}</span><span className="text-[10px] text-muted-foreground ml-auto">{b.year}</span></div>
                        <p className="text-xs text-muted-foreground leading-relaxed">{b.results}</p>
                        <p className="text-[10px] text-muted-foreground mt-2">{tx("Fuente", "Source")}: {b.source}</p>
                      </div>
                    ))}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5">
                    <h3 className="font-heading font-semibold text-base mb-4 flex items-center gap-2"><GraduationCap className="h-4 w-4 text-primary" /> {tx("Referencias", "References")}</h3>
                    <div className="space-y-2">{meta.references.map((r, i) => (
                      <div key={i} className="flex items-start gap-3 p-2.5 rounded-lg bg-muted/30">
                        <Badge variant="outline" className="text-[10px] py-0 shrink-0 mt-0.5">{r.type}</Badge>
                        <div className="min-w-0">
                          <p className="text-xs font-medium truncate">{r.title}</p>
                          <p className="text-[10px] text-muted-foreground">{r.author} ({r.year})</p>
                        </div>
                        {r.url && <a href={r.url} target="_blank" rel="noopener noreferrer" className="ml-auto shrink-0"><ExternalLink className="h-3 w-3 text-primary" /></a>}
                      </div>
                    ))}</div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* ── TAB: Debate ── */}
              <TabsContent value="debate" className="space-y-4 mt-4">
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-primary/5 border border-primary/10 text-xs text-muted-foreground">
                  <Sparkles className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                  <div><p className="font-medium text-foreground text-sm mb-0.5">{tx("Comentarios inteligentes", "Smart comments")}</p><p>{tx("La IA analiza cada comentario y sugiere modificaciones al texto legal (Pull Request). El autor acepta o rechaza. Cada contribución queda atribuida al autor del comentario.", "The AI reads each comment and suggests a change to the legal text (a pull request). The author accepts or rejects it, and every contribution is credited to the commenter.")}</p></div>
                </div>
                {commentsList.map((comment) => (
                  <div key={comment.id} className="border border-border rounded-xl overflow-hidden">
                    <div className="flex gap-3 p-4">
                      <Avatar className="h-8 w-8 flex-shrink-0"><AvatarFallback className="text-xs bg-primary/10 text-primary">{(comment.author||"A").charAt(0)}</AvatarFallback></Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-semibold text-sm">{comment.author}</span>
                          <span className="text-[10px] text-muted-foreground">{comment.time}</span>
                          {comment.aiSuggestion && <Badge variant="outline" className={`text-[10px] ${comment.aiSuggestion.status==="accepted"?"border-green-300 text-green-700 dark:text-green-400":comment.aiSuggestion.status==="rejected"?"border-red-300 text-red-700 dark:text-red-400":"border-amber-300 text-amber-700 dark:text-amber-400"}`}><GitPullRequest className="h-3 w-3 mr-1" />{comment.aiSuggestion.status==="accepted"?tx("PR aceptado", "PR accepted"):comment.aiSuggestion.status==="rejected"?tx("PR rechazado", "PR rejected"):tx("PR pendiente", "PR pending")}</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">{comment.text}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Button variant="ghost" size="sm" className="h-6 text-xs text-green-700 dark:text-green-400"><ThumbsUp className="h-3 w-3 mr-1" />{comment.upvotes}</Button>
                          <Button variant="ghost" size="sm" className="h-6 text-xs">{tx("Responder", "Reply")}</Button>
                        </div>
                      </div>
                    </div>
                    {comment.aiSuggestion && (
                      <div className={`border-t px-4 py-3 ${comment.aiSuggestion.status==="accepted"?"bg-green-50/50 dark:bg-green-900/10 border-green-200 dark:border-green-800/30":comment.aiSuggestion.status==="rejected"?"bg-red-50/50 dark:bg-red-900/10 border-red-200 dark:border-red-800/30":"bg-amber-50/50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800/30"}`}>
                        <div className="flex items-start gap-2.5 mb-2.5">
                          <GitMerge className={`h-4 w-4 flex-shrink-0 mt-0.5 ${comment.aiSuggestion.status==="accepted"?"text-green-600":comment.aiSuggestion.status==="rejected"?"text-red-600":"text-amber-600"}`} />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 flex-wrap"><p className="text-xs font-medium"><span className="text-muted-foreground">{tx("Sugerencia IA →", "AI suggestion →")}</span> {comment.aiSuggestion.targetSection}</p>{comment.aiSuggestion.status==="accepted"&&<span className="text-[10px] text-green-600 dark:text-green-400 font-mono">{tx("Aceptado por", "Accepted by")} {comment.aiSuggestion.acceptedBy} · {comment.aiSuggestion.acceptedAt}</span>}</div>
                            <p className="text-xs text-muted-foreground mt-0.5">{comment.aiSuggestion.summary}</p>
                          </div>
                        </div>
                        <MiniDiff diff={comment.aiSuggestion.diff} />
                        <div className="flex items-center gap-1.5 mt-2.5 text-[10px] text-muted-foreground font-mono"><Users className="h-3 w-3" /> {tx("Contribución de", "Contributed by")} {comment.author}</div>
                        {comment.aiSuggestion.status==="pending"&&(
                          <div className="flex gap-2 mt-3">
                            <Button size="sm" variant="outline" onClick={() => handleAcceptSuggestion(comment.id)} className="text-xs h-7 text-green-700 border-green-300 hover:bg-green-50 cursor-pointer"><CheckCircle2 className="h-3 w-3 mr-1" /> {tx("Aceptar PR", "Accept PR")}</Button>
                            <Button size="sm" variant="outline" onClick={() => handleRejectSuggestion(comment.id)} className="text-xs h-7 text-red-700 border-red-300 hover:bg-red-50 cursor-pointer"><XCircle className="h-3 w-3 mr-1" /> {tx("Rechazar", "Reject")}</Button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
                <div className="pt-4 border-t">
                  <div className="flex items-start gap-2 mb-2 text-xs text-muted-foreground"><Sparkles className="h-3.5 w-3.5 flex-shrink-0 mt-0.5" /><span>{tx("Si tu comentario sugiere un cambio, la IA generará una propuesta de modificación (PR).", "If your comment suggests a change, the AI will draft a proposed edit (PR).")}</span></div>
                  <textarea placeholder={tx("Añade tu perspectiva...", "Add your perspective...")} value={newComment} onChange={(e) => setNewComment(e.target.value)} className="w-full p-3 bg-white dark:bg-background border border-input rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring" rows={3} />
                  <div className="flex items-center justify-between mt-2">
                    {analyzingComment && <div className="flex items-center gap-1.5 text-xs text-primary"><Loader2 className="h-3 w-3 animate-spin" /> {tx("IA analizando...", "AI analysing...")}</div>}
                    <div className="ml-auto"><Button size="sm" onClick={handlePostComment} disabled={submittingComment||!newComment.trim()} className="cursor-pointer">{submittingComment ? tx("Publicando...", "Posting...") : tx("Publicar", "Post")}</Button></div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* ──── RIGHT SIDEBAR ──── */}
          <div className="space-y-4">
            {/* Binding seasonal ballot — renders only when a vote is open */}
            <BindingBallot proposalId={id} />

            {/* Quality */}
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-4 mb-3">
                  <QualityRing score={meta.qualityScore} />
                  <div><p className="font-heading font-semibold text-sm">{tx("Calidad legislativa", "Legislative quality")}</p><p className="text-[10px] text-muted-foreground font-mono">{meta.qualityScore >= 70 ? tx("Alta", "High") : meta.qualityScore >= 40 ? tx("Media", "Medium") : tx("Baja", "Low")} · {meta.qualityBreakdown.length} {tx("dimensiones", "dimensions")}</p></div>
                </div>
                <div className="space-y-2">
                  {meta.qualityBreakdown.map((d) => (
                    <div key={d.dimension}>
                      <div className="flex justify-between text-[10px] text-muted-foreground mb-0.5"><span>{d.dimension}</span><span className="font-mono">{d.score}</span></div>
                      <Progress value={d.score} className="h-1" />
                    </div>
                  ))}
                </div>
                <Separator className="my-3" />
                <div>
                  <div className="flex justify-between text-[10px] font-mono text-muted-foreground mb-1"><span>{tx("Compatibilidad constitucional", "Constitutional compatibility")}</span><span>{Math.round(meta.legalImpact.constitutionalCompatibility*100)}%</span></div>
                  <div className="w-full bg-muted rounded-full h-1.5"><div className={`h-1.5 rounded-full ${meta.legalImpact.constitutionalCompatibility>=0.7?"bg-green-500":meta.legalImpact.constitutionalCompatibility>=0.4?"bg-amber-500":"bg-red-500"}`} style={{width:`${meta.legalImpact.constitutionalCompatibility*100}%`}} /></div>
                </div>
              </CardContent>
            </Card>

            {/* Democratic legitimacy */}
            <Card>
              <CardContent className="p-4">
                <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5"><Megaphone className="h-3.5 w-3.5" /> {tx("Legitimidad democrática", "Democratic legitimacy")}</h3>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <div className="text-center p-2 rounded bg-muted/30"><p className="font-heading font-bold text-sm">{meta.democraticLegitimacy.totalSupports.toLocaleString(en ? "en-US" : "es-ES")}</p><p className="text-[9px] text-muted-foreground">{tx("Apoyos", "Supporters")}</p></div>
                  <div className="text-center p-2 rounded bg-muted/30"><p className="font-heading font-bold text-sm">{meta.democraticLegitimacy.totalContributors}</p><p className="text-[9px] text-muted-foreground">{tx("Contribuidores", "Contributors")}</p></div>
                  <div className="text-center p-2 rounded bg-muted/30"><p className="font-heading font-bold text-sm">{meta.democraticLegitimacy.deliberationScore}</p><p className="text-[9px] text-muted-foreground">{tx("Deliberación", "Deliberation")}</p></div>
                </div>
                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mb-1.5">{tx("Distribución geográfica", "Support by region")}</p>
                <div className="space-y-1">{meta.democraticLegitimacy.geographicDiversity.map((g) => {
                  const pct = (g.supports / meta.democraticLegitimacy.totalSupports) * 100
                  return (
                    <div key={g.ccaa} className="flex items-center gap-2 text-xs"><span className="w-20 truncate text-muted-foreground">{g.ccaa}</span><div className="flex-1 bg-muted rounded-full h-1.5"><div className="bg-primary h-1.5 rounded-full" style={{width:`${pct}%`}} /></div><span className="text-[10px] font-mono w-10 text-right text-muted-foreground">{pct.toFixed(0)}%</span></div>
                  )
                })}</div>
              </CardContent>
            </Card>

            {/* Expert reviews */}
            {meta.democraticLegitimacy.expertReviews.length > 0 && (
              <Card>
                <CardContent className="p-4">
                  <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3 flex items-center gap-1.5"><GraduationCap className="h-3.5 w-3.5" /> {tx("Revisión por expertos", "Expert review")}</h3>
                  <div className="space-y-3">{meta.democraticLegitimacy.expertReviews.map((r, i) => (
                    <div key={i} className="p-3 rounded-lg bg-muted/30 border border-border/50">
                      <div className="flex items-center gap-2 mb-1.5"><Avatar className="h-5 w-5"><AvatarFallback className="text-[9px] bg-primary/10 text-primary">{r.expert.charAt(0)}</AvatarFallback></Avatar><div><p className="text-xs font-medium">{r.expert}</p><p className="text-[10px] text-muted-foreground">{r.credential}</p></div></div>
                      <p className="text-xs text-muted-foreground leading-relaxed italic">&ldquo;{r.assessment}&rdquo;</p>
                      <p className="text-[10px] text-muted-foreground mt-1.5">{r.date}</p>
                    </div>
                  ))}</div>
                </CardContent>
              </Card>
            )}

            {/* Tags */}
            <Card>
              <CardContent className="p-4">
                <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2.5 flex items-center gap-1.5"><Tag className="h-3.5 w-3.5" /> {tx("Etiquetas", "Tags")}</h3>
                <div className="flex flex-wrap gap-1.5">{meta.labels.map((l) => <Badge key={l} variant="outline" className="text-xs">{l}</Badge>)}</div>
              </CardContent>
            </Card>

            {/* Support groups */}
            {meta.supportGroups.length > 0 && (
              <Card>
                <CardContent className="p-4">
                  <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2.5 flex items-center gap-1.5"><Users className="h-3.5 w-3.5" /> {tx("Grupos de apoyo", "Supporting groups")}</h3>
                  <div className="flex flex-wrap gap-1.5">{meta.supportGroups.map((g) => <Badge key={g} variant="secondary" className="text-xs">{g}</Badge>)}</div>
                </CardContent>
              </Card>
            )}

            {/* Contributors */}
            <Card>
              <CardContent className="p-4">
                <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2.5 flex items-center gap-1.5"><GitBranch className="h-3.5 w-3.5" /> {tx("Contribuciones", "Contributions")} ({meta.contributors.length})</h3>
                <div className="space-y-2">{meta.contributors.map((c, i) => (
                  <div key={i} className="flex items-center gap-2.5">
                    <Avatar className="h-5 w-5"><AvatarFallback className="text-[9px] bg-primary/10 text-primary">{c.name.charAt(0)}</AvatarFallback></Avatar>
                    <div className="flex-1 min-w-0"><p className="text-xs font-medium truncate">{c.name}</p><p className="text-[10px] text-muted-foreground">{c.date}</p></div>
                    <Badge variant="outline" className={`text-[10px] py-0 ${c.type==="autor"?"border-primary/30 text-primary":c.type==="experto"?"border-purple-300 text-purple-600":c.type==="revisor"?"border-blue-300 text-blue-600":c.type==="enmienda"?"border-green-300 text-green-600":"border-gray-300 text-gray-500"}`}>{en ? ({ autor: "author", revisor: "reviewer", experto: "expert", enmienda: "amendment", comentario: "comment" } as const)[c.type] : c.type}</Badge>
                  </div>
                ))}</div>
              </CardContent>
            </Card>

            {/* Export */}
            <Card>
              <CardContent className="p-4">
                <h3 className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-2.5 flex items-center gap-1.5"><Download className="h-3.5 w-3.5" /> {tx("Exportar como", "Export as")}</h3>
                <div className="grid grid-cols-2 gap-1.5">{meta.exportFormats.map((f) => (
                  <Button key={f} variant="outline" size="sm" className="text-[10px] h-7 justify-start cursor-pointer"><Download className="h-3 w-3 mr-1" />{f}</Button>
                ))}</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
