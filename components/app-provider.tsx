"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

interface Season {
  number: number
  name: string
  startDate: Date
  endDate: Date
  incorporationPeriod: { start: Date; end: Date }
  status: "upcoming" | "active" | "incorporation" | "completed"
  proposalsIncorporated: number
}

interface AppContextType {
  selectedCountry: string
  setSelectedCountry: (country: string) => void
  currentSeason: Season
  seasons: Season[]
}

const AppContext = createContext<AppContextType | undefined>(undefined)

const generateSeasons = (): Season[] => {
  const seasons: Season[] = []
  const currentYear = new Date().getFullYear()

  for (let i = 0; i < 4; i++) {
    const seasonStart = new Date(currentYear, i * 3, 1)
    const seasonEnd = new Date(currentYear, i * 3 + 3, 0)
    const incorporationStart = new Date(seasonEnd.getTime() - 15 * 24 * 60 * 60 * 1000)

    seasons.push({
      number: i + 1,
      name: `Season ${i + 1} ${currentYear}`,
      startDate: seasonStart,
      endDate: seasonEnd,
      incorporationPeriod: { start: incorporationStart, end: seasonEnd },
      status: i === 0 ? "active" : "upcoming",
      proposalsIncorporated: i === 0 ? 0 : Math.floor(Math.random() * 5),
    })
  }

  return seasons
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [selectedCountry, setSelectedCountry] = useState("ES")
  const seasons = generateSeasons()
  const currentSeason = seasons.find((s) => s.status === "active") || seasons[0]

  return (
    <AppContext.Provider value={{ selectedCountry, setSelectedCountry, currentSeason, seasons }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider")
  }
  return context
}
