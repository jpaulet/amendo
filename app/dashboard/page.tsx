"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { useAuth } from "@/components/auth-provider"
import {
  FileText, Vote, Star, TrendingUp, Trophy, Target, Sparkles,
  Calendar, ArrowRight, Shield, LogIn,
} from "lucide-react"
import Link from "next/link"
import { useAdmin } from "@/components/admin-provider"

const userStats = {
  xp: 1250,
  level: 5,
  nextLevelXp: 2000,
  proposalsCreated: 3,
  votescast: 47,
  commentsPosted: 12,
  tier: "Basic (1x vote)",
  rank: "#342",
}

const achievements = [
  { name: "First Proposal", icon: FileText, earned: true, description: "Created your first proposal" },
  { name: "Active Voter", icon: Vote, earned: true, description: "Cast 25+ votes" },
  { name: "Debater", icon: Star, earned: true, description: "Posted 10+ comments" },
  { name: "Trendsetter", icon: TrendingUp, earned: false, description: "Get a proposal trending" },
  { name: "Champion", icon: Trophy, earned: false, description: "Get a proposal incorporated" },
]

const myProposals = [
  { id: "10", title: "Right to Remote Work", status: "active", votes: 123, approval: 78 },
  { id: "11", title: "Affordable Housing Amendment", status: "active", votes: 67, approval: 85 },
  { id: "12", title: "Universal Childcare Act", status: "draft", votes: 0, approval: 0 },
]

const emptyStats = {
  xp: 0, level: 1, nextLevelXp: 500, proposalsCreated: 0,
  votescast: 0, commentsPosted: 0, tier: "Member", rank: "—",
}

export default function DashboardPage() {
  const { user } = useAuth()
  const { isPopulated } = useAdmin()
  const stats = isPopulated ? userStats : emptyStats
  const proposals = isPopulated ? myProposals : []
  const xpProgress = (stats.xp / stats.nextLevelXp) * 100

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-none bg-foreground flex items-center justify-center mx-auto mb-6">
            <Shield className="h-10 w-10 text-background" />
          </div>
          <h1 className="font-heading text-3xl font-bold mb-3">Welcome to Democracy Project</h1>
          <p className="text-muted-foreground mb-8">
            Sign in to track your participation, view your proposals, and see your impact on democratic governance.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/sign-up">
              <Button className="bg-foreground text-background hover:bg-foreground/90 cursor-pointer w-full sm:w-auto">
                <Sparkles className="h-4 w-4 mr-2" />
                Create Free Account
              </Button>
            </Link>
            <Link href="/sign-in">
              <Button variant="outline" className="cursor-pointer w-full sm:w-auto">
                <LogIn className="h-4 w-4 mr-2" />
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-1">Control Panel</p>
            <h1 className="font-heading text-3xl font-bold mb-1">Dashboard</h1>
            <p className="text-muted-foreground">Track your participation and impact</p>
          </div>
          <Link href="/proposals/new">
            <Button className="bg-foreground text-background hover:bg-foreground/90 cursor-pointer">
              <Sparkles className="h-4 w-4 mr-2" /> New Proposal
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-3">Participation Stats</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Level", value: stats.level, icon: Star, color: "text-muted-foreground" },
            { label: "XP", value: stats.xp.toLocaleString(), icon: TrendingUp, color: "text-muted-foreground" },
            { label: "Proposals", value: stats.proposalsCreated, icon: FileText, color: "text-muted-foreground" },
            { label: "Votes Cast", value: stats.votescast, icon: Vote, color: "text-muted-foreground" },
          ].map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <div>
                  <div className="font-heading text-2xl font-bold">{stat.value}</div>
                  <div className="text-xs text-muted-foreground">{stat.label}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* XP Progress */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-base flex items-center gap-2">
                <Target className="h-4 w-4" /> Level Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-2 text-sm">
                <span>Level {stats.level}</span>
                <span className="text-muted-foreground">{stats.xp}/{stats.nextLevelXp} XP</span>
              </div>
              <Progress value={xpProgress} className="h-3 mb-3" />
              <p className="text-xs text-muted-foreground">
                {stats.nextLevelXp - stats.xp} XP to Level {stats.level + 1}
              </p>
              <div className="mt-4 pt-4 border-t">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Verification</span>
                  <Badge variant="outline" className="text-xs">{stats.tier}</Badge>
                </div>
                <div className="flex justify-between text-sm mt-2">
                  <span className="text-muted-foreground">Leaderboard</span>
                  <span className="font-semibold">{stats.rank}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Achievements */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-base flex items-center gap-2">
                <Trophy className="h-4 w-4" /> Achievements
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {achievements.map((a) => (
                <div key={a.name} className={`flex items-center gap-3 p-2 rounded-lg ${a.earned ? "bg-primary/5" : "opacity-40"}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${a.earned ? "bg-primary/10" : "bg-muted"}`}>
                    <a.icon className={`h-4 w-4 ${a.earned ? "text-primary" : "text-muted-foreground"}`} />
                  </div>
                  <div>
                    <div className="text-sm font-medium">{a.name}</div>
                    <div className="text-xs text-muted-foreground">{a.description}</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* My Proposals */}
          <Card>
            <CardHeader>
              <CardTitle className="font-heading text-base flex items-center gap-2">
                <FileText className="h-4 w-4" /> My Proposals
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {proposals.map((p) => (
                <Link key={p.id} href={`/proposal/${p.id}`} className="block">
                  <div className="p-3 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-medium truncate flex-1">{p.title}</h4>
                      <Badge variant="outline" className="text-xs ml-2">{p.status}</Badge>
                    </div>
                    {p.votes > 0 && (
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span>{p.votes} votes</span>
                        <span>{p.approval}% approval</span>
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Season Info */}
        <Card className="mt-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-primary" />
                <div>
                  <h3 className="font-heading font-semibold">Season 1 2026</h3>
                  <p className="text-sm text-muted-foreground">Active until March 31 &bull; 23 days remaining</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium">Incorporation threshold</div>
                <div className="text-xs text-muted-foreground">5,000+ supports AND &gt;50% approval</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
