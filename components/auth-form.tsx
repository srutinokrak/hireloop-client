"use client"

import { useEffect, useRef, useState, type ChangeEvent } from "react"
import Link from "next/link"
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Trash2,
  Upload,
  User,
  Users,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { string } from "better-auth"

const modes = [
  { key: "signin", label: "Sign In", href: "/sign-in" },
  { key: "signup", label: "Sign Up", href: "/sign-up" },
] as const

type Mode = (typeof modes)[number]["key"]
type UserRole = "seeker" | "recruiter"
type AuthField = "name" | "email" | "password"

export type AuthFormData = {
  name: string
  email: string
  password: string
  role: UserRole
  image?: string
}

const roleOptions = [
  { value: "seeker", label: "Job Seeker", icon: Users },
  { value: "recruiter", label: "Recruiter", icon: User },
] as const

const inputClass =
  "h-12 w-full rounded-lg border border-white/10 bg-[#111112] py-2.5 pr-11 pl-11 text-sm text-foreground outline-none transition-colors placeholder:text-white/50 focus:border-primary/50 focus:ring-2 focus:ring-primary/20"

const labelClass = "mb-2 block text-sm text-foreground/80"

export function AuthForm({
  mode,
  onSubmit,
}: {
  mode: Mode
  onSubmit?: (
    data: AuthFormData
  ) => Promise<void | { error?: { message?: string | null } }>
}) {
  const isSignup = mode === "signup"
  const [values, setValues] = useState<AuthFormData>({
    name: "",
    email: "",
    password: "",
    role: "seeker",
    image: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [selectedImageName, setSelectedImageName] = useState("")
  const imageInputRef = useRef<HTMLInputElement>(null)

  useEffect(
    () => () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview)
    },
    [imagePreview]
  )

 async function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]

    if (!file) return

    const formData = new FormData()
    formData.append("image", file)

    const imgbbAPI = `https://api.imgbb.com/1/upload?key=${process.env.NEXT_PUBLIC_IMGBB_API_KEY}`

    const res = await fetch(imgbbAPI,{
      method: 'POST',
      body: formData
    })

    const result = await res.json()
    const imageURL = result.data.url
    console.log(result);
    setValues((prev)=>({...prev,image: imageURL}))
    setImagePreview(URL.createObjectURL(file))
    setSelectedImageName(file.name)


  }

  function clearImage() {
    setImagePreview(null)
    setSelectedImageName("")
    if (imageInputRef.current) imageInputRef.current.value = ""
  }

  function setField(field: AuthField, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError(null)

    const data: AuthFormData = {
      ...values,
      name: isSignup ? values.name : "",
      role: isSignup ? values.role : "seeker",
    }

    try {
      const result = await onSubmit?.(data)
      if (result?.error?.message) setError(result.error.message)
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Something went wrong, please try again."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="w-full max-w-md rounded-2xl border border-white/10 bg-[#161616]/95 p-6 shadow-2xl backdrop-blur-sm sm:p-8">
      <header className="mb-7 flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {isSignup ? "Create your account" : "Welcome back"}
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {isSignup
            ? "Set up your account and start finding the right opportunities."
            : "Sign in to continue to HireLoop."}
        </p>
      </header>

      <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-[#111112] p-1">
        {modes.map((tab) => (
          <Link
            key={tab.key}
            href={tab.href}
            aria-current={mode === tab.key ? "page" : undefined}
            className={cn(
              "rounded-lg py-2.5 text-center text-sm transition-colors",
              mode === tab.key
                ? "bg-primary font-medium text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {isSignup && (
          <>
            <fieldset>
              <legend className={labelClass}>Joining HireLoop as a</legend>
              <div className="grid grid-cols-2 gap-2">
                {roleOptions.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={values.role === value}
                    onClick={() =>
                      setValues((current) => ({ ...current, role: value }))
                    }
                    className={cn(
                      "flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                      values.role === value
                        ? "border-primary/50 bg-primary/15 text-primary"
                        : "border-white/10 bg-[#111112] text-muted-foreground hover:border-white/25 hover:text-foreground"
                    )}
                  >
                    <Icon aria-hidden className="size-4" />
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className={labelClass}>Profile photo (optional)</legend>
              <div className="flex min-w-0 items-center gap-3">
                {imagePreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imagePreview}
                    alt="Selected profile photo preview"
                    className="size-12 shrink-0 rounded-full border border-white/10 object-cover"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex size-12 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#1A1A1F]"
                  >
                    <User className="size-5 text-white/50" />
                  </span>
                )}

                <label className="flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-[#1A1A1F] px-4 text-sm text-foreground/80 transition-colors hover:border-white/25 hover:text-foreground">
                  <Upload aria-hidden className="size-4" />
                  {selectedImageName ? "Change image" : "Upload image"}
                  <input
                    ref={imageInputRef}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={handleImageChange}
                  />
                </label>

                {selectedImageName && (
                  <>
                    <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
                      {selectedImageName}
                    </span>
                    <button
                      type="button"
                      onClick={clearImage}
                      aria-label="Remove selected image"
                      className="rounded-md p-2 text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <Trash2 aria-hidden className="size-4" />
                    </button>
                  </>
                )}
              </div>
            </fieldset>

            <div>
              <label htmlFor="name" className={labelClass}>
                Full name
              </label>
              <div className="relative">
                <User
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={80}
                  value={values.name}
                  onChange={(event) => setField("name", event.target.value)}
                  placeholder="Full name"
                  className={inputClass}
                />
              </div>
            </div>
          </>
        )}

        <div>
          <label htmlFor="email" className={labelClass}>
            Email address
          </label>
          <div className="relative">
            <Mail
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={values.email}
              onChange={(event) => setField("email", event.target.value)}
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className={labelClass}>
            Password
          </label>
          <div className="relative">
            <LockKeyhole
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isSignup ? "new-password" : "current-password"}
              required
              minLength={8}
              maxLength={72}
              value={values.password}
              onChange={(event) => setField("password", event.target.value)}
              placeholder={isSignup ? "At least 8 characters" : "Your password"}
              className={inputClass}
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition-colors hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff aria-hidden className="size-4" />
              ) : (
                <Eye aria-hidden className="size-4" />
              )}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={loading}
          className="mt-1 w-full rounded-xl"
        >
          {loading ? "Please wait..." : isSignup ? "Create Account" : "Sign In"}
        </Button>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </form>

      <p className="mt-7 text-center text-sm text-muted-foreground">
        {isSignup ? "Already have an account? " : "New to HireLoop? "}
        <Link
          href={isSignup ? "/sign-in" : "/sign-up"}
          className="font-medium text-primary hover:underline"
        >
          {isSignup ? "Sign In" : "Sign Up"}
        </Link>
      </p>
    </section>
  )
}
