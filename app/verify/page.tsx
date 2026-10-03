// Identity verification, citizen side.
//
// This is the missing rung: only VERIFIED and EXPERT citizens enter the census
// the binding ballot is drawn from, and nothing in the platform could move
// anyone to VERIFIED — so the census was empty by construction and no binding
// vote could ever have happened.

import { VerifyIdentity } from "./verify-identity"

export const dynamic = "force-dynamic"

export default function VerifyPage() {
  return <VerifyIdentity />
}
