import { Suspense } from "react"

import SigninContent from "./SigninContent"

export default function SignInPage() {
  return (
    <main className="flex min-h-svh items-center justify-center px-4 py-16">
      <Suspense fallback={<p>Loading sign-in...</p>}>
        <SigninContent />
      </Suspense>
    </main>
  )
}
