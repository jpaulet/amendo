export type Locale = "es" | "en" | "ca" | "gl" | "eu"

export const defaultLocale: Locale = "es"
export const locales: Locale[] = ["es", "en", "ca", "gl", "eu"]

export const localeNames: Record<Locale, string> = {
  es: "Castellano",
  en: "English",
  ca: "Català",
  gl: "Galego",
  eu: "Euskara",
}

type TranslationKeys = {
  // Navigation
  "nav.home": string
  "nav.proposals": string
  "nav.categories": string
  "nav.constitution": string
  "nav.dashboard": string
  "nav.about": string
  "nav.howItWorks": string
  "nav.faq": string
  "nav.signIn": string
  "nav.participate": string
  "nav.platform": string
  "nav.learn": string

  // Hero
  "hero.badge": string
  "hero.title1": string
  "hero.title2": string
  "hero.subtitle": string
  "hero.ctaPrimary": string
  "hero.ctaSecondary": string

  // Common
  "common.proposals": string
  "common.votes": string
  "common.comments": string
  "common.trending": string
  "common.active": string
  "common.viewAll": string
  "common.search": string
  "common.submit": string
  "common.cancel": string

  // AI Editor
  "ai.title": string
  "ai.subtitle": string
  "ai.placeholder": string
  "ai.generate": string
  "ai.generating": string
  "ai.submitVote": string

  // Jurisdiction
  "jurisdiction.local": string
  "jurisdiction.regional": string
  "jurisdiction.autonomica": string
  "jurisdiction.nacional": string
  "jurisdiction.label": string

  // Footer
  "footer.tagline": string
  "footer.copyright": string
}

