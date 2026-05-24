import type { InterviewLanguage } from "@/types/api"
import { getApiBaseUrl } from "@/lib/api"

export interface VoiceOption {
  id: string
  label: string
  gender: "male" | "female"
  accent: string
  style: string
  supportedLanguages: InterviewLanguage[]
}

export const VOICE_OPTIONS: VoiceOption[] = [
  {
    id: "rachel",
    label: "Rachel",
    gender: "female",
    accent: "American",
    style: "Calm, professional",
    supportedLanguages: ["english"],
  },
  {
    id: "sarah",
    label: "Sarah",
    gender: "female",
    accent: "American",
    style: "Warm, soft",
    supportedLanguages: ["english"],
  },
  {
    id: "adam",
    label: "Adam",
    gender: "male",
    accent: "American",
    style: "Deep, authoritative",
    supportedLanguages: ["english"],
  },
  {
    id: "drew",
    label: "Drew",
    gender: "male",
    accent: "American",
    style: "Conversational",
    supportedLanguages: ["english"],
  },
  {
    id: "uzma",
    label: "Uzma",
    gender: "female",
    accent: "Pakistani Urdu",
    style: "Natural, friendly",
    supportedLanguages: ["english", "urdu", "roman_urdu"],
  },
  {
    id: "asad",
    label: "Asad",
    gender: "male",
    accent: "Pakistani Urdu",
    style: "Steady, professional",
    supportedLanguages: ["english", "urdu", "roman_urdu"],
  },
]

export const getVoiceOption = (id?: string | null): VoiceOption | undefined =>
  id ? VOICE_OPTIONS.find((v) => v.id === id) : undefined

export const getVoiceSampleUrl = (id: string): string =>
  `${getApiBaseUrl()}/voice-interviews/preview/${id}`
