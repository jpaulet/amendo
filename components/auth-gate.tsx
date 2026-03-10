"use client"

import { useState } from "react"
import Link from "next/link"
import { useAuth } from "@/components/auth-provider"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Shield, Sparkles, Vote, MessageCircle, FileText, LogIn } from "lucide-react"

type AuthAction = "vote" | "comment" | "proposal" | "general"

const actionMessages: Record<AuthAction, { title: string; description: string; icon: typeof Vote }> = {
  vote: {
    title: "Sign in to vote",
    description: "Join the movement and make your voice count. Every citizen gets one equal vote.",
    icon: Vote,
  },
  comment: {
    title: "Sign in to comment",
    description: "Join the discussion and help shape proposals. Your perspective matters.",
    icon: MessageCircle,
  },
  proposal: {
    title: "Sign in to create a proposal",
    description: "Transform your ideas into constitutional amendments. Be part of the change.",
    icon: FileText,
  },
  general: {
    title: "Sign in to continue",
    description: "Join Democracy Project and participate in shaping the rules that govern us all.",
    icon: Shield,
  },
}

interface AuthGateProps {
  children: React.ReactNode
  action?: AuthAction
  onAuthorized?: () => void
  className?: string
}

export function AuthGate({ children, action = "general", onAuthorized, className }: AuthGateProps) {
  const { user } = useAuth()
  const [showDialog, setShowDialog] = useState(false)

  const handleClick = (e: React.MouseEvent) => {
    if (!user) {
      e.preventDefault()
      e.stopPropagation()
      setShowDialog(true)
    } else {
      onAuthorized?.()
    }
  }

  const msg = actionMessages[action]
  const Icon = msg.icon

  return (
    <>
      <div onClick={handleClick} className={className}>
        {children}
      </div>

      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="text-center items-center">
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-2">
              <Icon className="h-8 w-8 text-primary" />
            </div>
            <DialogTitle className="font-heading text-xl">{msg.title}</DialogTitle>
            <DialogDescription className="text-center">
              {msg.description}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 pt-2">
            <Link href="/sign-up" onClick={() => setShowDialog(false)}>
              <Button className="w-full bg-foreground text-background hover:bg-foreground/90 cursor-pointer">
                <Sparkles className="h-4 w-4 mr-2" />
                Create Free Account
              </Button>
            </Link>
            <Link href="/sign-in" onClick={() => setShowDialog(false)}>
              <Button variant="outline" className="w-full cursor-pointer">
                <LogIn className="h-4 w-4 mr-2" />
                Sign In
              </Button>
            </Link>
          </div>

          <div className="pt-3 border-t">
            <div className="space-y-1.5">
              {[
                "1 person = 1 vote, always",
                "AI-powered legal drafting",
                "Verified, anonymous, and secure voting",
              ].map((benefit) => (
                <div key={benefit} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-green" />
                  {benefit}
                </div>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

// Hook for programmatic auth gating
export function useAuthGate() {
  const { user } = useAuth()
  const [showDialog, setShowDialog] = useState(false)
  const [currentAction, setCurrentAction] = useState<AuthAction>("general")

  const requireAuth = (action: AuthAction = "general"): boolean => {
    if (!user) {
      setCurrentAction(action)
      setShowDialog(true)
      return false
    }
    return true
  }

  const msg = actionMessages[currentAction]
  const Icon = msg.icon

  const AuthDialog = () => (
    <Dialog open={showDialog} onOpenChange={setShowDialog}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center items-center">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-2">
            <Icon className="h-8 w-8 text-primary" />
          </div>
          <DialogTitle className="font-heading text-xl">{msg.title}</DialogTitle>
          <DialogDescription className="text-center">
            {msg.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 pt-2">
          <Link href="/sign-up" onClick={() => setShowDialog(false)}>
            <Button className="w-full bg-foreground text-background hover:bg-foreground/90 cursor-pointer">
              <Sparkles className="h-4 w-4 mr-2" />
              Create Free Account
            </Button>
          </Link>
          <Link href="/sign-in" onClick={() => setShowDialog(false)}>
            <Button variant="outline" className="w-full cursor-pointer">
              <LogIn className="h-4 w-4 mr-2" />
              Sign In
            </Button>
          </Link>
        </div>

        <div className="pt-3 border-t">
          <div className="space-y-1.5">
            {[
              "1 person = 1 vote, always",
              "AI-powered legal drafting",
              "Verified, anonymous, and secure voting",
            ].map((benefit) => (
              <div key={benefit} className="flex items-center gap-2 text-xs text-muted-foreground">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-green" />
                {benefit}
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )

  return { requireAuth, AuthDialog, isAuthenticated: !!user }
}