const translations: Record<Locale, TranslationKeys> = {
  es: {
    "nav.home": "Inicio",
    "nav.proposals": "Propuestas",
    "nav.categories": "Categorías",
    "nav.constitution": "Constitución",
    "nav.dashboard": "Panel",
    "nav.about": "Sobre nosotros",
    "nav.howItWorks": "Cómo funciona",
    "nav.faq": "FAQ",
    "nav.signIn": "Iniciar sesión",
    "nav.participate": "Participar",
    "nav.platform": "Plataforma",
    "nav.learn": "Aprender",
    "hero.badge": "Votación digital segura con plenas garantías legales",
    "hero.title1": "Reescribe las reglas.",
    "hero.title2": "Juntos.",
    "hero.subtitle": "La plataforma de código abierto para la democracia participativa en España. Transforma tus ideas en propuestas legislativas usando IA y vota con seguridad verificada por blockchain.",
    "hero.ctaPrimary": "Participar",
    "hero.ctaSecondary": "Cómo funciona",
    "common.proposals": "Propuestas",
    "common.votes": "Votos",
    "common.comments": "Comentarios",
    "common.trending": "Tendencia",
    "common.active": "Activo",
    "common.viewAll": "Ver todo",
    "common.search": "Buscar",
    "common.submit": "Enviar",
    "common.cancel": "Cancelar",
    "ai.title": "Creador de Propuestas Legislativas con IA",
    "ai.subtitle": "Transforma tus ideas en lenguaje legislativo. Escribe en palabras sencillas.",
    "ai.placeholder": "Ejemplo: 'Todo el mundo debería tener derecho a acceso a internet de alta velocidad'",
    "ai.generate": "Generar propuesta",
    "ai.generating": "Generando...",
    "ai.submitVote": "Enviar a votación comunitaria",
    "jurisdiction.local": "Local (Municipio)",
    "jurisdiction.regional": "Regional (Provincia)",
    "jurisdiction.autonomica": "Comunidad Autónoma",
    "jurisdiction.nacional": "Nacional (España)",
    "jurisdiction.label": "Ámbito legislativo",
    "footer.tagline": "GitHub para las leyes. Wikipedia para la democracia. Una plataforma de código abierto para la innovación democrática.",
    "footer.copyright": "Amendo. Plataforma de código abierto para la innovación democrática.",
  },
  en: {
    "nav.home": "Home",
    "nav.proposals": "Proposals",
    "nav.categories": "Topics",
    "nav.constitution": "Constitution",
    "nav.dashboard": "Dashboard",
    "nav.about": "About",
    "nav.howItWorks": "How it works",
    "nav.faq": "FAQ",
    "nav.signIn": "Sign in",
    "nav.participate": "Join",
    "nav.platform": "Platform",
    "nav.learn": "Learn",
    "hero.badge": "Secure digital voting with full legal guarantees",
    "hero.title1": "Rewrite the rules.",
    "hero.title2": "Together.",
    "hero.subtitle": "The open-source platform for participatory democracy. Turn your ideas into legislative proposals with AI and vote with verifiable security.",
    "hero.ctaPrimary": "Join",
    "hero.ctaSecondary": "How it works",
    "common.proposals": "Proposals",
    "common.votes": "Votes",
    "common.comments": "Comments",
    "common.trending": "Trending",
    "common.active": "Active",
    "common.viewAll": "View all",
    "common.search": "Search",
    "common.submit": "Submit",
    "common.cancel": "Cancel",
    "ai.title": "AI Legislative Proposal Builder",
    "ai.subtitle": "Turn your ideas into legislative language. Write in plain words.",
    "ai.placeholder": "Example: 'Everyone should have the right to high-speed internet access'",
    "ai.generate": "Generate proposal",
    "ai.generating": "Generating...",
    "ai.submitVote": "Submit to community vote",
    "jurisdiction.local": "Local (Municipality)",
    "jurisdiction.regional": "Regional (Province)",
    "jurisdiction.autonomica": "Autonomous Community",
    "jurisdiction.nacional": "National (Spain)",
    "jurisdiction.label": "Legislative scope",
    "footer.tagline": "GitHub for laws. Wikipedia for democracy. An open-source platform for democratic innovation.",
    "footer.copyright": "Amendo. Open-source platform for democratic innovation.",
  },
  ca: {
    "nav.home": "Inici",
    "nav.proposals": "Propostes",
    "nav.categories": "Categories",
    "nav.constitution": "Constitució",
    "nav.dashboard": "Panell",
    "nav.about": "Sobre nosaltres",
    "nav.howItWorks": "Com funciona",
    "nav.faq": "FAQ",
    "nav.signIn": "Iniciar sessió",
    "nav.participate": "Participar",
    "nav.platform": "Plataforma",
    "nav.learn": "Aprendre",
    "hero.badge": "Votació digital segura amb plenes garanties legals",
    "hero.title1": "Reescriu les regles.",
    "hero.title2": "Junts.",
    "hero.subtitle": "La plataforma de codi obert per a la democràcia participativa a Espanya. Transforma les teves idees en propostes legislatives usant IA i vota amb seguretat verificada per blockchain.",
    "hero.ctaPrimary": "Participar",
    "hero.ctaSecondary": "Com funciona",
    "common.proposals": "Propostes",
    "common.votes": "Vots",
    "common.comments": "Comentaris",
    "common.trending": "Tendència",
    "common.active": "Actiu",
    "common.viewAll": "Veure tot",
    "common.search": "Cercar",
    "common.submit": "Enviar",
    "common.cancel": "Cancel·lar",
    "ai.title": "Creador de Propostes Legislatives amb IA",
    "ai.subtitle": "Transforma les teves idees en llenguatge legislatiu. Escriu en paraules senzilles.",
    "ai.placeholder": "Exemple: 'Tothom hauria de tenir dret a accés a internet d'alta velocitat'",
    "ai.generate": "Generar proposta",
    "ai.generating": "Generant...",
    "ai.submitVote": "Enviar a votació comunitària",
    "jurisdiction.local": "Local (Municipi)",
    "jurisdiction.regional": "Regional (Província)",
    "jurisdiction.autonomica": "Comunitat Autònoma",
    "jurisdiction.nacional": "Nacional (Espanya)",
    "jurisdiction.label": "Àmbit legislatiu",
    "footer.tagline": "GitHub per a les lleis. Viquipèdia per a la democràcia. Una plataforma de codi obert per a la innovació democràtica.",
    "footer.copyright": "Amendo. Plataforma de codi obert per a la innovació democràtica.",
  },
  gl: {
    "nav.home": "Inicio",
    "nav.proposals": "Propostas",
    "nav.categories": "Categorías",
    "nav.constitution": "Constitución",
    "nav.dashboard": "Panel",
    "nav.about": "Sobre nós",
    "nav.howItWorks": "Como funciona",
    "nav.faq": "FAQ",
    "nav.signIn": "Iniciar sesión",
    "nav.participate": "Participar",
    "nav.platform": "Plataforma",
    "nav.learn": "Aprender",
    "hero.badge": "Votación dixital segura con plenas garantías legais",
    "hero.title1": "Reescribe as regras.",
    "hero.title2": "Xuntos.",
    "hero.subtitle": "A plataforma de código aberto para a democracia participativa en España. Transforma as túas ideas en propostas lexislativas usando IA e vota con seguridade verificada por blockchain.",
    "hero.ctaPrimary": "Participar",
    "hero.ctaSecondary": "Como funciona",
    "common.proposals": "Propostas",
    "common.votes": "Votos",
    "common.comments": "Comentarios",
    "common.trending": "Tendencia",
    "common.active": "Activo",
    "common.viewAll": "Ver todo",
    "common.search": "Buscar",
    "common.submit": "Enviar",
    "common.cancel": "Cancelar",
    "ai.title": "Creador de Propostas Lexislativas con IA",
    "ai.subtitle": "Transforma as túas ideas en linguaxe lexislativa. Escribe en palabras sinxelas.",
    "ai.placeholder": "Exemplo: 'Todo o mundo debería ter dereito a acceso a internet de alta velocidade'",
    "ai.generate": "Xerar proposta",
    "ai.generating": "Xerando...",
    "ai.submitVote": "Enviar a votación comunitaria",
    "jurisdiction.local": "Local (Concello)",
    "jurisdiction.regional": "Rexional (Provincia)",
    "jurisdiction.autonomica": "Comunidade Autónoma",
    "jurisdiction.nacional": "Nacional (España)",
    "jurisdiction.label": "Ámbito lexislativo",
    "footer.tagline": "GitHub para as leis. Wikipedia para a democracia. Unha plataforma de código aberto para a innovación democrática.",
    "footer.copyright": "Amendo. Plataforma de código aberto para a innovación democrática.",
  },
  eu: {
    "nav.home": "Hasiera",
    "nav.proposals": "Proposamenak",
    "nav.categories": "Kategoriak",
    "nav.constitution": "Konstituzioa",
    "nav.dashboard": "Panela",
    "nav.about": "Guri buruz",
    "nav.howItWorks": "Nola funtzionatzen du",
    "nav.faq": "FAQ",
    "nav.signIn": "Saioa hasi",
    "nav.participate": "Parte hartu",
    "nav.platform": "Plataforma",
    "nav.learn": "Ikasi",
    "hero.badge": "Bozketa digital segurua lege-berme osoekin",
    "hero.title1": "Berridatzi arauak.",
    "hero.title2": "Elkarrekin.",
    "hero.subtitle": "Kode irekiko plataforma Espainiako demokrazia parte-hartzailerako. Eraldatu zure ideiak proposamen legegile bihurtuz IA erabiliz eta bozkatu blockchain bidez egiaztatutako segurtasunarekin.",
    "hero.ctaPrimary": "Parte hartu",
    "hero.ctaSecondary": "Nola funtzionatzen du",
    "common.proposals": "Proposamenak",
    "common.votes": "Botoak",
    "common.comments": "Iruzkinak",
    "common.trending": "Joera",
    "common.active": "Aktibo",
    "common.viewAll": "Dena ikusi",
    "common.search": "Bilatu",
    "common.submit": "Bidali",
    "common.cancel": "Utzi",
    "ai.title": "IA bidezko Proposamen Legegile Sortzailea",
    "ai.subtitle": "Eraldatu zure ideiak hizkuntza legegile bihurtuz. Idatzi hitz sinpleetan.",
    "ai.placeholder": "Adibidea: 'Denek izan beharko lukete abiadura handiko interneterako eskubidea'",
    "ai.generate": "Proposamena sortu",
    "ai.generating": "Sortzen...",
    "ai.submitVote": "Komunitate-bozketara bidali",
    "jurisdiction.local": "Tokikoa (Udala)",
    "jurisdiction.regional": "Eskualdekoa (Probintzia)",
    "jurisdiction.autonomica": "Autonomia Erkidegoa",
    "jurisdiction.nacional": "Nazionala (Espainia)",
    "jurisdiction.label": "Legegintzaren eremua",
    "footer.tagline": "GitHub legeentzat. Wikipedia demokraziarentzat. Kode irekiko plataforma berrikuntza demokratikorako.",
    "footer.copyright": "Amendo. Kode irekiko plataforma berrikuntza demokratikorako.",
  },
}

export function t(locale: Locale, key: keyof TranslationKeys): string {
  return translations[locale]?.[key] || translations.es[key] || key
}

export default translations
