export interface VotingProposal {
  id: string
  title: string
  description: string
  question: string
  startDate: Date
  endDate: Date
  vocdoniProcessId?: string
  country: string
  category: string
  legalText: string
  originalInput: string
  author: string
  status: "active" | "ended" | "pending"
}

class MockVote {
  public weight: bigint = BigInt(1)
  constructor(public choices: number[]) {}
}

class MockVocdoniClient {
  async createElection(params: {
    title: string
    description: string
    header: string
    streamUri: string
    startDate: Date
    endDate: Date
    census: { type: string }
    questions: Array<{
      title: string
      description: string
      choices: Array<{ title: string; value: number }>
    }>
    meta: Record<string, string>
  }) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    const processId = `voc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    return { id: processId, title: params.title, description: params.description }
  }

  async submitVote(vote: MockVote) {
    await new Promise((resolve) => setTimeout(resolve, 500))
    return `vote_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  async getElectionResults(processId: string) {
    await new Promise((resolve) => setTimeout(resolve, 800))
    return {
      processId,
      totalVotes: Math.floor(Math.random() * 1000) + 100,
      results: [
        { choice: 0, votes: Math.floor(Math.random() * 600) + 200 },
        { choice: 1, votes: Math.floor(Math.random() * 400) + 100 },
      ],
    }
  }
}

export class VocdoniService {
  private client: MockVocdoniClient

  constructor() {
    this.client = new MockVocdoniClient()
  }

  async createVotingProcess(proposal: Omit<VotingProposal, "id" | "vocdoniProcessId" | "status">) {
    try {
      const election = await this.client.createElection({
        title: proposal.title,
        description: proposal.description,
        header: `Constitutional Amendment Proposal - ${proposal.country}`,
        streamUri: "",
        startDate: proposal.startDate,
        endDate: proposal.endDate,
        census: { type: "weighted" },
        questions: [
          {
            title: proposal.question,
            description: proposal.description,
            choices: [
              { title: "Accept", value: 0 },
              { title: "Reject", value: 1 },
            ],
          },
        ],
        meta: {
          country: proposal.country,
          category: proposal.category,
          legalText: proposal.legalText,
          originalInput: proposal.originalInput,
        },
      })
      return { processId: election.id, success: true }
    } catch (error) {
      return {
        processId: null,
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  async submitVote(processId: string, choice: number, voterWeight = 1) {
    try {
      const vote = new MockVote([choice])
      vote.weight = BigInt(voterWeight)
      const voteId = await this.client.submitVote(vote)
      return { voteId, success: true }
    } catch (error) {
      return {
        voteId: null,
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }

  async getElectionResults(processId: string) {
    try {
      const results = await this.client.getElectionResults(processId)
      return { results, success: true }
    } catch (error) {
      return {
        results: null,
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }
    }
  }
}

export const vocdoniService = new VocdoniService()
export { MockVote as Vote }
