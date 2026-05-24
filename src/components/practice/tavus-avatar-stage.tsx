"use client"

import { AlertCircle } from "lucide-react"
import type { VoiceInterviewSession } from "@/types/api"

type Props = {
  session: VoiceInterviewSession
}

export default function TavusAvatarStage({ session }: Props) {
  const url = session.tavusConversationUrl

  if (!url) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-red-300 bg-black">
        <AlertCircle className="w-10 h-10" />
        <p className="text-sm text-center px-6 max-w-md">
          Avatar room URL is missing. Make sure TAVUS_API_KEY and persona IDs
          are set in the backend env, then start a fresh session.
        </p>
      </div>
    )
  }

  // Append Daily.co URL flags to skip the pre-join lobby ("What's your name?
  // Join Call") so the avatar greets the candidate immediately.
  const sep = url.includes("?") ? "&" : "?"
  const srcWithFlags = `${url}${sep}prejoinUI=false&showLeaveButton=true`

  return (
    <iframe
      src={srcWithFlags}
      allow="camera; microphone; autoplay; fullscreen; speaker; display-capture"
      className="w-full h-full border-0 bg-black"
      title="AI Avatar Interviewer"
    />
  )
}
