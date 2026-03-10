"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useAuthGate } from "@/components/auth-gate"
import {
  ThumbsUp, ThumbsDown, MessageCircle, Share2, Clock, Eye,
  ArrowLeft, Shield, FileText, ChevronRight, Loader2,
} from "lucide-react"
import { useAdmin } from "@/components/admin-provider"

interface Comment {
  id: string
  author: string
  text: string
  time: string
  upvotes: number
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
}

const fallbackProposal: ProposalData = {
  id: "1",
  title: "Universal Basic Income Amendment",
  description: "Establish a constitutional right to basic income for all citizens, ensuring economic security and dignity for everyone regardless of employment status.",
  category: "Economic Policy",
  upvotes: 1247,
  downvotes: 89,
  author: "Sarah Chen",
  createdAt: "2026-02-15",
  status: "trending",
  views: 12847,
  comments: 156,
  timeLeft: "23 days left",
  legalText: `SECTION 1. Every citizen shall have the right to receive a basic income sufficient to meet fundamental needs including food, housing, healthcare, and education.

SECTION 2. The legislative body shall establish and fund a Universal Basic Income program within two years of ratification, setting the basic income level at no less than the national poverty threshold.

SECTION 3. The basic income shall be unconditional, non-withdrawable, and shall not affect eligibility for other social programs during a transition period of five years.

SECTION 4. This amendment shall be enforced through appropriate legislation and funded through progressive taxation as determined by the legislative body.`,
  country: "ES",
}

const fallbackComments: Comment[] = [
  { id: "1", author: "Maria Lopez", text: "This is exactly what we need. The current system leaves too many people behind.", time: "2 hours ago", upvotes: 23 },
  { id: "2", author: "Carlos Ruiz", text: "I support the intent but Section 3 needs more detail on the transition period mechanics.", time: "5 hours ago", upvotes: 15 },
  { id: "3", author: "Ana Torres", text: "How would this interact with existing unemployment benefits? The legal text should address that.", time: "1 day ago", upvotes: 8 },
]

const emptyProposal: ProposalData = {
  id: "0", title: "Proposal not found", description: "This proposal doesn't exist yet.",
  category: "", upvotes: 0, downvotes: 0, author: "", createdAt: "", status: "draft",
  views: 0, comments: 0, legalText: "", country: "",
}

