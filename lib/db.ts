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
    id: "1", title: "Universal Basic Income Amendment",
    description: "Establish a constitutional right to basic income for all citizens, ensuring economic security and dignity for everyone regardless of employment status.",
    legalText: "SECTION 1. Every citizen shall have the right to receive a basic income sufficient to meet fundamental needs.\n\nSECTION 2. The legislative body shall establish and fund a Universal Basic Income program within two years of ratification.\n\nSECTION 3. The basic income shall be unconditional and non-withdrawable.\n\nSECTION 4. This amendment shall be enforced through appropriate legislation.",
    originalInput: "Everyone should get a basic income to cover basic needs",
    category: "ECONOMIC_POLICY", country: "ES", status: "TRENDING",
    upvotes: 1247, downvotes: 89, views: 12847, vocdoniProcessId: null,
    authorId: "u1", authorName: "Sarah Chen", comments: 156,
    createdAt: "2026-02-15T10:00:00Z", updatedAt: "2026-03-08T10:00:00Z",
  },
  {
    id: "2", title: "Digital Privacy Protection Act",
    description: "Strengthen constitutional protections for digital privacy and data rights in the age of AI and surveillance capitalism.",
    legalText: null, originalInput: null,
    category: "DIGITAL_RIGHTS", country: "ES", status: "TRENDING",
    upvotes: 892, downvotes: 34, views: 8934, vocdoniProcessId: null,
    authorId: "u2", authorName: "Alex Rodriguez", comments: 89,
    createdAt: "2026-02-14T10:00:00Z", updatedAt: "2026-03-08T10:00:00Z",
  },
  {
    id: "3", title: "Climate Action Constitutional Mandate",
    description: "Require government action on climate change as a constitutional duty, with enforceable targets and citizen oversight mechanisms.",
    legalText: null, originalInput: null,
    category: "ENVIRONMENT", country: "ES", status: "ACTIVE",
    upvotes: 756, downvotes: 123, views: 6789, vocdoniProcessId: null,
    authorId: "u3", authorName: "Dr. Emily Watson", comments: 67,
    createdAt: "2026-02-13T10:00:00Z", updatedAt: "2026-03-08T10:00:00Z",
  },
  {
    id: "4", title: "Healthcare as a Human Right Amendment",
    description: "Establish universal healthcare access as a fundamental constitutional right for all citizens.",
    legalText: null, originalInput: null,
    category: "HEALTHCARE", country: "ES", status: "ACTIVE",
    upvotes: 423, downvotes: 67, views: 3456, vocdoniProcessId: null,
    authorId: "u4", authorName: "Dr. Maria Santos", comments: 34,
    createdAt: "2026-03-06T10:00:00Z", updatedAt: "2026-03-08T10:00:00Z",
  },
  {
    id: "5", title: "Education Funding Equality Act",
    description: "Ensure equal funding for all public schools regardless of local property tax revenues.",
    legalText: null, originalInput: null,
    category: "EDUCATION", country: "ES", status: "ACTIVE",
    upvotes: 234, downvotes: 23, views: 2134, vocdoniProcessId: null,
    authorId: "u5", authorName: "Teachers Union", comments: 19,
    createdAt: "2026-03-07T10:00:00Z", updatedAt: "2026-03-08T10:00:00Z",
  },
  {
    id: "6", title: "Workers' Right to 4-Day Week",
    description: "Constitutional amendment guaranteeing the right to a maximum 4-day work week for all workers.",
    legalText: null, originalInput: null,
    category: "LABOR_RIGHTS", country: "ES", status: "ACTIVE",
    upvotes: 567, downvotes: 189, views: 4521, vocdoniProcessId: null,
    authorId: "u6", authorName: "Labor Coalition", comments: 78,
    createdAt: "2026-03-01T10:00:00Z", updatedAt: "2026-03-08T10:00:00Z",
  },
  {
    id: "7", title: "Transparent Government AI Act",
    description: "Mandate full transparency and human oversight for any AI system used in government decisions.",
    legalText: null, originalInput: null,
    category: "GOVERNANCE", country: "ES", status: "ACTIVE",
    upvotes: 345, downvotes: 45, views: 2890, vocdoniProcessId: null,
    authorId: "u7", authorName: "Tech Ethics Board", comments: 42,
    createdAt: "2026-03-04T10:00:00Z", updatedAt: "2026-03-08T10:00:00Z",
  },
  {
    id: "8", title: "Right to Internet Access",
    description: "Enshrine high-speed internet access as a constitutional right for all citizens regardless of location.",
    legalText: null, originalInput: null,
    category: "DIGITAL_RIGHTS", country: "ES", status: "ACTIVE",
    upvotes: 678, downvotes: 56, views: 5623, vocdoniProcessId: null,
    authorId: "u8", authorName: "Digital Rights Org", comments: 93,
    createdAt: "2026-02-28T10:00:00Z", updatedAt: "2026-03-08T10:00:00Z",
  },
]

const comments: DBComment[] = [
  { id: "c1", body: "This is exactly what we need. The current system leaves too many people behind.", upvotes: 23, parentId: null, userId: "u2", userName: "Alex Rodriguez", proposalId: "1", createdAt: "2026-03-08T12:00:00Z" },
  { id: "c2", body: "I support the intent but Section 3 needs more detail on the transition period mechanics.", upvotes: 15, parentId: null, userId: "u3", userName: "Dr. Emily Watson", proposalId: "1", createdAt: "2026-03-08T09:00:00Z" },
  { id: "c3", body: "How would this interact with existing unemployment benefits? The legal text should address that.", upvotes: 8, parentId: null, userId: "u4", userName: "Dr. Maria Santos", proposalId: "1", createdAt: "2026-03-07T10:00:00Z" },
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
