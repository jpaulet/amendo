// The operator console.
//
// Opening an election and syncing the census were POST-only endpoints with no
// UI, which meant the binding ballot never appeared for anybody: the component
// renders nothing until a VocdoniElection row exists, and nothing could create
// one short of a hand-written curl. Same for identity verification — approving
// a citizen is what fills the census the ballot draws from.
//
// Guarded server-side by requireAdmin(). The gate is here, not in middleware,
// because middleware's matcher deliberately excludes /api and this page's own
// data comes from admin-only routes that check again on every call.

import { redirect } from "next/navigation"
import { getSessionUser } from "@/lib/session"
import { AdminConsole } from "./admin-console"

export const dynamic = "force-dynamic"

export default async function AdminPage() {
  const user = await getSessionUser()
  if (!user) redirect("/sign-in?callbackUrl=/admin")
  // A non-admin gets the same answer as a stranger: this page does not exist
  // for them. No hint that there is something here to escalate towards.
  if (!user.isAdmin) redirect("/")

  return <AdminConsole />
}
