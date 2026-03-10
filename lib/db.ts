// Mock database layer — replace with Prisma client when PostgreSQL is connected
// import { PrismaClient } from '@prisma/client'
// export const db = new PrismaClient()

export interface DBProposal {
  id: string
  title: string
  description: string
  legalText: string | null
  originalInput: string | null
  category: string
  country: string
  status: string
  upvotes: number
  downvotes: number
  views: number
  vocdoniProcessId: string | null
  authorId: string
  authorName: string
  comments: number
  createdAt: string
  updatedAt: string
}

export interface DBComment {
  id: string
  body: string
  upvotes: number
  parentId: string | null
  userId: string
  userName: string
  proposalId: string
  createdAt: string
}

// In-memory store for development
const proposals: DBProposal[] = [
  {
    id: "1", title: "Enmienda de Renta Básica Universal",
    description: "Establecer un derecho constitucional a la renta básica para todos los ciudadanos, garantizando la seguridad económica y la dignidad de todas las personas independientemente de su situación laboral.",
    legalText: "SECCIÓN 1. Todo ciudadano tendrá derecho a recibir una renta básica suficiente para cubrir sus necesidades fundamentales.\n\nSECCIÓN 2. El órgano legislativo deberá establecer y financiar un programa de Renta Básica Universal en un plazo de dos años desde su ratificación.\n\nSECCIÓN 3. La renta básica será incondicional e inembargable.\n\nSECCIÓN 4. Esta enmienda se hará cumplir mediante la legislación apropiada.",
    originalInput: "Todo el mundo debería recibir una renta básica para cubrir sus necesidades básicas",
    category: "Política Económica", country: "ES", status: "TRENDING",
    upvotes: 1247, downvotes: 89, views: 12847, vocdoniProcessId: null,
    authorId: "u1", authorName: "Laura García", comments: 156,
    createdAt: "2026-02-15T10:00:00Z", updatedAt: "2026-03-08T10:00:00Z",
  },
  {
    id: "2", title: "Ley de Protección de la Privacidad Digital",
    description: "Reforzar las protecciones constitucionales de la privacidad digital y los derechos sobre los datos en la era de la IA y el capitalismo de vigilancia.",
    legalText: null, originalInput: null,
    category: "Derechos Digitales", country: "ES", status: "TRENDING",
    upvotes: 892, downvotes: 34, views: 8934, vocdoniProcessId: null,
    authorId: "u2", authorName: "Alejandro Rodríguez", comments: 89,
    createdAt: "2026-02-14T10:00:00Z", updatedAt: "2026-03-08T10:00:00Z",
  },
  {
    id: "3", title: "Mandato Constitucional de Acción Climática",
    description: "Exigir la acción gubernamental contra el cambio climático como deber constitucional, con objetivos vinculantes y mecanismos de supervisión ciudadana.",
    legalText: null, originalInput: null,
    category: "Medio Ambiente", country: "ES", status: "ACTIVE",
    upvotes: 756, downvotes: 123, views: 6789, vocdoniProcessId: null,
    authorId: "u3", authorName: "Dra. Elena Martínez", comments: 67,
    createdAt: "2026-02-13T10:00:00Z", updatedAt: "2026-03-08T10:00:00Z",
  },
  {
    id: "4", title: "Enmienda de la Sanidad como Derecho Humano",
    description: "Establecer el acceso universal a la sanidad como derecho constitucional fundamental para todos los ciudadanos.",
    legalText: null, originalInput: null,
    category: "Sanidad", country: "ES", status: "ACTIVE",
    upvotes: 423, downvotes: 67, views: 3456, vocdoniProcessId: null,
    authorId: "u4", authorName: "Dra. María Santos", comments: 34,
    createdAt: "2026-03-06T10:00:00Z", updatedAt: "2026-03-08T10:00:00Z",
  },
  {
    id: "5", title: "Ley de Igualdad de Financiación Educativa",
    description: "Garantizar una financiación equitativa para todos los colegios públicos independientemente de los ingresos fiscales locales.",
    legalText: null, originalInput: null,
    category: "Educación", country: "ES", status: "ACTIVE",
    upvotes: 234, downvotes: 23, views: 2134, vocdoniProcessId: null,
    authorId: "u5", authorName: "Sindicato de Profesores", comments: 19,
    createdAt: "2026-03-07T10:00:00Z", updatedAt: "2026-03-08T10:00:00Z",
  },
  {
    id: "6", title: "Derecho de los Trabajadores a la Semana de 4 Días",
    description: "Enmienda constitucional que garantiza el derecho a una semana laboral máxima de 4 días para todos los trabajadores.",
    legalText: null, originalInput: null,
    category: "Derechos Laborales", country: "ES", status: "ACTIVE",
    upvotes: 567, downvotes: 189, views: 4521, vocdoniProcessId: null,
    authorId: "u6", authorName: "Coalición Laboral", comments: 78,
    createdAt: "2026-03-01T10:00:00Z", updatedAt: "2026-03-08T10:00:00Z",
  },
  {
    id: "7", title: "Ley de Transparencia en IA Gubernamental",
    description: "Exigir total transparencia y supervisión humana para cualquier sistema de IA utilizado en decisiones gubernamentales.",
    legalText: null, originalInput: null,
    category: "Gobernanza", country: "ES", status: "ACTIVE",
    upvotes: 345, downvotes: 45, views: 2890, vocdoniProcessId: null,
    authorId: "u7", authorName: "Comité de Ética Tecnológica", comments: 42,
    createdAt: "2026-03-04T10:00:00Z", updatedAt: "2026-03-08T10:00:00Z",
  },
  {
    id: "8", title: "Derecho al Acceso a Internet",
    description: "Consagrar el acceso a internet de alta velocidad como derecho constitucional para todos los ciudadanos independientemente de su ubicación.",
    legalText: null, originalInput: null,
    category: "Derechos Digitales", country: "ES", status: "ACTIVE",
    upvotes: 678, downvotes: 56, views: 5623, vocdoniProcessId: null,
    authorId: "u8", authorName: "Organización de Derechos Digitales", comments: 93,
    createdAt: "2026-02-28T10:00:00Z", updatedAt: "2026-03-08T10:00:00Z",
  },
]

