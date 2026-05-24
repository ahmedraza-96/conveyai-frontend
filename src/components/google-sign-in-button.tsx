"use client"

import { GoogleLogin } from "@react-oauth/google"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { loginWithGoogle } from "@/lib/api"

interface GoogleSignInButtonProps {
  onError?: (message: string) => void
  text?: "signin_with" | "signup_with" | "continue_with" | "signin"
}

export function GoogleSignInButton({
  onError,
  text = "continue_with",
}: GoogleSignInButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  if (!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID) {
    return null
  }

  return (
    <div className="w-full flex justify-center">
      <div className={loading ? "opacity-50 pointer-events-none" : ""}>
        <GoogleLogin
          text={text}
          size="large"
          width="320"
          theme="outline"
          shape="rectangular"
          onSuccess={async (credentialResponse) => {
            const idToken = credentialResponse.credential
            if (!idToken) {
              onError?.("Google did not return a credential")
              return
            }
            setLoading(true)
            try {
              const res = await loginWithGoogle(idToken)
              const token = res.data?.token
              if (!token) throw new Error("No token returned from server")
              localStorage.setItem("authToken", token)
              router.push("/dashboard")
            } catch (err) {
              const msg = err instanceof Error ? err.message : "Google sign-in failed"
              onError?.(msg)
              setLoading(false)
            }
          }}
          onError={() => onError?.("Google sign-in failed")}
        />
      </div>
    </div>
  )
}
