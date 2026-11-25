"use client"

import { AuthForm } from "@/components/auth-form"
import { authClient } from "@/lib/auth-client"
import { useSearchParams } from "next/navigation"

type AuthFormData = {
  name: string
  email: string
  password: string
}

export default function SigninContent() {
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get("redirectTo") ?? "/"

  async function handleSignin(data: AuthFormData) {
    const { error } = await authClient.signIn.email({
      email: data.email,
      password: data.password,
      rememberMe: true,
      callbackURL: redirectTo,
    })

    if (error) throw error
  }

  return <AuthForm mode="signin" onSubmit={handleSignin} />
}