export default function ProposalDetailPage({ params }: { params: { id: string } }) {
  const { id } = params
  const { isPopulated } = useAdmin()
  const [proposal, setProposal] = useState<ProposalData>(isPopulated ? fallbackProposal : emptyProposal)
  const [commentsList, setCommentsList] = useState<Comment[]>(isPopulated ? fallbackComments : [])
  const [userVote, setUserVote] = useState<"up" | "down" | null>(null)
  const [loading, setLoading] = useState(true)
  const [newComment, setNewComment] = useState("")
  const [submittingComment, setSubmittingComment] = useState(false)
  const { requireAuth, AuthDialog } = useAuthGate()

  useEffect(() => {
    async function fetchProposal() {
      try {
        const res = await fetch(`/api/proposals/${id}`)
        if (res.ok) {
          const data = await res.json()
          if (data.proposal) {
            setProposal({ ...fallbackProposal, ...data.proposal })
          }
          if (data.comments) {
            setCommentsList(data.comments)
          }
        }
      } catch {
        // Use fallback data
      } finally {
        setLoading(false)
      }
    }
    fetchProposal()
  }, [id])

  const handleVote = async (direction: "up" | "down") => {
    if (!requireAuth("vote")) return
    const newVote = userVote === direction ? null : direction
    setUserVote(newVote)
    if (newVote) {
      try {
        await fetch("/api/votes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ proposalId: id, voteType: newVote === "up" ? "SUPPORT" : "OPPOSE" }),
        })
      } catch {
        // Optimistic UI — vote state already updated
      }
    }
  }

  const handlePostComment = async () => {
    if (!requireAuth("comment")) return
    if (!newComment.trim()) return
    setSubmittingComment(true)
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proposalId: id, text: newComment }),
      })
      if (res.ok) {
        const data = await res.json()
        setCommentsList((prev) => [...prev, {
          id: data.comment?.id || String(Date.now()),
          author: "You",
          text: newComment,
          time: "Just now",
          upvotes: 0,
        }])
        setNewComment("")
      }
    } catch {
      // Still add optimistically
      setCommentsList((prev) => [...prev, {
        id: String(Date.now()),
        author: "You",
        text: newComment,
        time: "Just now",
        upvotes: 0,
      }])
      setNewComment("")
    } finally {
      setSubmittingComment(false)
    }
  }

  const netVotes = proposal.upvotes - proposal.downvotes
  const totalVotes = proposal.upvotes + proposal.downvotes
  const upvotePercentage = totalVotes > 0 ? (proposal.upvotes / totalVotes) * 100 : 0

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8">
      <AuthDialog />
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/proposals" className="hover:text-primary flex items-center gap-1">
            <ArrowLeft className="h-3.5 w-3.5" /> Proposals
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="truncate">{proposal.title}</span>
        </div>

        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="secondary">{proposal.category}</Badge>
            {proposal.status === "trending" && <Badge className="bg-orange-500 text-white text-xs">Trending</Badge>}
          </div>
          <h1 className="font-heading text-3xl md:text-4xl font-bold mb-4">{proposal.title}</h1>
          <p className="text-lg text-muted-foreground mb-4">{proposal.description}</p>

          <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Avatar className="h-6 w-6">
                <AvatarFallback className="text-xs bg-primary/10 text-primary">{(proposal.author || "A").charAt(0)}</AvatarFallback>
              </Avatar>
              <span>{proposal.author || "Anonymous"}</span>
            </div>
            {proposal.timeLeft && <div className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{proposal.timeLeft}</div>}
            <div className="flex items-center gap-1"><Eye className="h-3.5 w-3.5" />{proposal.views.toLocaleString()} views</div>
            <div className="flex items-center gap-1"><MessageCircle className="h-3.5 w-3.5" />{commentsList.length} comments</div>
          </div>
        </div>

        {/* Voting Panel */}
        <Card className="mb-8 border-primary/20">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="flex items-center bg-muted/50 rounded-full p-1 gap-1">
                  <Button
                    variant={userVote === "up" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => handleVote("up")}
                    className="h-10 px-4 rounded-full"
                  >
                    <ThumbsUp className="h-4 w-4 mr-2" /> Support ({proposal.upvotes})
                  </Button>
                  <Button
                    variant={userVote === "down" ? "destructive" : "ghost"}
                    size="sm"
                    onClick={() => handleVote("down")}
                    className="h-10 px-4 rounded-full"
                  >
                    <ThumbsDown className="h-4 w-4 mr-2" /> Oppose ({proposal.downvotes})
                  </Button>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-heading font-bold text-primary">+{netVotes}</div>
                  <div className="text-xs text-muted-foreground">net votes</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="outline" size="sm"><Share2 className="h-4 w-4 mr-1" /> Share</Button>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mt-4 space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Approval Rate</span>
                <span>{upvotePercentage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-brand-green to-emerald-400 h-2 rounded-full transition-all"
                  style={{ width: `${upvotePercentage}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Shield className="h-3 w-3" /> Verified & secure</span>
                <span>{totalVotes.toLocaleString()} total votes</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Legal Text */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              <FileText className="h-5 w-5" /> Official Legal Text
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-muted/50 p-6 rounded-lg font-mono text-sm whitespace-pre-line border-l-4 border-primary leading-relaxed">
              {proposal.legalText}
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Generated by AI and adapted to {proposal.country} constitutional framework. This text is for discussion purposes.
            </p>
          </CardContent>
        </Card>

        {/* Comments */}
        <Card>
          <CardHeader>
            <CardTitle className="font-heading flex items-center gap-2">
              <MessageCircle className="h-5 w-5" /> Discussion ({commentsList.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {commentsList.map((comment) => (
              <div key={comment.id} className="flex gap-3 p-4 bg-muted/30 rounded-lg">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs bg-primary/10 text-primary">{(comment.author || "A").charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm">{comment.author || "Anonymous"}</span>
                    <span className="text-xs text-muted-foreground">{comment.time}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{comment.text}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Button variant="ghost" size="sm" className="h-6 text-xs"><ThumbsUp className="h-3 w-3 mr-1" />{comment.upvotes}</Button>
                    <Button variant="ghost" size="sm" className="h-6 text-xs">Reply</Button>
                  </div>
                </div>
              </div>
            ))}

            {/* Comment input */}
            <div className="pt-4 border-t">
              <textarea
                placeholder="Add your perspective to this discussion..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="w-full p-3 bg-background border border-input rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                rows={3}
              />
              <div className="flex justify-end mt-2">
                <Button size="sm" onClick={handlePostComment} disabled={submittingComment || !newComment.trim()}>
                  {submittingComment ? "Posting..." : "Post Comment"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
