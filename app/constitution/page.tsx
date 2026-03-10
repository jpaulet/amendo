"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  BookOpen, Search, Clock, CheckCircle2, GitBranch, ChevronDown,
  ChevronRight, GitCommit, Plus, Minus, FileText, Scale, Shield,
  Users, Globe, Landmark, Building2, Eye, History,
} from "lucide-react"

// ─── Real Spanish Constitution structure with community amendments ────

type ArticleStatus = "original" | "amended" | "incorporated" | "proposed"

interface Amendment {
  id: string
  date: string
  season: string
  author: string
  votes: { favor: number; contra: number; abstention: number }
  summary: string
  diff: { type: "add" | "remove" | "context"; text: string }[]
}

interface Article {
  number: string
  title: string
  text: string
  status: ArticleStatus
  amendments: Amendment[]
  originalText?: string // Original text before amendments
}

interface Title {
  id: string
  title: string
  icon: typeof Shield
  description: string
  articles: Article[]
}

const constitutionData: Title[] = [
  {
    id: "titulo-preliminar",
    title: "Título Preliminar — Principios Generales",
    icon: Landmark,
    description: "Arts. 1-9 · Fundamentos del Estado, soberanía y organización territorial",
    articles: [
      {
        number: "Art. 1",
        title: "Estado social y democrático de Derecho",
        text: "1. España se constituye en un Estado social y democrático de Derecho, que propugna como valores superiores de su ordenamiento jurídico la libertad, la justicia, la igualdad y el pluralismo político.\n2. La soberanía nacional reside en el pueblo español, del que emanan los poderes del Estado.\n3. La forma política del Estado español es la Monarquía parlamentaria.",
        status: "original",
        amendments: [],
      },
      {
        number: "Art. 2",
        title: "Unidad nacional y autonomías",
        text: "La Constitución se fundamenta en la indisoluble unidad de la Nación española, patria común e indivisible de todos los españoles, y reconoce y garantiza el derecho a la autonomía de las nacionalidades y regiones que la integran y la solidaridad entre todas ellas.",
        status: "original",
        amendments: [],
      },
      {
        number: "Art. 3",
        title: "Lenguas oficiales",
        text: "1. El castellano es la lengua española oficial del Estado. Todos los españoles tienen el deber de conocerla y el derecho a usarla.\n2. Las demás lenguas españolas serán también oficiales en las respectivas Comunidades Autónomas de acuerdo con sus Estatutos.\n3. La riqueza de las distintas modalidades lingüísticas de España es un patrimonio cultural que será objeto de especial respeto y protección.",
        status: "original",
        amendments: [],
      },
      {
        number: "Art. 6",
        title: "Partidos políticos",
        text: "Los partidos políticos expresan el pluralismo político, concurren a la formación y manifestación de la voluntad popular y son instrumento fundamental para la participación política. Su creación y el ejercicio de su actividad son libres dentro del respeto a la Constitución y a la ley. Su estructura interna y funcionamiento deberán ser democráticos.",
        status: "amended",
        amendments: [
          {
            id: "amend-6-1",
            date: "2026-01-15",
            season: "Temporada 1, 2026",
            author: "Comunidad",
            votes: { favor: 28453, contra: 4122, abstention: 1203 },
            summary: "Añadir obligación de transparencia financiera total para partidos políticos",
            diff: [
              { type: "context", text: "Los partidos políticos expresan el pluralismo político, concurren a la formación y manifestación de la voluntad popular y son instrumento fundamental para la participación política." },
              { type: "context", text: "Su creación y el ejercicio de su actividad son libres dentro del respeto a la Constitución y a la ley." },
              { type: "context", text: "Su estructura interna y funcionamiento deberán ser democráticos." },
              { type: "add", text: "Los partidos políticos están obligados a la transparencia total de sus finanzas, publicando trimestralmente el detalle de ingresos, gastos y patrimonio en formato abierto y accesible." },
              { type: "add", text: "Cualquier ciudadano podrá auditar las cuentas de los partidos a través de las plataformas digitales habilitadas por el Estado." },
            ],
          },
        ],
        originalText: "Los partidos políticos expresan el pluralismo político, concurren a la formación y manifestación de la voluntad popular y son instrumento fundamental para la participación política. Su creación y el ejercicio de su actividad son libres dentro del respeto a la Constitución y a la ley. Su estructura interna y funcionamiento deberán ser democráticos.",
      },
    ],
  },
  {
    id: "titulo-i",
    title: "Título I — Derechos y Deberes Fundamentales",
    icon: Shield,
    description: "Arts. 10-55 · Derechos fundamentales, libertades públicas y principios rectores",
    articles: [
      {
        number: "Art. 10",
        title: "Dignidad de la persona",
        text: "1. La dignidad de la persona, los derechos inviolables que le son inherentes, el libre desarrollo de la personalidad, el respeto a la ley y a los derechos de los demás son fundamento del orden político y de la paz social.\n2. Las normas relativas a los derechos fundamentales y a las libertades que la Constitución reconoce se interpretarán de conformidad con la Declaración Universal de Derechos Humanos y los tratados y acuerdos internacionales sobre las mismas materias ratificados por España.",
        status: "original",
        amendments: [],
      },
      {
        number: "Art. 14",
        title: "Igualdad ante la ley",
        text: "Los españoles son iguales ante la ley, sin que pueda prevalecer discriminación alguna por razón de nacimiento, raza, sexo, religión, opinión o cualquier otra condición o circunstancia personal o social.",
        status: "original",
        amendments: [],
      },
      {
        number: "Art. 15",
        title: "Derecho a la vida",
        text: "Todos tienen derecho a la vida y a la integridad física y moral, sin que, en ningún caso, puedan ser sometidos a tortura ni a penas o tratos inhumanos o degradantes. Queda abolida la pena de muerte, salvo lo que puedan disponer las leyes penales militares para tiempos de guerra.",
        status: "amended",
        amendments: [
          {
            id: "amend-15-1",
            date: "2025-09-20",
            season: "Temporada 3, 2025",
            author: "Comunidad",
            votes: { favor: 42187, contra: 3891, abstention: 987 },
            summary: "Abolición total de la pena de muerte sin excepciones",
            diff: [
              { type: "context", text: "Todos tienen derecho a la vida y a la integridad física y moral, sin que, en ningún caso, puedan ser sometidos a tortura ni a penas o tratos inhumanos o degradantes." },
              { type: "remove", text: "Queda abolida la pena de muerte, salvo lo que puedan disponer las leyes penales militares para tiempos de guerra." },
              { type: "add", text: "Queda abolida la pena de muerte en todos los supuestos, sin excepción." },
            ],
          },
        ],
        originalText: "Todos tienen derecho a la vida y a la integridad física y moral, sin que, en ningún caso, puedan ser sometidos a tortura ni a penas o tratos inhumanos o degradantes. Queda abolida la pena de muerte, salvo lo que puedan disponer las leyes penales militares para tiempos de guerra.",
      },
      {
        number: "Art. 18",
        title: "Derecho a la intimidad y derechos digitales",
        text: "1. Se garantiza el derecho al honor, a la intimidad personal y familiar y a la propia imagen.\n2. El domicilio es inviolable. Ninguna entrada o registro podrá hacerse en él sin consentimiento del titular o resolución judicial, salvo en caso de flagrante delito.\n3. Se garantiza el secreto de las comunicaciones y, en especial, de las postales, telegráficas y telefónicas, salvo resolución judicial.\n4. La ley limitará el uso de la informática para garantizar el honor y la intimidad personal y familiar de los ciudadanos y el pleno ejercicio de sus derechos.",
        status: "amended",
        amendments: [
          {
            id: "amend-18-1",
            date: "2026-01-15",
            season: "Temporada 1, 2026",
            author: "Comunidad",
            votes: { favor: 38921, contra: 5443, abstention: 2102 },
            summary: "Incorporación de derechos digitales fundamentales y protección contra vigilancia masiva",
            diff: [
              { type: "context", text: "3. Se garantiza el secreto de las comunicaciones y, en especial, de las postales, telegráficas y telefónicas, salvo resolución judicial." },
              { type: "remove", text: "4. La ley limitará el uso de la informática para garantizar el honor y la intimidad personal y familiar de los ciudadanos y el pleno ejercicio de sus derechos." },
              { type: "add", text: "4. Todo ciudadano tiene derecho a la protección de sus datos personales, a conocer qué información se recopila sobre su persona, y a solicitar su rectificación o eliminación." },
              { type: "add", text: "5. Se prohíbe la vigilancia masiva indiscriminada. Cualquier interceptación de comunicaciones digitales requerirá autorización judicial individualizada y motivada." },
              { type: "add", text: "6. Se garantiza el derecho al acceso a internet como servicio esencial. Los poderes públicos promoverán las condiciones para eliminar la brecha digital." },
              { type: "add", text: "7. Los sistemas de inteligencia artificial empleados por los poderes públicos para la toma de decisiones que afecten a derechos fundamentales deberán ser transparentes, explicables y sujetos a supervisión humana." },
            ],
          },
        ],
        originalText: "1. Se garantiza el derecho al honor, a la intimidad personal y familiar y a la propia imagen.\n2. El domicilio es inviolable. Ninguna entrada o registro podrá hacerse en él sin consentimiento del titular o resolución judicial, salvo en caso de flagrante delito.\n3. Se garantiza el secreto de las comunicaciones y, en especial, de las postales, telegráficas y telefónicas, salvo resolución judicial.\n4. La ley limitará el uso de la informática para garantizar el honor y la intimidad personal y familiar de los ciudadanos y el pleno ejercicio de sus derechos.",
      },
      {
        number: "Art. 23",
        title: "Derecho de participación",
        text: "1. Los ciudadanos tienen el derecho a participar en los asuntos públicos, directamente o por medio de representantes, libremente elegidos en elecciones periódicas por sufragio universal.\n2. Asimismo, tienen derecho a acceder en condiciones de igualdad a las funciones y cargos públicos, con los requisitos que señalen las leyes.",
        status: "amended",
        amendments: [
          {
            id: "amend-23-1",
            date: "2025-09-20",
            season: "Temporada 3, 2025",
            author: "Comunidad",
            votes: { favor: 35612, contra: 8934, abstention: 3201 },
            summary: "Consagrar la participación legislativa directa digital como derecho fundamental",
            diff: [
              { type: "context", text: "1. Los ciudadanos tienen el derecho a participar en los asuntos públicos, directamente o por medio de representantes, libremente elegidos en elecciones periódicas por sufragio universal." },
              { type: "context", text: "2. Asimismo, tienen derecho a acceder en condiciones de igualdad a las funciones y cargos públicos, con los requisitos que señalen las leyes." },
              { type: "add", text: "3. Se reconoce el derecho de los ciudadanos a proponer, debatir y votar iniciativas legislativas a través de plataformas digitales verificadas, en los términos que establezca una ley orgánica." },
              { type: "add", text: "4. La participación digital tendrá carácter vinculante cuando alcance los umbrales de participación establecidos por ley. Cada persona tendrá un único voto de igual valor, verificable y anónimo." },
            ],
          },
        ],
        originalText: "1. Los ciudadanos tienen el derecho a participar en los asuntos públicos, directamente o por medio de representantes, libremente elegidos en elecciones periódicas por sufragio universal.\n2. Asimismo, tienen derecho a acceder en condiciones de igualdad a las funciones y cargos públicos, con los requisitos que señalen las leyes.",
      },
      {
        number: "Art. 27",
        title: "Derecho a la educación",
        text: "1. Todos tienen el derecho a la educación. Se reconoce la libertad de enseñanza.\n2. La educación tendrá por objeto el pleno desarrollo de la personalidad humana en el respeto a los principios democráticos de convivencia y a los derechos y libertades fundamentales.\n3. Los poderes públicos garantizan el derecho que asiste a los padres para que sus hijos reciban la formación religiosa y moral que esté de acuerdo con sus propias convicciones.",
        status: "original",
        amendments: [],
      },
      {
        number: "Art. 35",
        title: "Derecho al trabajo",
        text: "1. Todos los españoles tienen el deber de trabajar y el derecho al trabajo, a la libre elección de profesión u oficio, a la promoción a través del trabajo y a una remuneración suficiente para satisfacer sus necesidades y las de su familia, sin que en ningún caso pueda hacerse discriminación por razón de sexo.\n2. La ley regulará un estatuto de los trabajadores.",
        status: "amended",
        amendments: [
          {
            id: "amend-35-1",
            date: "2026-01-15",
            season: "Temporada 1, 2026",
            author: "Comunidad",
            votes: { favor: 31204, contra: 12455, abstention: 4102 },
            summary: "Limitar jornada laboral máxima a 32 horas semanales y reconocer derecho a la desconexión digital",
            diff: [
              { type: "context", text: "1. Todos los españoles tienen el deber de trabajar y el derecho al trabajo, a la libre elección de profesión u oficio, a la promoción a través del trabajo y a una remuneración suficiente para satisfacer sus necesidades y las de su familia, sin que en ningún caso pueda hacerse discriminación por razón de sexo." },
              { type: "context", text: "2. La ley regulará un estatuto de los trabajadores." },
              { type: "add", text: "3. La jornada laboral máxima ordinaria no podrá exceder de treinta y dos horas semanales. Se garantiza el derecho al descanso y a la conciliación de la vida laboral y familiar." },
              { type: "add", text: "4. Se reconoce el derecho a la desconexión digital fuera del horario laboral. Los empleadores no podrán exigir disponibilidad fuera de la jornada establecida, salvo en los supuestos previstos por ley." },
            ],
          },
        ],
        originalText: "1. Todos los españoles tienen el deber de trabajar y el derecho al trabajo, a la libre elección de profesión u oficio, a la promoción a través del trabajo y a una remuneración suficiente para satisfacer sus necesidades y las de su familia, sin que en ningún caso pueda hacerse discriminación por razón de sexo.\n2. La ley regulará un estatuto de los trabajadores.",
      },
    ],
  },
  {
    id: "titulo-iii",
    title: "Título III — De las Cortes Generales",
    icon: Building2,
    description: "Arts. 66-96 · Composición, funcionamiento y potestad legislativa",
    articles: [
      {
        number: "Art. 66",
        title: "Cortes Generales",
        text: "1. Las Cortes Generales representan al pueblo español y están formadas por el Congreso de los Diputados y el Senado.\n2. Las Cortes Generales ejercen la potestad legislativa del Estado, aprueban sus Presupuestos, controlan la acción del Gobierno y tienen las demás competencias que les atribuya la Constitución.",
        status: "original",
        amendments: [],
      },
      {
        number: "Art. 87",
        title: "Iniciativa legislativa",
        text: "1. La iniciativa legislativa corresponde al Gobierno, al Congreso y al Senado, de acuerdo con la Constitución y los Reglamentos de las Cámaras.\n2. Las Asambleas de las Comunidades Autónomas podrán solicitar del Gobierno la adopción de un proyecto de ley.\n3. Una ley orgánica regulará las formas de ejercicio y requisitos de la iniciativa legislativa popular.",
        status: "amended",
        amendments: [
          {
            id: "amend-87-1",
            date: "2025-05-20",
            season: "Temporada 2, 2025",
            author: "Comunidad",
            votes: { favor: 41023, contra: 6721, abstention: 2104 },
            summary: "Reducir los requisitos de la Iniciativa Legislativa Popular y establecer plazos obligatorios de tramitación",
            diff: [
              { type: "context", text: "1. La iniciativa legislativa corresponde al Gobierno, al Congreso y al Senado, de acuerdo con la Constitución y los Reglamentos de las Cámaras." },
              { type: "context", text: "2. Las Asambleas de las Comunidades Autónomas podrán solicitar del Gobierno la adopción de un proyecto de ley." },
              { type: "remove", text: "3. Una ley orgánica regulará las formas de ejercicio y requisitos de la iniciativa legislativa popular." },
              { type: "add", text: "3. Una ley orgánica regulará las formas de ejercicio y requisitos de la iniciativa legislativa popular. El umbral de firmas no podrá superar las 250.000." },
              { type: "add", text: "4. Las Cortes Generales deberán debatir y votar toda iniciativa legislativa popular admitida a trámite en un plazo máximo de seis meses desde su presentación." },
              { type: "add", text: "5. Se reconocen las plataformas digitales verificadas como canal válido para la recogida de firmas y la participación en procesos de iniciativa legislativa popular." },
            ],
          },
        ],
        originalText: "1. La iniciativa legislativa corresponde al Gobierno, al Congreso y al Senado, de acuerdo con la Constitución y los Reglamentos de las Cámaras.\n2. Las Asambleas de las Comunidades Autónomas podrán solicitar del Gobierno la adopción de un proyecto de ley.\n3. Una ley orgánica regulará las formas de ejercicio y requisitos de la iniciativa legislativa popular.",
      },
    ],
  },
  {
    id: "titulo-iv-nuevo",
    title: "Título IV bis — Derechos Ambientales (incorporado)",
    icon: Globe,
    description: "Nuevo título incorporado por la comunidad · Temporada 1, 2026",
    articles: [
      {
        number: "Art. 45 bis",
        title: "Derecho a un medio ambiente sano",
        text: "1. Toda persona tiene derecho a vivir en un medio ambiente limpio, sano y sostenible. Los poderes públicos tienen el deber constitucional de proteger el medio ambiente para las generaciones presentes y futuras.\n2. Se reconocen derechos propios a los ecosistemas naturales del territorio español. Los ríos, bosques, costas y demás ecosistemas son sujetos de derecho a su preservación, mantenimiento y restauración.\n3. El Estado adoptará objetivos climáticos vinculantes, revisables cada cinco años, compatibles con los acuerdos internacionales. El incumplimiento injustificado de estos objetivos será fiscalizable por el Tribunal Constitucional.",
        status: "incorporated",
        amendments: [
          {
            id: "amend-45bis-1",
            date: "2026-01-15",
            season: "Temporada 1, 2026",
            author: "Comunidad",
            votes: { favor: 39102, contra: 7834, abstention: 2901 },
            summary: "Nuevo artículo que consagra los derechos ambientales y climáticos como derechos fundamentales",
            diff: [
              { type: "add", text: "Art. 45 bis. Derecho a un medio ambiente sano" },
              { type: "add", text: "1. Toda persona tiene derecho a vivir en un medio ambiente limpio, sano y sostenible. Los poderes públicos tienen el deber constitucional de proteger el medio ambiente para las generaciones presentes y futuras." },
              { type: "add", text: "2. Se reconocen derechos propios a los ecosistemas naturales del territorio español. Los ríos, bosques, costas y demás ecosistemas son sujetos de derecho a su preservación, mantenimiento y restauración." },
              { type: "add", text: "3. El Estado adoptará objetivos climáticos vinculantes, revisables cada cinco años, compatibles con los acuerdos internacionales. El incumplimiento injustificado de estos objetivos será fiscalizable por el Tribunal Constitucional." },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "titulo-viii",
    title: "Título VIII — Organización Territorial del Estado",
    icon: Building2,
    description: "Arts. 137-158 · Comunidades Autónomas, competencias y financiación",
    articles: [
      {
        number: "Art. 137",
        title: "Organización territorial",
        text: "El Estado se organiza territorialmente en municipios, en provincias y en las Comunidades Autónomas que se constituyan. Todas estas entidades gozan de autonomía para la gestión de sus respectivos intereses.",
        status: "original",
        amendments: [],
      },
      {
        number: "Art. 148",
        title: "Competencias de las Comunidades Autónomas",
        text: "1. Las Comunidades Autónomas podrán asumir competencias en las siguientes materias:\n— Organización de sus instituciones de autogobierno.\n— Las alteraciones de los términos municipales comprendidos en su territorio.\n— Ordenación del territorio, urbanismo y vivienda.\n— Obras públicas de interés de la Comunidad Autónoma en su propio territorio.\n— Agricultura y ganadería, de acuerdo con la ordenación general de la economía.\n— Montes y aprovechamientos forestales.\n— Gestión en materia de protección del medio ambiente.\n— Sanidad e higiene.\n— Cultura y promoción de la enseñanza de la lengua de la Comunidad Autónoma.",
        status: "original",
        amendments: [],
      },
    ],
  },
]

// ─── Stats ────────────────────────────────────

const totalArticles = constitutionData.reduce((sum, t) => sum + t.articles.length, 0)
const totalAmendments = constitutionData.reduce(
  (sum, t) => sum + t.articles.reduce((s, a) => s + a.amendments.length, 0), 0
)
const incorporatedArticles = constitutionData.reduce(
  (sum, t) => sum + t.articles.filter((a) => a.status === "incorporated").length, 0
)

// ─── Diff Component ──────────────────────────

function DiffView({ diff }: { diff: Amendment["diff"] }) {
  return (
    <div className="font-mono text-xs leading-relaxed rounded-lg overflow-hidden border border-border bg-gray-950 dark:bg-gray-950">
      {/* Diff header */}
      <div className="px-4 py-2 bg-gray-900 border-b border-gray-800 text-gray-400 flex items-center gap-2">
        <GitCommit className="h-3.5 w-3.5" />
        <span>Cambios propuestos</span>
      </div>
      <div className="p-3 space-y-0">
        {diff.map((line, i) => (
          <div
            key={i}
            className={`px-3 py-1 rounded-sm ${
              line.type === "add"
                ? "bg-green-950/60 text-green-300 border-l-2 border-green-500"
                : line.type === "remove"
                ? "bg-red-950/60 text-red-300 border-l-2 border-red-500 line-through decoration-red-500/40"
                : "text-gray-400 border-l-2 border-gray-700"
            }`}
          >
            <span className="select-none mr-2 opacity-60">
              {line.type === "add" ? "+" : line.type === "remove" ? "−" : " "}
            </span>
            {line.text}
          </div>
        ))}
      </div>
      {/* Diff stats */}
      <div className="px-4 py-2 bg-gray-900 border-t border-gray-800 text-gray-500 text-[10px] flex items-center gap-3">
        <span className="text-green-400">+{diff.filter((d) => d.type === "add").length} líneas añadidas</span>
        <span className="text-red-400">−{diff.filter((d) => d.type === "remove").length} líneas eliminadas</span>
      </div>
    </div>
  )
}

// ─── Amendment Card ──────────────────────────

function AmendmentCard({ amendment }: { amendment: Amendment }) {
  const [showDiff, setShowDiff] = useState(false)
  const total = amendment.votes.favor + amendment.votes.contra + amendment.votes.abstention
  const favorPct = total > 0 ? (amendment.votes.favor / total) * 100 : 0

  return (
    <div className="mt-4 border border-border rounded-xl bg-card overflow-hidden">
      {/* Amendment header */}
      <div className="px-4 py-3 bg-muted/30 border-b border-border flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <GitBranch className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
          <div className="min-w-0">
            <p className="text-sm font-medium leading-tight">{amendment.summary}</p>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="text-[10px] font-mono text-muted-foreground">{amendment.season}</span>
              <span className="text-border">·</span>
              <span className="text-[10px] font-mono text-muted-foreground">{amendment.author}</span>
            </div>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowDiff(!showDiff)}
          className="text-xs cursor-pointer shrink-0"
        >
          {showDiff ? <ChevronDown className="h-3 w-3 mr-1" /> : <Eye className="h-3 w-3 mr-1" />}
          {showDiff ? "Ocultar diff" : "Ver diff"}
        </Button>
      </div>

      {/* Vote results */}
      <div className="px-4 py-2.5 flex items-center gap-4">
        <div className="flex-1">
          <div className="flex justify-between text-[10px] font-mono text-muted-foreground mb-1">
            <span className="text-green-600 dark:text-green-400">A favor: {amendment.votes.favor.toLocaleString()}</span>
            <span className="text-red-600 dark:text-red-400">En contra: {amendment.votes.contra.toLocaleString()}</span>
          </div>
          <div className="w-full bg-muted rounded-full h-2 flex overflow-hidden">
            <div className="bg-green-500 h-full" style={{ width: `${favorPct}%` }} />
            <div className="bg-red-500 h-full" style={{ width: `${100 - favorPct - (amendment.votes.abstention / total) * 100}%` }} />
            <div className="bg-gray-400 h-full" style={{ width: `${(amendment.votes.abstention / total) * 100}%` }} />
          </div>
          <div className="text-[10px] font-mono text-muted-foreground mt-1 text-right">
            {favorPct.toFixed(1)}% aprobación · {total.toLocaleString()} votos totales
          </div>
        </div>
      </div>

      {/* Diff */}
      {showDiff && (
        <div className="px-4 pb-4">
          <DiffView diff={amendment.diff} />
        </div>
      )}
    </div>
  )
}

// ─── Main Page ──────────────────────────────

export default function ConstitutionPage() {
  const [expandedTitles, setExpandedTitles] = useState<string[]>(["titulo-preliminar"])
  const [expandedArticles, setExpandedArticles] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<ArticleStatus | "all">("all")

  const toggleTitle = (id: string) => {
    setExpandedTitles((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    )
  }

  const toggleArticle = (num: string) => {
    setExpandedArticles((prev) =>
      prev.includes(num) ? prev.filter((a) => a !== num) : [...prev, num]
    )
  }

  const statusConfig: Record<ArticleStatus, { label: string; class: string; icon: typeof CheckCircle2 }> = {
    original: { label: "Original 1978", class: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700", icon: FileText },
    amended: { label: "Enmendado", class: "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800/30", icon: GitBranch },
    incorporated: { label: "Incorporado", class: "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300 border-green-200 dark:border-green-800/30", icon: Plus },
    proposed: { label: "Propuesto", class: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800/30", icon: Clock },
  }

  const filteredTitles = constitutionData.map((title) => ({
    ...title,
    articles: title.articles.filter((a) => {
      const matchesSearch = !searchQuery ||
        a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.number.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = filterStatus === "all" || a.status === filterStatus
      return matchesSearch && matchesStatus
    }),
  })).filter((t) => t.articles.length > 0)

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-5xl">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-14 h-14 rounded-xl bg-foreground flex items-center justify-center flex-shrink-0">
              <BookOpen className="h-7 w-7 text-background" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1">WikiConstitución</p>
              <h1 className="font-heading text-3xl md:text-4xl font-bold">Constitución Española</h1>
              <p className="text-muted-foreground mt-1">
                Documento vivo, versionado y mantenido por la comunidad. Cada enmienda tiene historial de cambios completo.
              </p>
            </div>
          </div>

          {/* Stats bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            {[
              { icon: FileText, label: "Artículos", value: totalArticles.toString() },
              { icon: GitBranch, label: "Enmiendas aprobadas", value: totalAmendments.toString() },
              { icon: Plus, label: "Artículos incorporados", value: incorporatedArticles.toString() },
              { icon: History, label: "Última actualización", value: "T1, 2026" },
            ].map((stat) => (
              <div key={stat.label} className="flex items-center gap-3 p-3 rounded-xl border border-border bg-card">
                <stat.icon className="h-4 w-4 text-muted-foreground icon-mono" />
                <div>
                  <div className="font-heading font-bold text-lg leading-none">{stat.value}</div>
                  <div className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider mt-0.5">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Legal hierarchy info */}
        <Card className="mb-8 border border-primary/10">
          <CardContent className="p-5">
            <div className="flex items-start gap-3">
              <Scale className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-heading font-semibold text-sm mb-2">Jerarquía normativa española</h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    "DUDH y Tratados",
                    "Derecho UE",
                    "Constitución 1978",
                    "Leyes Orgánicas",
                    "Leyes Ordinarias",
                    "Estatutos de Autonomía",
                    "Leyes Autonómicas",
                    "Reglamentos",
                    "Ordenanzas Municipales",
                  ].map((level, i) => (
                    <div key={level} className="flex items-center gap-1">
                      <Badge variant={i === 2 ? "default" : "outline"} className="text-[10px] font-mono">
                        {level}
                      </Badge>
                      {i < 8 && <ChevronRight className="h-3 w-3 text-muted-foreground" />}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Search + filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar artículos, derechos, enmiendas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-background border border-input rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {(["all", "original", "amended", "incorporated"] as const).map((status) => (
              <Button
                key={status}
                variant={filterStatus === status ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterStatus(status)}
                className="text-xs cursor-pointer"
              >
                {status === "all" ? "Todos" : statusConfig[status].label}
              </Button>
            ))}
          </div>
        </div>

        {/* Titles & Articles */}
        <div className="space-y-4">
          {filteredTitles.map((title) => {
            const TitleIcon = title.icon
            return (
              <Card key={title.id} className="overflow-hidden">
                <button
                  onClick={() => toggleTitle(title.id)}
                  className="w-full px-6 py-4 flex items-center gap-4 hover:bg-muted/50 transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg bg-foreground flex items-center justify-center flex-shrink-0">
                    <TitleIcon className="h-4 w-4 text-background" />
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <h2 className="font-heading font-semibold text-base md:text-lg leading-tight">{title.title}</h2>
                    <p className="text-xs text-muted-foreground font-mono mt-0.5">{title.description}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge variant="outline" className="text-[10px] font-mono">
                      {title.articles.length} art.
                    </Badge>
                    {expandedTitles.includes(title.id) ? (
                      <ChevronDown className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                </button>

                {expandedTitles.includes(title.id) && (
                  <CardContent className="pt-0 pb-6 px-6 space-y-4">
                    {title.articles.map((article) => {
                      const statusCfg = statusConfig[article.status]
                      const StatusIcon = statusCfg.icon
                      const isExpanded = expandedArticles.includes(article.number)

                      return (
                        <div key={article.number} className="rounded-xl border border-border overflow-hidden">
                          {/* Article header */}
                          <button
                            onClick={() => toggleArticle(article.number)}
                            className="w-full px-5 py-3.5 flex items-start gap-3 hover:bg-muted/30 transition-colors cursor-pointer"
                          >
                            <Badge variant="outline" className="text-xs font-mono flex-shrink-0 mt-0.5">
                              {article.number}
                            </Badge>
                            <div className="flex-1 text-left min-w-0">
                              <h3 className="font-heading font-semibold text-sm">{article.title}</h3>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <Badge className={`text-[10px] border ${statusCfg.class}`}>
                                <StatusIcon className="h-3 w-3 mr-1" />
                                {statusCfg.label}
                              </Badge>
                              {article.amendments.length > 0 && (
                                <Badge variant="outline" className="text-[10px] font-mono">
                                  {article.amendments.length} enmienda{article.amendments.length > 1 ? "s" : ""}
                                </Badge>
                              )}
                              {isExpanded ? (
                                <ChevronDown className="h-4 w-4 text-muted-foreground" />
                              ) : (
                                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                              )}
                            </div>
                          </button>

                          {/* Article body */}
                          {isExpanded && (
                            <div className="px-5 pb-5 border-t border-border/50">
                              {/* Current text */}
                              <div className="mt-4 p-4 bg-muted/20 rounded-lg border-l-4 border-primary">
                                <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest mb-2">Texto vigente</p>
                                <div className="text-sm leading-relaxed whitespace-pre-line">{article.text}</div>
                              </div>

                              {/* Amendments */}
                              {article.amendments.map((amendment) => (
                                <AmendmentCard key={amendment.id} amendment={amendment} />
                              ))}

                              {article.amendments.length === 0 && (
                                <div className="mt-4 text-center py-4 text-xs text-muted-foreground font-mono">
                                  Sin enmiendas · Texto original de 1978
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </CardContent>
                )}
              </Card>
            )
          })}

          {filteredTitles.length === 0 && (
            <div className="text-center py-16">
              <Search className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-heading text-lg font-semibold mb-2">No se encontraron artículos</h3>
              <p className="text-muted-foreground text-sm">Intenta ajustar la búsqueda o los filtros.</p>
            </div>
          )}
        </div>

        {/* How amendments work */}
        <Card className="mt-12 border border-primary/10">
          <CardContent className="p-6">
            <h3 className="font-heading font-bold text-lg mb-4 flex items-center gap-2">
              <GitBranch className="h-5 w-5 text-primary" />
              Cómo funcionan las enmiendas
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  step: "01",
                  title: "Propuesta ciudadana",
                  desc: "Cualquier ciudadano puede proponer una enmienda. La IA ayuda a redactar el texto legal. Se necesitan 5.000+ apoyos para pasar a votación.",
                },
                {
                  step: "02",
                  title: "Debate y votación",
                  desc: "La comunidad debate durante el ciclo estacional (4 meses). Cada persona tiene un voto. Se necesita mayoría simple para aprobar.",
                },
                {
                  step: "03",
                  title: "Incorporación con diff",
                  desc: "Las enmiendas aprobadas se incorporan al texto constitucional. Cada cambio queda registrado con historial completo tipo Git: +++ líneas añadidas, --- líneas eliminadas.",
                },
              ].map((item) => (
                <div key={item.step}>
                  <div className="w-8 h-8 rounded-lg bg-foreground flex items-center justify-center mb-3">
                    <span className="font-mono text-[10px] font-bold text-background">{item.step}</span>
                  </div>
                  <h4 className="font-heading font-semibold text-sm mb-1">{item.title}</h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
