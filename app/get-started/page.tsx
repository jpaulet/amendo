"use client"

import { useState } from "react"
import { GetStartedWizard } from "@/components/get-started-wizard"
import { useRouter } from "next/navigation"

export default function GetStartedPage() {
  const [showWizard, setShowWizard] = useState(true)
  const router = useRouter()

  const handleClose = () => {
    setShowWizard(false)
    router.push("/")
  }

  if (!showWizard) return null

  return <GetStartedWizard onClose={handleClose} />
}
