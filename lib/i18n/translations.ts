export type Locale = "en" | "es" | "ca"

export const defaultLocale: Locale = "en"
export const locales: Locale[] = ["en", "es", "ca"]

export const localeNames: Record<Locale, string> = {
  en: "English",
  es: "Español",
  ca: "Català",
}

type TranslationKeys = {
  // Navigation
  "nav.home": string
  "nav.proposals": string
  "nav.categories": string
  "nav.constitution": string
  "nav.dashboard": string
  "nav.pricing": string
  "nav.about": string
  "nav.howItWorks": string
  "nav.faq": string
  "nav.signIn": string
  "nav.startFree": string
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

  // Footer
  "footer.tagline": string
  "footer.copyright": string
}

const translations: Record<Locale, TranslationKeys> = {
  en: {
    "nav.home": "Home",
    "nav.proposals": "Proposals",
    "nav.categories": "Categories",
    "nav.constitution": "Constitution",
    "nav.dashboard": "Dashboard",
    "nav.pricing": "Pricing",
    "nav.about": "About",
    "nav.howItWorks": "How It Works",
    "nav.faq": "FAQ",
    "nav.signIn": "Sign In",
    "nav.startFree": "Start Free",
    "nav.platform": "Platform",
    "nav.learn": "Learn",
    "hero.badge": "Secure Digital Voting with Full Legal Guarantees",
    "hero.title1": "Rewrite the Rules.",
    "hero.title2": "Together.",
    "hero.subtitle": "The open-source platform trusted by organizations across Europe. Transform ideas into constitutional amendments using AI, and vote with blockchain-verified security.",
    "hero.ctaPrimary": "Start Free",
    "hero.ctaSecondary": "Request Demo",
    "common.proposals": "Proposals",
    "common.votes": "Votes",
    "common.comments": "Comments",
    "common.trending": "Trending",
    "common.active": "Active",
    "common.viewAll": "View all",
    "common.search": "Search",
    "common.submit": "Submit",
    "common.cancel": "Cancel",
    "ai.title": "AI Constitutional Amendment Creator",
    "ai.subtitle": "Transform your ideas into constitutional language. Just write in plain words below.",
    "ai.placeholder": "Example: 'Everyone should have the right to high-speed internet access'",
    "ai.generate": "Generate Amendment",
    "ai.generating": "Generating...",
    "ai.submitVote": "Submit for Community Vote",
    "footer.tagline": "Secure digital voting with full legal guarantees. The open-source platform for democratic innovation.",
    "footer.copyright": "Democracy Project. Open source platform for democratic innovation.",
  },
  es: {
    "nav.home": "Inicio",
    "nav.proposals": "Propuestas",
    "nav.categories": "Categorías",
    "nav.constitution": "Constitución",
    "nav.dashboard": "Panel",
    "nav.pricing": "Precios",
    "nav.about": "Sobre nosotros",
    "nav.howItWorks": "Cómo funciona",
    "nav.faq": "FAQ",
    "nav.signIn": "Iniciar sesión",
    "nav.startFree": "Empezar gratis",
    "nav.platform": "Plataforma",
    "nav.learn": "Aprender",
    "hero.badge": "Votación digital segura con plenas garantías legales",
    "hero.title1": "Reescribe las reglas.",
    "hero.title2": "Juntos.",
    "hero.subtitle": "La plataforma de código abierto en la que confían organizaciones de toda Europa. Transforma ideas en enmiendas constitucionales usando IA y vota con seguridad verificada por blockchain.",
    "hero.ctaPrimary": "Empezar gratis",
    "hero.ctaSecondary": "Solicitar demo",
    "common.proposals": "Propuestas",
    "common.votes": "Votos",
    "common.comments": "Comentarios",
    "common.trending": "Tendencia",
    "common.active": "Activo",
    "common.viewAll": "Ver todo",
    "common.search": "Buscar",
    "common.submit": "Enviar",
    "common.cancel": "Cancelar",
    "ai.title": "Creador de Enmiendas Constitucionales con IA",
    "ai.subtitle": "Transforma tus ideas en lenguaje constitucional. Escribe en palabras sencillas.",
    "ai.placeholder": "Ejemplo: 'Todo el mundo debería tener derecho a acceso a internet de alta velocidad'",
    "ai.generate": "Generar enmienda",
    "ai.generating": "Generando...",
    "ai.submitVote": "Enviar a votación comunitaria",
    "footer.tagline": "Votación digital segura con plenas garantías legales. La plataforma de código abierto para la innovación democrática.",
    "footer.copyright": "Democracy Project. Plataforma de código abierto para la innovación democrática.",
  },
  ca: {
    "nav.home": "Inici",
    "nav.proposals": "Propostes",
    "nav.categories": "Categories",
    "nav.constitution": "Constitució",
    "nav.dashboard": "Panell",
    "nav.pricing": "Preus",
    "nav.about": "Sobre nosaltres",
    "nav.howItWorks": "Com funciona",
    "nav.faq": "FAQ",
    "nav.signIn": "Iniciar sessió",
    "nav.startFree": "Començar gratis",
    "nav.platform": "Plataforma",
    "nav.learn": "Aprendre",
    "hero.badge": "Votació digital segura amb plenes garanties legals",
    "hero.title1": "Reescriu les regles.",
    "hero.title2": "Junts.",
    "hero.subtitle": "La plataforma de codi obert en la qual confien organitzacions de tota Europa. Transforma idees en esmenes constitucionals usant IA i vota amb seguretat verificada per blockchain.",
    "hero.ctaPrimary": "Començar gratis",
    "hero.ctaSecondary": "Sol·licitar demo",
    "common.proposals": "Propostes",
    "common.votes": "Vots",
    "common.comments": "Comentaris",
    "common.trending": "Tendència",
    "common.active": "Actiu",
    "common.viewAll": "Veure tot",
    "common.search": "Cercar",
    "common.submit": "Enviar",
    "common.cancel": "Cancel·lar",
    "ai.title": "Creador d'Esmenes Constitucionals amb IA",
    "ai.subtitle": "Transforma les teves idees en llenguatge constitucional. Escriu en paraules senzilles.",
    "ai.placeholder": "Exemple: 'Tothom hauria de tenir dret a accés a internet d'alta velocitat'",
    "ai.generate": "Generar esmena",
    "ai.generating": "Generant...",
    "ai.submitVote": "Enviar a votació comunitària",
    "footer.tagline": "Votació digital segura amb plenes garanties legals. La plataforma de codi obert per a la innovació democràtica.",
    "footer.copyright": "Democracy Project. Plataforma de codi obert per a la innovació democràtica.",
  },
}

export function t(locale: Locale, key: keyof TranslationKeys): string {
  return translations[locale]?.[key] || translations.en[key] || key
}

export default translations
