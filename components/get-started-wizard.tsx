"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/components/auth-provider"
import {
  Shield, Sparkles, Users, Vote, FileText, Eye,
  ChevronRight, ChevronLeft, CheckCircle2, ArrowRight,
  Scale, PenLine, Landmark, X, BookOpen,
} from "lucide-react"

interface WizardStep {
  id: string
  title: string
  subtitle: string
  content: React.ReactNode
}

export function GetStartedWizard({ onClose }: { onClose: () => void }) {
  const [currentStep, setCurrentStep] = useState(0)
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set())
  const router = useRouter()
  const { user } = useAuth()

  const markComplete = () => {
    setCompletedSteps((prev) => new Set([...prev, currentStep]))
  }

  const next = () => {
    markComplete()
    if (currentStep < steps.length - 1) setCurrentStep(currentStep + 1)
  }

  const prev = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1)
  }

  const steps: WizardStep[] = [
    {
      id: "welcome",
      title: "Bienvenido a Democracy Project",
      subtitle: "La plataforma de democracia participativa para España",
      content: (
        <div className="space-y-6">
          <div className="text-center py-4">
            <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <Landmark className="h-10 w-10 text-primary" />
            </div>
            <h3 className="font-heading text-xl font-bold mb-3">GitHub para las Leyes. Wikipedia para la Democracia.</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              Transforma tus frustraciones en propuestas legislativas reales. La IA redacta, la comunidad debate, todos votan por igual.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4">
            {[
              { icon: PenLine, label: "Escribe", desc: "Tu frustración" },
              { icon: Sparkles, label: "IA redacta", desc: "Texto legal" },
              { icon: Vote, label: "Comunidad vota", desc: "1 persona = 1 voto" },
            ].map((item) => (
              <div key={item.label} className="text-center p-3 rounded-lg bg-muted/50">
                <item.icon className="h-6 w-6 mx-auto mb-2 text-primary" />
                <p className="text-sm font-semibold">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "register",
      title: "Crea tu cuenta",
      subtitle: "Para participar necesitas una cuenta verificada",
      content: (
        <div className="space-y-6">
          <div className="space-y-4">
            {[
              { tier: "L0 Visitante", desc: "Solo lectura", action: "Explorar propuestas y categorías", active: true },
              { tier: "L1 Miembro", desc: "Email verificado", action: "Comentar, crear señales", active: false },
              { tier: "L2 Ciudadano", desc: "2FA activado", action: "Votar ideas, enviar propuestas", active: false },
              { tier: "L3 Verificado", desc: "eID gubernamental", action: "Votar legislación", active: false },
            ].map((item) => (
              <div key={item.tier} className={`flex items-center gap-4 p-4 rounded-lg border ${item.active ? "border-primary bg-primary/5" : "border-border"}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${item.active ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                  <Shield className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{item.tier}</span>
                    <Badge variant="outline" className="text-[10px]">{item.desc}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.action}</p>
                </div>
                {item.active && <CheckCircle2 className="h-5 w-5 text-primary" />}
              </div>
            ))}
          </div>
          {!user && (
            <Button className="w-full cursor-pointer" onClick={() => router.push("/sign-up")}>
              Crear cuenta <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          )}
          {user && (
            <div className="flex items-center gap-3 p-4 rounded-lg bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800/30">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <span className="text-sm font-medium text-green-700 dark:text-green-300">Ya tienes una cuenta activa</span>
            </div>
          )}
        </div>
      ),
    },
    {
      id: "dashboard",
      title: "Tu Panel de Control",
      subtitle: "Donde ves toda tu actividad y contribuciones",
      content: (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Tus propuestas", value: "0", icon: FileText },
              { label: "Tus votos", value: "0", icon: Vote },
              { label: "Tus comentarios", value: "0", icon: Users },
              { label: "Tus señales", value: "0", icon: PenLine },
            ].map((stat) => (
              <div key={stat.label} className="p-4 rounded-lg bg-muted/50 text-center">
                <stat.icon className="h-5 w-5 mx-auto mb-2 text-muted-foreground" />
                <p className="text-2xl font-heading font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
          <p className="text-sm text-muted-foreground text-center">
            Desde el panel podrás seguir tus propuestas, ver el estado de tus votos y gestionar tu actividad.
          </p>
          <Button variant="outline" className="w-full cursor-pointer" onClick={() => router.push("/dashboard")}>
            Ver panel de control <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      ),
    },
    {
      id: "explore",
      title: "Explora propuestas",
      subtitle: "Descubre qué proponen otros ciudadanos",
      content: (
        <div className="space-y-6">
          <div className="space-y-3">
            {[
              { title: "Enmienda de Renta Básica Universal", category: "Política Económica", votes: 1247, status: "Tendencia" },
              { title: "Ley de Protección de la Privacidad Digital", category: "Derechos Digitales", votes: 892, status: "Tendencia" },
              { title: "Mandato Constitucional de Acción Climática", category: "Medio Ambiente", votes: 756, status: "Activa" },
            ].map((proposal) => (
              <div key={proposal.title} className="flex items-center gap-3 p-3 rounded-lg border border-border hover:border-primary/30 transition-colors">
                <div className="text-center min-w-[50px]">
                  <p className="text-lg font-bold text-primary">+{proposal.votes}</p>
                  <p className="text-[10px] text-muted-foreground">votos</p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{proposal.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline" className="text-[10px]">{proposal.category}</Badge>
                    <Badge variant="secondary" className="text-[10px]">{proposal.status}</Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1 cursor-pointer" onClick={() => router.push("/proposals")}>
              <Eye className="h-4 w-4 mr-2" /> Ver propuestas
            </Button>
            <Button variant="outline" className="flex-1 cursor-pointer" onClick={() => router.push("/categories")}>
              <BookOpen className="h-4 w-4 mr-2" /> Categorías
            </Button>
          </div>
        </div>
      ),
    },
    {
      id: "create",
      title: "Crea tu primera propuesta",
      subtitle: "Escribe qué te frustra y la IA hace el resto",
      content: (
        <div className="space-y-6">
          <div className="p-6 rounded-xl bg-muted/50 border border-border">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <p className="font-semibold text-sm">Laboratorio Legislativo IA</p>
                <p className="text-xs text-muted-foreground">Tu frustración se convierte en legislación</p>
              </div>
            </div>
            <div className="space-y-3">
              {[
                { step: "1", text: "Escribe qué te frustra en lenguaje sencillo" },
                { step: "2", text: "Selecciona el ámbito: local, regional, autonómico o nacional" },
                { step: "3", text: "La IA genera texto legal, presupuesto y análisis de compatibilidad" },
                { step: "4", text: "La comunidad debate, mejora y vota tu propuesta" },
              ].map((item) => (
                <div key={item.step} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-foreground flex items-center justify-center flex-shrink-0">
                    <span className="text-[10px] font-mono font-bold text-background">{item.step}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
          <Button className="w-full cursor-pointer" onClick={() => { onClose(); router.push("/ai-lab") }}>
            <Sparkles className="h-4 w-4 mr-2" /> Crear mi primera propuesta
          </Button>
        </div>
      ),
    },
    {
      id: "governance",
      title: "El proceso legislativo",
      subtitle: "Cómo una frustración se convierte en ley",
      content: (
        <div className="space-y-6">
          <div className="space-y-4">
            {[
              { threshold: "50+", from: "Señal", to: "Idea", desc: "La IA agrupa señales similares y estructura el problema", color: "bg-blue-500" },
              { threshold: "500+", from: "Idea", to: "Propuesta", desc: "Paquete legislativo completo con presupuesto y KPIs", color: "bg-purple-500" },
              { threshold: "5.000+", from: "Propuesta", to: "Ley", desc: "Texto legal formal, revisado por expertos, votación estacional", color: "bg-green-500" },
            ].map((item) => (
              <div key={item.threshold} className="flex items-start gap-4 p-4 rounded-lg bg-muted/50">
                <div className={`w-12 h-12 rounded-xl ${item.color} flex items-center justify-center flex-shrink-0`}>
                  <span className="font-mono text-xs font-bold text-white">{item.threshold}</span>
                </div>
                <div>
                  <p className="font-semibold text-sm">{item.from} → {item.to}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 p-3 rounded-lg bg-primary/5 border border-primary/20">
            <Scale className="h-4 w-4 text-primary" />
            <p className="text-xs text-muted-foreground">
              <strong>1 persona = 1 voto.</strong> Siempre. Sin excepciones. Tu voz tiene el mismo peso que la de cualquiera.
            </p>
          </div>
        </div>
      ),
    },
  ]

  const step = steps[currentStep]
  const progress = ((currentStep + 1) / steps.length) * 100

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <Card className="w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Shield className="h-4 w-4 text-primary-foreground" />
            </div>
            <div>
              <p className="font-heading font-bold text-sm">{step.title}</p>
              <p className="text-xs text-muted-foreground">{step.subtitle}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-md hover:bg-muted transition-colors cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Progress */}
        <div className="h-1 bg-muted">
          <div
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Steps indicator */}
        <div className="flex items-center justify-center gap-1.5 py-3 px-5">
          {steps.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentStep(i)}
              className={`w-2 h-2 rounded-full transition-all cursor-pointer ${
                i === currentStep ? "bg-primary w-6" : completedSteps.has(i) ? "bg-primary/50" : "bg-muted-foreground/20"
              }`}
            />
          ))}
        </div>

        {/* Content */}
        <CardContent className="flex-1 overflow-y-auto p-5">
          {step.content}
        </CardContent>

        {/* Footer */}
        <div className="flex items-center justify-between p-5 border-t bg-muted/30">
          <Button
            variant="ghost"
            size="sm"
            onClick={prev}
            disabled={currentStep === 0}
            className="cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4 mr-1" /> Anterior
          </Button>
          <span className="text-xs text-muted-foreground font-mono">
            {currentStep + 1} / {steps.length}
          </span>
          {currentStep < steps.length - 1 ? (
            <Button size="sm" onClick={next} className="cursor-pointer">
              Siguiente <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          ) : (
            <Button size="sm" onClick={onClose} className="cursor-pointer">
              Empezar <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          )}
        </div>
      </Card>
    </div>
  )
}
