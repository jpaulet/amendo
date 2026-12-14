"use client"

import { useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useAuthGate } from "@/components/auth-gate"
import { ThumbsUp, ThumbsDown, MessageCircle, Share2, Flame, Clock, Zap, Eye, Lightbulb, FileEdit, FileText, CheckCircle2, ArrowUp } from "lucide-react"
import { STAGES, type ProposalStage } from "@/lib/proposal-lifecycle"
import { useI18n } from "@/lib/i18n/provider"
import { categoryLabel } from "@/lib/categories"

interface ProposalCardProps {
  proposal: {
    id: string
    title: string
    description: string
    category: string
    upvotes: number
    downvotes: number
    author?: string
    authorName?: string
    createdAt: string
    status: string
    stage?: ProposalStage
    views?: number
    comments?: number
    trending?: boolean
    viral?: boolean
    timeLeft?: string
    qualityScore?: number
  }
  variant?: "default" | "compact" | "featured"
}

const STAGE_ICONS = {
  idea: Lightbulb,
  borrador: FileEdit,
  propuesta: FileText,
  aprobada: CheckCircle2,
}

export function ProposalCard({ proposal, variant = "default" }: ProposalCardProps) {
  const [userVote, setUserVote] = useState<"up" | "down" | null>(null)
  const { requireAuth, AuthDialog } = useAuthGate()
  const { locale, tx } = useI18n()
  const netVotes = proposal.upvotes - proposal.downvotes
  const totalVotes = proposal.upvotes + proposal.downvotes
  const upvotePercentage = totalVotes > 0 ? (proposal.upvotes / totalVotes) * 100 : 0
  const stage = proposal.stage || "idea"
  const stageConfig = STAGES[stage]
  const StageIcon = STAGE_ICONS[stage]
  const author = proposal.authorName || proposal.author || tx("Anónimo", "Anonymous")
  const category = categoryLabel(proposal.category, locale)
  const stageLabel = tx(stageConfig.label, stageConfig.labelEn)

  const handleVote = (voteType: "up" | "down") => {
    if (!requireAuth("vote")) return
    setUserVote(voteType === userVote ? null : voteType)
  }

  if (variant === "compact") {
    return (
      <>
        <AuthDialog />
        <Link href={`/proposal/${proposal.id}`}>
          <Card className="hover:shadow-md transition-all duration-200 border-l-4 border-l-primary cursor-pointer">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="font-heading font-semibold truncate hover:text-primary transition-colors">{proposal.title}</h3>
                  <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                    <Badge variant="outline" className="text-xs">{category}</Badge>
                    <Badge variant="outline" className={`text-[10px] ${stageConfig.color}`}>
                      <StageIcon className="h-2.5 w-2.5 mr-0.5" />{stageLabel}
                    </Badge>
                    <span>{tx("por", "by")} {author}</span>
                  </div>
                </div>
                <div className="text-center ml-4">
                  <div className="text-lg font-bold text-brand-green">+{netVotes}</div>
                  <div className="text-xs text-muted-foreground">{upvotePercentage.toFixed(0)}%</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      </>
    )
  }

  return (
    <>
    <AuthDialog />
    <Card className={`group hover:shadow-lg transition-all duration-300 cursor-pointer ${proposal.trending ? "ring-2 ring-orange-200 dark:ring-orange-800" : ""} ${proposal.viral ? "ring-2 ring-purple-200 dark:ring-purple-800" : ""}`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            {/* Stage badge */}
            <Badge className={`text-[10px] font-mono ${stageConfig.bgColor} ${stageConfig.color} border ${stageConfig.borderColor} hover:${stageConfig.bgColor}`}>
              <StageIcon className="h-3 w-3 mr-1" />{stageLabel}
            </Badge>
            <Badge variant="secondary" className="text-xs">{category}</Badge>
            {proposal.trending && (
              <Badge className="text-xs bg-orange-500 text-white">
                <Flame className="h-3 w-3 mr-1" />{tx("Tendencia", "Trending")}
              </Badge>
            )}
            {proposal.viral && (
              <Badge className="text-xs bg-purple-500 text-white">
                <Zap className="h-3 w-3 mr-1" />Viral
              </Badge>
            )}
          </div>
          {/* Quality score mini */}
          {proposal.qualityScore != null && proposal.qualityScore > 0 && (
            <div className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
              proposal.qualityScore >= 80 ? "text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20" :
              proposal.qualityScore >= 60 ? "text-amber-600 bg-amber-50 dark:bg-amber-900/20" :
              "text-red-600 bg-red-50 dark:bg-red-900/20"
            }`}>
              {proposal.qualityScore}
            </div>
          )}
        </div>
        <Link href={`/proposal/${proposal.id}`} className="group-hover:text-primary transition-colors">
          <h3 className="font-heading text-lg font-semibold leading-tight line-clamp-2">{proposal.title}</h3>
        </Link>
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-muted-foreground text-sm line-clamp-3 leading-relaxed">{proposal.description}</p>

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1.5">
            <Avatar className="h-6 w-6">
              <AvatarFallback className="text-xs bg-primary/10 text-primary">{author.charAt(0)}</AvatarFallback>
            </Avatar>
            <span className="text-muted-foreground">{author}</span>
          </div>
          <div className="flex items-center gap-3">
            {proposal.views != null && (
              <div className="flex items-center gap-1 text-muted-foreground">
                <Eye className="h-3 w-3" />
                <span className="text-xs">{proposal.views.toLocaleString(locale === "en" ? "en-US" : "es-ES")}</span>
              </div>
            )}
          </div>
        </div>

        {/* Time remaining badge */}
        {proposal.timeLeft && (
          <div className="flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/30 rounded-lg px-3 py-1.5">
            <Clock className="h-3.5 w-3.5" />
            <span>{proposal.timeLeft} {tx("restantes", "left")}</span>
          </div>
        )}

        {/* Voting UI */}
        <div className="flex items-center justify-between pt-3 border-t border-border/50">
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-muted/50 rounded-full p-0.5">
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => { e.preventDefault(); handleVote("up") }}
                className={`h-7 px-2.5 rounded-full text-xs text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 ${userVote === "up" ? "bg-green-600 !text-white hover:bg-green-700 dark:hover:bg-green-700" : ""}`}
              >
                <ThumbsUp className="h-3 w-3 mr-1" />{proposal.upvotes}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => { e.preventDefault(); handleVote("down") }}
                className={`h-7 px-2.5 rounded-full text-xs text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 ${userVote === "down" ? "bg-red-600 !text-white hover:bg-red-700 dark:hover:bg-red-700" : ""}`}
              >
                <ThumbsDown className="h-3 w-3 mr-1" />{proposal.downvotes}
              </Button>
            </div>
            <div className="text-center px-1.5">
              <div className="text-sm font-bold text-primary">{netVotes >= 0 ? "+" : ""}{netVotes}</div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">
              <MessageCircle className="h-3 w-3 mr-1" />{proposal.comments || 0}
            </Button>
            <Button variant="ghost" size="sm" className="h-7 px-2">
              <Share2 className="h-3 w-3" />
            </Button>
          </div>
        </div>

        {/* Approval bar with advancement indicator */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{tx("Aprobación", "Approval")}</span>
            <span className="flex items-center gap-1">
              {stage !== "aprobada" && upvotePercentage >= (STAGES[stage].minApproval) && proposal.upvotes >= STAGES[stage].minUpvotes && (
                <span className="text-emerald-500 flex items-center gap-0.5">
                  <ArrowUp className="h-2.5 w-2.5" /> {tx("Listo", "Ready")}
                </span>
              )}
              {upvotePercentage.toFixed(0)}%
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-1.5">
            <div
              className="bg-gradient-to-r from-brand-green to-emerald-400 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${upvotePercentage}%` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
    </>
  )
}
