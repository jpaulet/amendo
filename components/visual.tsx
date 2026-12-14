"use client"

import { VISUALS, type VisualName } from "@/lib/visuals.generated"
import { useI18n } from "@/lib/i18n/provider"

// English labels for the text inside the illustrations. The SVGs are authored
// in Spanish; swapping text nodes keeps one set of artwork for both locales.
const EN: [string, string][] = [
  ["Propón: una idea con tus palabras se convierte en una propuesta estructurada", "Propose: an idea in your own words becomes a structured proposal"],
  ["A quién beneficia", "Who benefits"],
  ["Problema", "Problem"],
  ["Propuesta", "Proposal"],
  ["Debate: argumentos a favor y en contra mejoran la propuesta", "Debate: arguments for and against improve the proposal"],
  [">enmienda<", ">amendment<"],
  ["A favor", "For"],
  ["En contra", "Against"],
  ["156 aportaciones", "156 contributions"],
  ["Vota: una persona, un voto, verificable", "Vote: one person, one vote, verifiable"],
  ["¿Apruebas la v3?", "Do you approve v3?"],
  [">Sí<", ">Yes<"],
  ["Voto secreto, recuento público", "Secret ballot, public count"],
  ["Cada voto, verificable", "Every vote verifiable"],
  ["Consulta: cada versión, debate y resultado queda registrado", "Review: every version, debate and result is on record"],
  [">aprobada<", ">approved<"],
  ["La Constitución como historial de versiones: reformas reales y propuestas de la comunidad", "The Constitution as a version history: real reforms and community proposals"],
  ["Texto original", "Original text"],
  ["Constitución Española, reformas aprobadas", "Spanish Constitution, approved reforms"],
  ["Votada", "Voted"],
  ["propuesta/privacidad-digital", "proposal/digital-privacy"],
  ["propuesta/renta-basica, en debate", "proposal/basic-income, in debate"],
  ["Art. 49, reforma de 2024", "Art. 49, 2024 reform"],
  ["… a los disminuidos físicos, sensoriales y psíquicos …", "… the physically, sensorially and mentally handicapped …"],
  ["… las personas con discapacidad …", "… persons with disabilities …"],
  ["Quién lo propuso, por qué y con qué votos: todo queda vinculado a la versión.", "Who proposed it, why and with what votes: all linked to the version."],
  ["De una señal a una ley: los apoyos convierten ideas en propuestas", "From a signal to a law: support turns ideas into proposals"],
  [">Señal<", ">Signal<"],
  ["1 persona", "1 person"],
  ["50+ apoyos", "50+ supporters"],
  ["500+ apoyos", "500+ supporters"],
  [">Ley<", ">Law<"],
  ["Votada y publicada", "Voted and published"],
  [">Abierta<", ">Open<"],
  [">Transparente<", ">Transparent<"],
  [">Participativa<", ">Participatory<"],
  [">Verificable<", ">Verifiable<"],
]

function toEnglish(svg: string): string {
  return EN.reduce((s, [es, en]) => s.split(es).join(en), svg)
}

/**
 * One of the brand illustrations (public/img/democracy-visuals/svg), inlined
 * so it follows the site's light/dark toggle. The SVG carries its own
 * <title>, so it is announced as an image.
 */
export function Visual({ name, className = "" }: { name: VisualName; className?: string }) {
  const { locale } = useI18n()
  const svg = locale === "en" ? toEnglish(VISUALS[name]) : VISUALS[name]
  return <div className={className} dangerouslySetInnerHTML={{ __html: svg }} />
}
