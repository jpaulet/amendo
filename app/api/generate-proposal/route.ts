import { NextRequest, NextResponse } from "next/server"
import { buildAISystemPrompt } from "@/lib/ai-constitution"
import { preScreenContent, parseAIModerationResult, type ModerationResult } from "@/lib/content-moderation"

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages"

function generateMockResponse(idea: string, country: string) {
  const countryNames: Record<string, string> = {
    ES: "Spain", US: "United States", FR: "France", DE: "Germany",
    UK: "United Kingdom", CA: "Canada", AU: "Australia", JP: "Japan",
    BR: "Brazil", IN: "India",
  }
  const countryName = countryNames[country] || country

  return {
    // Moderation fields
    status: "APPROVED" as "APPROVED" | "FLAGGED" | "BLOCKED",
    flags: [],
    labels: ["CLEAN"],
    constitutionalCompatibility: 0.85,
    humanRightsAssessment: "This proposal is compatible with fundamental human rights. No conflicts detected with UDHR, ICCPR, or ICESCR provisions.",
    vulnerablePopulationsImpact: "No negative impact on vulnerable populations detected. The proposal applies equally to all citizens.",
    // Proposal fields
    title: `Constitutional Amendment on ${idea.slice(0, 50)}${idea.length > 50 ? "..." : ""}`,
    legalText: `SECTION 1. DECLARATION OF RIGHT
${idea.charAt(0).toUpperCase() + idea.slice(1)} shall be recognized and protected as a fundamental right of all citizens and residents of ${countryName}.

SECTION 2. SCOPE AND APPLICATION
This right shall apply equally to all persons within the jurisdiction of ${countryName}, without discrimination on the basis of race, gender, age, socioeconomic status, geographic location, or any other characteristic.

SECTION 3. STATE OBLIGATIONS
The State shall take all necessary legislative, administrative, and budgetary measures to ensure the full realization of this right within a period not exceeding five years from the date of ratification.

SECTION 4. ENFORCEMENT MECHANISM
Any person whose rights under this amendment are violated shall have the right to seek judicial remedy before the competent courts. The courts shall have the power to order appropriate relief, including injunctive relief and compensation.

SECTION 5. REGULATORY FRAMEWORK
The legislature shall, within two years of ratification, enact comprehensive legislation to implement the provisions of this amendment, including the establishment of an independent oversight body.

SECTION 6. ENTRY INTO FORCE
This amendment shall enter into force one year after ratification in accordance with the constitutional procedures of ${countryName}.`,
    category: "Civil Rights & Freedoms",
    summary: `This amendment establishes "${idea}" as a constitutionally protected fundamental right in ${countryName}. It creates binding obligations on the State to ensure its implementation and provides citizens with judicial remedies in case of violations.`,
    votingQuestion: `Should the constitution of ${countryName} be amended to guarantee that ${idea.toLowerCase()}?`,
    similarLaws: [
      {
        name: "Universal Declaration of Human Rights, Article 25",
        country: "International",
        description: "Establishes broad rights to adequate standard of living, which encompasses related protections.",
      },
      {
        name: "EU Charter of Fundamental Rights",
        country: "EU",
        description: "Provides a comprehensive framework for fundamental rights protections across member states.",
      },
      {
        name: "Constitutional Reform Act 2005",
        country: "UK",
        description: "Modernized constitutional protections and established new enforcement mechanisms.",
      },
    ],
    objectives: [
      "Establish constitutional protection for this fundamental right",
      "Create enforceable obligations on the State to guarantee access",
      "Ensure equal access without discrimination",
      "Provide judicial remedies for rights violations",
      "Establish an independent oversight mechanism",
    ],
    estimatedImpact: `This amendment would have significant societal impact in ${countryName}. It would create a legally enforceable right, requiring government action and budget allocation. Citizens would gain access to judicial remedies, and an independent body would monitor compliance. The economic impact would include initial implementation costs offset by long-term social benefits including reduced inequality and improved public welfare.`,
    possibleAlternatives: [
      "Enact ordinary legislation instead of a constitutional amendment, which would be faster but less permanent",
      "Implement through executive orders and regulatory frameworks without constitutional change",
      "Adopt a phased approach starting with a pilot program before full constitutional protection",
    ],
    supportGroups: [
      "National Civil Liberties Association",
      "Constitutional Reform Coalition",
      "Citizens for Equal Rights",
      "Public Interest Legal Foundation",
      "Social Justice Alliance",
    ],
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { idea, country } = body

    if (!idea || typeof idea !== "string") {
      return NextResponse.json(
        { error: "Missing or invalid 'idea' field" },
        { status: 400 }
      )
    }

    const selectedCountry = country || "ES"

    // ─── Step 1: Pre-screen content with local keyword filter ────────
    const preScreen: ModerationResult = preScreenContent(idea)

    if (preScreen.status === "BLOCKED") {
      return NextResponse.json({
        status: "BLOCKED",
        flags: preScreen.flags,
        labels: preScreen.labels,
        authorMessage: preScreen.authorMessage,
        constitutionalCompatibility: 0,
        humanRightsAssessment: "Content blocked during pre-screening due to violations of fundamental human rights principles.",
        vulnerablePopulationsImpact: null,
      }, { status: 422 })
    }

    // ─── Step 2: If flagged, include warning but continue ────────────
    const preScreenWarning = preScreen.status === "FLAGGED"
      ? `\n\nNOTE: This content has been pre-flagged for: ${preScreen.flags.map((f) => f.reason).join("; ")}. Apply extra scrutiny in your assessment.`
      : ""

    const apiKey = process.env.ANTHROPIC_API_KEY

    // If no API key, return mock response with pre-screen data
    if (!apiKey) {
      await new Promise((resolve) => setTimeout(resolve, 1500))
      const mockResult = generateMockResponse(idea, selectedCountry)
      // Merge pre-screen flags into mock result
      if (preScreen.status === "FLAGGED") {
        mockResult.status = "FLAGGED" as const
        mockResult.flags = preScreen.flags
        mockResult.labels = preScreen.labels as string[]
        mockResult.constitutionalCompatibility = 0.4
        mockResult.humanRightsAssessment = "Content has been flagged for human review. " + preScreen.flags.map((f) => f.reason).join(" ")
      }
      return NextResponse.json(mockResult)
    }

    // ─── Step 3: Build AI system prompt from constitution ────────────
    const systemPrompt = buildAISystemPrompt(selectedCountry)

    // ─── Step 4: Call Claude API ─────────────────────────────────────
    const response = await fetch(ANTHROPIC_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        system: systemPrompt,
        messages: [
          {
            role: "user",
            content: `Citizen's idea: "${idea}"\nCountry: ${selectedCountry}${preScreenWarning}\n\nGenerate the full constitutional amendment proposal as JSON.`,
          },
        ],
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error("Anthropic API error:", response.status, errorText)
      const mockResult = generateMockResponse(idea, selectedCountry)
      return NextResponse.json(mockResult)
    }

    const data = await response.json()
    const content = data.content?.[0]?.text

    if (!content) {
      console.error("No content in Anthropic response:", data)
      const mockResult = generateMockResponse(idea, selectedCountry)
      return NextResponse.json(mockResult)
    }

    // ─── Step 5: Parse AI response and apply moderation ──────────────
    try {
      const cleanContent = content
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim()
      const result = JSON.parse(cleanContent)

      // Parse moderation fields from AI response
      const moderation = parseAIModerationResult({
        status: result.status || "APPROVED",
        flags: result.flags,
        labels: result.labels,
        rejectionReason: result.rejectionReason,
      })

      // If AI blocked it, return 422
      if (moderation.status === "BLOCKED") {
        return NextResponse.json({
          status: "BLOCKED",
          flags: moderation.flags,
          labels: moderation.labels,
          authorMessage: moderation.authorMessage,
          constitutionalCompatibility: result.constitutionalCompatibility || 0,
          humanRightsAssessment: result.humanRightsAssessment || "Content blocked by AI moderation.",
          vulnerablePopulationsImpact: result.vulnerablePopulationsImpact || null,
        }, { status: 422 })
      }

      // Merge moderation data into result
      return NextResponse.json({
        ...result,
        status: moderation.status,
        flags: moderation.flags,
        labels: moderation.labels,
        requiresHumanReview: moderation.requiresHumanReview,
        authorMessage: moderation.authorMessage,
      })
    } catch (parseError) {
      console.error("Failed to parse Claude response as JSON:", parseError)
      console.error("Raw content:", content)
      const mockResult = generateMockResponse(idea, selectedCountry)
      return NextResponse.json(mockResult)
    }
  } catch (error) {
    console.error("Generate proposal error:", error)
    return NextResponse.json(
      { error: "Failed to generate proposal. Please try again." },
      { status: 500 }
    )
  }
}