const comments: DBComment[] = [
  { id: "c1", body: "Esto es exactamente lo que necesitamos. El sistema actual deja atrás a demasiada gente.", upvotes: 23, parentId: null, userId: "u2", userName: "Alejandro Rodríguez", proposalId: "1", createdAt: "2026-03-08T12:00:00Z" },
  { id: "c2", body: "Apoyo la intención, pero la Sección 3 necesita más detalle sobre los mecanismos del período de transición.", upvotes: 15, parentId: null, userId: "u3", userName: "Dra. Elena Martínez", proposalId: "1", createdAt: "2026-03-08T09:00:00Z" },
  { id: "c3", body: "¿Cómo interactuaría esto con las prestaciones por desempleo existentes? El texto legal debería abordarlo.", upvotes: 8, parentId: null, userId: "u4", userName: "Dra. María Santos", proposalId: "1", createdAt: "2026-03-07T10:00:00Z" },
]

// Database access functions
export const db = {
  proposals: {
    findMany: async (opts?: { category?: string; status?: string; search?: string; sort?: string; limit?: number; offset?: number }) => {
      let result = [...proposals]
      if (opts?.category) result = result.filter((p) => p.category === opts.category)
      if (opts?.status) result = result.filter((p) => p.status === opts.status)
      if (opts?.search) {
        const q = opts.search.toLowerCase()
        result = result.filter((p) => p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q))
      }
      if (opts?.sort === "new") result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      else if (opts?.sort === "top") result.sort((a, b) => (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes))
      else result.sort((a, b) => (b.upvotes - b.downvotes) * b.views - (a.upvotes - a.downvotes) * a.views) // hot
      if (opts?.offset) result = result.slice(opts.offset)
      if (opts?.limit) result = result.slice(0, opts.limit)
      return result
    },
    findById: async (id: string) => proposals.find((p) => p.id === id) || null,
    create: async (data: Omit<DBProposal, "id" | "createdAt" | "updatedAt" | "upvotes" | "downvotes" | "views" | "comments">) => {
      const proposal: DBProposal = {
        ...data, id: `p${Date.now()}`, upvotes: 0, downvotes: 0, views: 0, comments: 0,
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      }
      proposals.unshift(proposal)
      return proposal
    },
    count: async () => proposals.length,
  },
  comments: {
    findByProposalId: async (proposalId: string) => comments.filter((c) => c.proposalId === proposalId),
    create: async (data: Omit<DBComment, "id" | "upvotes" | "createdAt">) => {
      const comment: DBComment = { ...data, id: `c${Date.now()}`, upvotes: 0, createdAt: new Date().toISOString() }
      comments.push(comment)
      return comment
    },
  },
}
